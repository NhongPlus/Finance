import { ActionIcon, Button, Group, Loader, Modal, NumberInput, Pagination, Paper, SegmentedControl, Select, Stack, Table, Text, TextInput } from '@mantine/core';
import { useDebouncedValue, useDisclosure } from '@mantine/hooks';
import { IconPencil, IconPlus, IconReceipt, IconSearch, IconTrash } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { transactionApi } from '../api/services';
import { confirmDelete } from '../components/confirm';
import { EmptyState } from '../components/EmptyState';
import { MonthSwitcher } from '../components/MonthSwitcher';
import { PageHeader } from '../components/PageHeader';
import { useFinance } from '../context/FinanceContext';
import { currentMonthKey, formatDate, formatSignedMoney, monthRange, type MonthKey } from '../lib/finance';
import { notifyError } from '../lib/notify';
import { TX_TYPE, type Transaction, type TransactionInput, type TxType } from '../types';

type FilterValue = 'all' | 'income' | 'expense';

interface TxForm {
  title: string;
  amount: number;
  type: TxType;
  categoryId: string | null;
  walletId: string | null;
  note: string;
}

const PAGE_SIZE = 10;

const filterOptions = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expenses' },
];

const typeOptions = [
  { value: String(TX_TYPE.EXPENSE), label: 'Expense' },
  { value: String(TX_TYPE.INCOME), label: 'Income' },
];

