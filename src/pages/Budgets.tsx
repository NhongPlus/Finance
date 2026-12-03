import { ActionIcon, Button, Group, Loader, Modal, NumberInput, Paper, Progress, Select, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconChartPie, IconPencil, IconPlus, IconTrash } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { budgetApi } from '../api/services';
import { confirmDelete } from '../components/confirm';
import { EmptyState } from '../components/EmptyState';
import { MonthSwitcher } from '../components/MonthSwitcher';
import { PageHeader } from '../components/PageHeader';
import { useFinance } from '../context/FinanceContext';
import { currentMonthKey, formatMoney, type MonthKey } from '../lib/finance';
import { notifyError } from '../lib/notify';
import { TX_TYPE, type Budget } from '../types';

export default function Budgets() {
  const { categories } = useFinance();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const [opened, { open, close }] = useDisclosure(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [limit, setLimit] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    budgetApi
      .list(month)
      .then((list) => {
        if (active) setBudgets(list);
      })
      .catch((err: unknown) => {
        if (active) notifyError('Could not load budgets', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month, version]);

  const expenseCategories = categories.filter((c) => c.type === TX_TYPE.EXPENSE);
  const budgetedIds = new Set(budgets.map((b) => b.categoryId));
  // Khi tạo mới, chỉ hiện các danh mục chưa có ngân sách trong tháng
  const availableCategories = expenseCategories
    .filter((c) => !budgetedIds.has(c.id))
    .map((c) => ({ value: String(c.id), label: c.name }));
  const totalLimit = budgets.reduce((sum, b) => sum + b.limitAmount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);

  const openNew = () => {
    setEditing(null);
    setCategoryId(availableCategories[0]?.value ?? null);
    setLimit(0);
    open();
  };

  const openEdit = (b: Budget) => {
    setEditing(b);
    setCategoryId(String(b.categoryId));
    setLimit(b.limitAmount);
    open();
  };

  const save = async () => {
    if (limit <= 0) {
      notifyError('Incomplete', 'Enter a limit above 0.');
      return;
    }
    if (!editing && !categoryId) {
      notifyError('Incomplete', 'Choose a category.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await budgetApi.update(editing.id, limit);
      else await budgetApi.create({ categoryId: Number(categoryId), limitAmount: limit, month: month.month, year: month.year });
      setVersion((v) => v + 1);
      close();
    } catch (err) {
      notifyError('Could not save budget', err);
    } finally {
      setSaving(false);
    }
  };

  const remove = (b: Budget) =>
    confirmDelete('Delete budget?', `The budget for "${b.categoryName}" will be removed.`, async () => {
      try {
        await budgetApi.remove(b.id);
        setVersion((v) => v + 1);
      } catch (err) {
        notifyError('Cannot delete budget', err);
      }
    });

  return (
    <Stack gap="lg">
      <PageHeader
        eyebrow="Planning"
        title="Budgets"
        description="Set monthly limits and see how close you are to each one."
        action={
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={openNew}
            disabled={expenseCategories.length === 0}
          >
            New budget
          </Button>
        }
      />

      <Group justify="space-between">
        <MonthSwitcher value={month} onChange={setMonth} />
        <Text size="sm" c="dimmed">
          {formatMoney(totalSpent)} spent of {formatMoney(totalLimit)} budgeted
        </Text>
      </Group>

      <Paper className="surface" p="lg">
        {loading ? (
          <Group justify="center" py="xl">
            <Loader size="sm" />
          </Group>
        ) : budgets.length === 0 ? (
          <EmptyState icon={IconChartPie} title="No budgets for this month" description="Create a monthly limit for an expense category to start tracking." />
        ) : (
          <Stack gap="lg">
            {budgets.map((b) => (
              <div key={b.id}>
                <Group justify="space-between" wrap="nowrap" mb={8}>
                  <Text fw={600}>{b.categoryName}</Text>
                  <Group gap={4} wrap="nowrap">
                    <ActionIcon variant="subtle" color="gray" aria-label="Edit budget" onClick={() => openEdit(b)}>
                      <IconPencil size={16} />
                    </ActionIcon>
                    <ActionIcon variant="subtle" color="red" aria-label="Delete budget" onClick={() => remove(b)}>
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                </Group>
                <Progress
                  value={Math.min(b.percentUsed, 100)}
                  color={b.isOverLimit ? 'red' : b.percentUsed >= 80 ? 'orange' : 'indigo'}
                  radius="xl"
                  size="md"
                />
                <Group justify="space-between" mt={6}>
                  <Text size="xs" c="dimmed">
                    {formatMoney(b.spent)} of {formatMoney(b.limitAmount)} ({b.percentUsed.toFixed(0)}%)
                  </Text>
                  <Text size="xs" c={b.isOverLimit ? 'red.7' : 'dimmed'}>
                    {b.isOverLimit ? `${formatMoney(Math.abs(b.remaining))} over` : `${formatMoney(b.remaining)} left`}
                  </Text>
                </Group>
              </div>
            ))}
          </Stack>
        )}
      </Paper>

      <Modal opened={opened} onClose={close} title={editing ? 'Edit budget' : 'New budget'}>
        <Stack gap="md">
          {editing ? (
            <Select label="Category" data={[{ value: String(editing.categoryId), label: editing.categoryName }]} value={String(editing.categoryId)} disabled />
          ) : (
            <Select
              label="Category"
              data={availableCategories}
              value={categoryId}
              allowDeselect={false}
              onChange={setCategoryId}
              placeholder={availableCategories.length === 0 ? 'Every expense category already has a budget' : undefined}
            />
          )}
          <NumberInput
            label="Monthly limit"
            min={0}
            thousandSeparator=","
            decimalScale={0}
            value={limit}
            onChange={(v) => setLimit(Number(v) || 0)}
          />
          <Text size="xs" c="dimmed">
            {editing
              ? 'Only the limit can be changed. Delete and recreate the budget to change its category or month.'
              : `Applies to ${month.month}/${month.year}.`}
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
