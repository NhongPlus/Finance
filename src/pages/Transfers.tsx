import { ActionIcon, Button, Group, Loader, Modal, NumberInput, Paper, Select, Stack, Table, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconArrowRight, IconArrowsLeftRight, IconPlus, IconTrash } from '@tabler/icons-react';
import { useCallback, useEffect, useState } from 'react';
import { transferApi } from '../api/services';
import { confirmDelete } from '../components/confirm';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { useFinance } from '../context/FinanceContext';
import { formatDate, formatMoney } from '../lib/finance';
import { notifyError } from '../lib/notify';
import type { Transfer } from '../types';

export default function Transfers() {
  const { wallets, refreshWallets } = useFinance();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [opened, { open, close }] = useDisclosure(false);
  const [fromWalletId, setFromWalletId] = useState<string | null>(null);
  const [toWalletId, setToWalletId] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTransfers(await transferApi.list());
    } catch (err) {
      notifyError('Could not load transfers', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const walletOptions = wallets.map((w) => ({ value: String(w.id), label: w.name }));
  const walletName = (id: number) => wallets.find((w) => w.id === id)?.name ?? 'Unknown';

  const openNew = () => {
    setFromWalletId(wallets[0] ? String(wallets[0].id) : null);
    setToWalletId(wallets[1] ? String(wallets[1].id) : null);
    setAmount(0);
    open();
  };

  const save = async () => {
    if (!fromWalletId || !toWalletId) {
      notifyError('Incomplete', 'Choose both wallets.');
      return;
    }
    if (fromWalletId === toWalletId) {
      notifyError('Invalid transfer', 'Choose two different wallets.');
      return;
    }
    if (amount <= 0) {
      notifyError('Invalid amount', 'Enter an amount above 0.');
      return;
    }
    setSaving(true);
    try {
      await transferApi.create(Number(fromWalletId), Number(toWalletId), amount);
      await refreshWallets();
      await load();
      close();
    } catch (err) {
      notifyError('Transfer failed', err);
    } finally {
      setSaving(false);
    }
  };

  const remove = (t: Transfer) =>
    confirmDelete('Delete transfer?', 'The balances of both wallets will be adjusted back.', async () => {
      try {
        await transferApi.remove(t.id);
        await refreshWallets();
        await load();
      } catch (err) {
        notifyError('Cannot delete transfer', err);
      }
    });

  return (
    <Stack gap="lg">
      <PageHeader
        eyebrow="Money"
        title="Transfers"
        description="Move money between your own wallets."
        action={
          <Button leftSection={<IconPlus size={16} />} onClick={openNew} disabled={wallets.length < 2}>
            New transfer
          </Button>
        }
      />

      <Paper className="surface" p="md">
        {loading ? (
          <Group justify="center" py="xl">
            <Loader size="sm" />
          </Group>
        ) : transfers.length === 0 ? (
          <EmptyState
            icon={IconArrowsLeftRight}
            title="No transfers yet"
            description="Transfers between your wallets, such as moving money to savings, appear here."
          />
        ) : (
          <Table.ScrollContainer minWidth={560}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>From → To</Table.Th>
                  <Table.Th ta="right">Amount</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {transfers.map((t) => (
                  <Table.Tr key={t.id}>
                    <Table.Td>
                      <Text size="sm">{formatDate(t.createAt)}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap={6} wrap="nowrap">
                        <Text size="sm">{walletName(t.fromWalletId)}</Text>
                        <IconArrowRight size={14} />
                        <Text size="sm">{walletName(t.toWalletId)}</Text>
                      </Group>
                    </Table.Td>
                    <Table.Td ta="right">
                      <Text size="sm" fw={650}>
                        {formatMoney(t.amount)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <ActionIcon variant="subtle" color="red" aria-label="Delete transfer" onClick={() => remove(t)}>
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Paper>

      <Modal opened={opened} onClose={close} title="New transfer">
        <Stack gap="md">
          <Select
            label="From"
            data={walletOptions}
            value={fromWalletId}
            allowDeselect={false}
            onChange={setFromWalletId}
          />
          <Select label="To" data={walletOptions} value={toWalletId} allowDeselect={false} onChange={setToWalletId} />
          <NumberInput
            label="Amount"
            min={0}
            thousandSeparator=","
            decimalScale={0}
            value={amount}
            onChange={(v) => setAmount(Number(v) || 0)}
          />
          <Text size="xs" c="dimmed">
            The server rejects transfers larger than the source wallet balance.
          </Text>
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={close}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving}>
              Transfer
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