export default function Transactions() {
  const { wallets, categories, refreshWallets } = useFinance();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const [filter, setFilter] = useState<FilterValue>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Transaction[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const [opened, { open, close }] = useDisclosure(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [form, setForm] = useState<TxForm>(emptyForm());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const range = monthRange(month);
    setLoading(true);
    transactionApi
      .filter({
        page,
        pageSize: PAGE_SIZE,
        sortBy: 'date',
        sortDesc: true,
        title: debouncedSearch.trim() || undefined,
        type: filter === 'all' ? undefined : filter === 'income' ? TX_TYPE.INCOME : TX_TYPE.EXPENSE,
        startDate: range.startDate,
        endDate: range.endDate,
      })
      .then((result) => {
        if (!active) return;
        setItems(result.items);
        setTotalPages(Math.max(1, result.totalPages));
      })
      .catch((err: unknown) => {
        if (active) notifyError('Could not load transactions', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, filter, debouncedSearch, month, version]);

  function emptyForm(type: TxType = TX_TYPE.EXPENSE): TxForm {
    return { title: '', amount: 0, type, categoryId: null, walletId: null, note: '' };
  }

  const firstCategoryId = (type: TxType) => {
    const first = categories.find((c) => c.type === type);
    return first ? String(first.id) : null;
  };

  const categoryOptions = categories
    .filter((c) => c.type === form.type)
    .map((c) => ({ value: String(c.id), label: c.name }));
  const walletOptions = wallets.map((w) => ({ value: String(w.id), label: w.name }));
  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? '—';
  const walletName = (id: number) => wallets.find((w) => w.id === id)?.name ?? '—';

  const changeFilter = (value: FilterValue) => {
    setFilter(value);
    setPage(1);
  };
  const changeMonth = (value: MonthKey) => {
    setMonth(value);
    setPage(1);
  };
  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const openNew = () => {
    setEditing(null);
    setForm({
      ...emptyForm(),
      categoryId: firstCategoryId(TX_TYPE.EXPENSE),
      walletId: wallets[0] ? String(wallets[0].id) : null,
    });
    open();
  };

  const openEdit = (tx: Transaction) => {
    setEditing(tx);
    setForm({
      title: tx.title,
      amount: tx.amount,
      type: tx.type,
      categoryId: String(tx.categoryId),
      walletId: String(tx.walletId),
      note: tx.note ?? '',
    });
    open();
  };

  const changeType = (type: TxType) => setForm({ ...form, type, categoryId: firstCategoryId(type) });

  const save = async () => {
    if (!form.title.trim() || form.amount <= 0 || !form.categoryId || !form.walletId) {
      notifyError('Incomplete', 'Enter a title, an amount above 0, a category and a wallet.');
      return;
    }
    const input: TransactionInput = {
      title: form.title.trim(),
      amount: form.amount,
      type: form.type,
      categoryId: Number(form.categoryId),
      walletId: Number(form.walletId),
      note: form.note.trim() || null,
    };
    setSaving(true);
    try {
      if (editing) await transactionApi.update(editing.id, input);
      else await transactionApi.create(input);
      await refreshWallets();
      setVersion((v) => v + 1);
      close();
    } catch (err) {
      notifyError('Could not save transaction', err);
    } finally {
      setSaving(false);
    }
  };

  const remove = (tx: Transaction) =>
    confirmDelete('Delete transaction?', `"${tx.title}" will be removed and the wallet balance adjusted.`, async () => {
      try {
        await transactionApi.remove(tx.id);
        await refreshWallets();
        setVersion((v) => v + 1);
      } catch (err) {
        notifyError('Could not delete transaction', err);
      }
    });

  return (
    <Stack gap="lg">
      <PageHeader
        eyebrow="Money"
        title="Transactions"
        description="Track every income and expense."
        action={
          <Button leftSection={<IconPlus size={16} />} onClick={openNew} disabled={wallets.length === 0}>
            New transaction
          </Button>
        }
      />

      <Group justify="space-between" gap="sm">
        <Group gap="sm">
          <MonthSwitcher value={month} onChange={changeMonth} />
          <SegmentedControl value={filter} onChange={(v) => changeFilter(v as FilterValue)} data={filterOptions} />
        </Group>
        <TextInput
          placeholder="Search title"
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => changeSearch(e.currentTarget.value)}
          w={240}
        />
      </Group>

      <Paper className="surface" p="md">
        {loading ? (
          <Group justify="center" py="xl">
            <Loader size="sm" />
          </Group>
        ) : items.length === 0 ? (
          <EmptyState icon={IconReceipt} title="No transactions found" description="Try another month or filter, or add a new transaction." />
        ) : (
          <Table.ScrollContainer minWidth={720}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Description</Table.Th>
                  <Table.Th>Category</Table.Th>
                  <Table.Th>Wallet</Table.Th>
                  <Table.Th ta="right">Amount</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {items.map((tx) => (
                  <Table.Tr key={tx.id}>
                    <Table.Td>
                      <Text size="sm">{formatDate(tx.createAt)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" fw={600}>
                        {tx.title}
                      </Text>
                      {tx.note ? (
                        <Text size="xs" c="dimmed">
                          {tx.note}
                        </Text>
                      ) : null}
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{categoryName(tx.categoryId)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{walletName(tx.walletId)}</Text>
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text size="sm" fw={650} c={tx.type === TX_TYPE.INCOME ? 'teal.7' : undefined}>
                        {formatSignedMoney(tx.amount, tx.type)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={4} justify="flex-end" wrap="nowrap">
                        <ActionIcon variant="subtle" color="gray" aria-label="Edit transaction" onClick={() => openEdit(tx)}>
                          <IconPencil size={16} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" color="red" aria-label="Delete transaction" onClick={() => remove(tx)}>
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {totalPages > 1 ? (
          <Group justify="center" mt="md">
            <Pagination total={totalPages} value={page} onChange={setPage} />
          </Group>
        ) : null}
      </Paper>

      <Modal opened={opened} onClose={close} title={editing ? 'Edit transaction' : 'New transaction'}>
        <Stack gap="md">
          <SegmentedControl
            value={String(form.type)}
            onChange={(v) => changeType(Number(v) as TxType)}
            data={typeOptions}
            fullWidth
          />
          <TextInput label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.currentTarget.value })} />
          <NumberInput
            label="Amount"
            required
            min={0}
            thousandSeparator=","
            decimalScale={0}
            value={form.amount}
            onChange={(v) => setForm({ ...form, amount: Number(v) || 0 })}
          />
          <Select
            label="Category"
            allowDeselect={false}
            data={categoryOptions}
            value={form.categoryId}
            onChange={(v) => setForm({ ...form, categoryId: v })}
          />
          <Select
            label="Wallet"
            allowDeselect={false}
            data={walletOptions}
            value={form.walletId}
            onChange={(v) => setForm({ ...form, walletId: v })}
          />
          <TextInput label="Note" value={form.note} onChange={(e) => setForm({ ...form, note: e.currentTarget.value })} />
          <Text size="xs" c="dimmed">
            The server records the time the transaction is created; dates cannot be set manually.
          </Text>
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={close}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving}>
              Save
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
