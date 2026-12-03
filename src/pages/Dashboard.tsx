import { Grid, Group, Progress, Stack, Text } from '@mantine/core';
import { IconPigMoney, IconTrendingDown, IconTrendingUp, IconWallet } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { budgetApi, dashboardApi, transactionApi } from '../api/services';
import { ExpenseDonut } from '../components/ExpenseDonut';
import { IncomeExpenseChart } from '../components/IncomeExpenseChart';
import { MonthSwitcher } from '../components/MonthSwitcher';
import { PageHeader } from '../components/PageHeader';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import {
  CHART_COLORS,
  currentMonthKey,
  formatDate,
  formatMoney,
  formatPercent,
  formatSignedMoney,
  greeting,
  monthShortLabel,
  percentChange,
  shiftMonth,
  type MonthKey,
} from '../lib/finance';
import { notifyError } from '../lib/notify';
import { TX_TYPE, type Budget, type DashboardData, type Transaction } from '../types';

export default function Dashboard() {
  const { user } = useAuth();
  const { categories } = useFinance();
  const [month, setMonth] = useState<MonthKey>(currentMonthKey());
  // 6 tháng gần nhất, tháng đang xem nằm ở cuối
  const [history, setHistory] = useState<DashboardData[]>([]);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const months = Array.from({ length: 6 }, (_, index) => shiftMonth(month, index - 5));
    setLoading(true);
    Promise.all([
      Promise.all(months.map((m) => dashboardApi.get(m))),
      transactionApi.filter({ page: 1, pageSize: 6, sortBy: 'date', sortDesc: true }),
      budgetApi.list(month),
    ])
      .then(([stats, latest, budgetList]) => {
        if (!active) return;
        setHistory(stats);
        setRecent(latest.items);
        setBudgets(budgetList);
      })
      .catch((err: unknown) => {
        if (active) notifyError('Could not load dashboard', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month]);

  const current = history.length === 6 ? history[5] : undefined;
  const previous = history.length === 6 ? history[4] : undefined;
  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? 'Uncategorized';

  const chartData = history.map((d) => ({
    label: monthShortLabel({ year: d.year, month: d.month }),
    income: d.totalIncome,
    expense: d.totalExpense,
  }));

  const slices = (current?.expenseByCategory ?? []).map((c, index) => ({
    name: c.categoryName,
    value: c.amount,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  const incomeChange = current && previous ? percentChange(current.totalIncome, previous.totalIncome) : 0;
  const expenseChange = current && previous ? percentChange(current.totalExpense, previous.totalExpense) : 0;

  return (
    <Stack gap="lg">
      <PageHeader
        eyebrow="Overview"
        title={greeting(user?.fullName ?? '')}
        description="Here is where your money stands this month."
        action={<MonthSwitcher value={month} onChange={setMonth} />}
      />

      {loading && !current ? (
        <Text size="sm" c="dimmed">
          Loading dashboard…
        </Text>
      ) : null}

      {current ? (
        <>
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
              <StatCard
                label="Wallet balance"
                value={formatMoney(current.totalWalletBalance)}
                icon={<IconWallet size={18} stroke={1.75} />}
                color="indigo"
                hint="Across all wallets"
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
              <StatCard
                label="Income this month"
                value={formatMoney(current.totalIncome)}
                icon={<IconTrendingUp size={18} stroke={1.75} />}
                color="teal"
                hint={
                  previous ? (
                    <>
                      vs last month{' '}
                      <Text span fw={650} c={incomeChange >= 0 ? 'teal.7' : 'red.7'}>
                        {formatPercent(incomeChange)}
                      </Text>
                    </>
                  ) : (
                    'Selected month'
                  )
                }
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
              <StatCard
                label="Expenses this month"
                value={formatMoney(current.totalExpense)}
                icon={<IconTrendingDown size={18} stroke={1.75} />}
                color="red"
                hint={
                  previous ? (
                    <>
                      vs last month{' '}
                      <Text span fw={650} c={expenseChange > 0 ? 'red.7' : 'teal.7'}>
                        {formatPercent(expenseChange)}
                      </Text>
                    </>
                  ) : (
                    'Selected month'
                  )
                }
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
              <StatCard
                label="Net this month"
                value={formatMoney(current.netAmount)}
                icon={<IconPigMoney size={18} stroke={1.75} />}
                color={current.netAmount >= 0 ? 'teal' : 'red'}
                hint="Income minus expenses"
              />
            </Grid.Col>
          </Grid>

          <Grid>
            <Grid.Col span={{ base: 12, lg: 8 }}>
              <SectionCard title="Income vs expenses" description="Last 6 months">
                <IncomeExpenseChart data={chartData} />
              </SectionCard>
            </Grid.Col>
            <Grid.Col span={{ base: 12, lg: 4 }}>
              <SectionCard title="Spending by category" description={`${monthShortLabel(month)} ${month.year}`}>
                <ExpenseDonut slices={slices} total={current.totalExpense} />
                <Stack gap={8} mt="md">
                  {slices.slice(0, 5).map((s) => (
                    <Group key={s.name} justify="space-between" wrap="nowrap">
                      <Group gap={8} wrap="nowrap">
                        <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color }} />
                        <Text size="sm">{s.name}</Text>
                      </Group>
                      <Text size="sm" fw={600}>
                        {formatMoney(s.value)}
                      </Text>
                    </Group>
                  ))}
                </Stack>
              </SectionCard>
            </Grid.Col>
          </Grid>
        </>
      ) : null}

      <Grid>
        <Grid.Col span={{ base: 12, lg: 7 }}>
          <SectionCard
            title="Recent transactions"
            action={
              <Text component={Link} to="/transactions" size="sm" c="indigo.6" fw={600}>
                View all
              </Text>
            }
          >
            {recent.length === 0 ? (
              <Text size="sm" c="dimmed">
                No transactions yet.
              </Text>
            ) : (
              recent.map((tx) => (
                <Group key={tx.id} justify="space-between" wrap="nowrap" py={10} style={{ borderTop: '1px solid #eef1f6' }}>
                  <div>
                    <Text size="sm" fw={600} lineClamp={1}>
                      {tx.title}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {formatDate(tx.createAt)} · {categoryName(tx.categoryId)}
                    </Text>
                  </div>
                  <Text size="sm" fw={650} c={tx.type === TX_TYPE.INCOME ? 'teal.7' : undefined}>
                    {formatSignedMoney(tx.amount, tx.type)}
                  </Text>
                </Group>
              ))
            )}
          </SectionCard>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 5 }}>
          <SectionCard title="Budgets" description="Spending against limits this month">
            {budgets.length === 0 ? (
              <Text size="sm" c="dimmed">
                No budgets for this month.
              </Text>
            ) : (
              <Stack gap="md">
                {budgets.slice(0, 5).map((b) => (
                  <div key={b.id}>
                    <Group justify="space-between" mb={6}>
                      <Text size="sm" fw={600}>
                        {b.categoryName}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {formatMoney(b.spent)} / {formatMoney(b.limitAmount)}
                      </Text>
                    </Group>
                    <Progress
                      value={Math.min(b.percentUsed, 100)}
                      color={b.isOverLimit ? 'red' : b.percentUsed >= 80 ? 'orange' : 'indigo'}
                      radius="xl"
                      size="sm"
                    />
                  </div>
                ))}
              </Stack>
            )}
          </SectionCard>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
