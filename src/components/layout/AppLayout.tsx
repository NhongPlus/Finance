import {
  ActionIcon,
  AppShell,
  Avatar,
  Box,
  Burger,
  Group,
  Indicator,
  Menu,
  Popover,
  ScrollArea,
  Skeleton,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconArrowsLeftRight,
  IconBell,
  IconCategory,
  IconChartPie,
  IconLayoutDashboard,
  IconReceipt,
  IconSettings,
  IconWallet,
} from '@tabler/icons-react';
import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useFinance } from '../../context/FinanceContext';
import { currentMonth, formatDate, formatMoney, initials, spentInCategory, todayISO, totalsForMonth } from '../../lib/finance';
import { ErrorScreen } from './ErrorScreen';
// import { LoadingState } from './LoadingState';

const nav = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: IconLayoutDashboard, end: true }],
  },
  {
    label: 'Money',
    items: [
      { to: '/wallets', label: 'Wallets', icon: IconWallet, end: false },
      { to: '/transactions', label: 'Transactions', icon: IconReceipt, end: false },
      { to: '/transfers', label: 'Transfers', icon: IconArrowsLeftRight, end: false },
    ],
  },
  {
    label: 'Planning',
    items: [
      { to: '/categories', label: 'Categories', icon: IconCategory, end: false },
      { to: '/budgets', label: 'Budgets', icon: IconChartPie, end: false },
      { to: '/settings', label: 'Settings', icon: IconSettings, end: false },
    ],
  },
];

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/wallets': 'Wallets',
  '/transactions': 'Transactions',
  '/categories': 'Categories',
  '/budgets': 'Budgets',
  '/transfers': 'Transfers',
  '/settings': 'Settings',
};

export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const location = useLocation();
  const finance = useFinance();
  const ready = finance.status === 'ready';
  const month = currentMonth();
  const totals = totalsForMonth(finance.transactions, month);
  const saved = totals.income - totals.expense;

  const alerts = finance.budgets
    .map((budget) => {
      const category = finance.categories.find((item) => item.id === budget.categoryId);
      const spent = spentInCategory(finance.transactions, budget.categoryId, month);
      const ratio = budget.limit === 0 ? 0 : spent / budget.limit;
      return { budget, category, spent, ratio };
    })
    .filter((item) => item.category && item.ratio >= 0.8)
    .sort((a, b) => b.ratio - a.ratio);

  useEffect(() => {
    const title = titles[location.pathname] ?? 'Meridian';
    document.title = `${title} · Meridian`;
    close();
  }, [location.pathname, close]);

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{ width: 252, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding={{ base: 16, sm: 24, md: 28 }}
      styles={{
        main: { background: '#f4f6fb' },
        header: { background: '#fff', borderColor: '#e7ebf3' },
        navbar: { background: '#fff', borderColor: '#e7ebf3' },
      }}
    >
      <AppShell.Header px="md">
        <Group h="100%" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Open navigation" />
            <Group gap={8} hiddenFrom="sm" wrap="nowrap">
              <span className="brand-mark" aria-hidden>
                <BrandMark />
              </span>
              <Text fw={700}>Meridian</Text>
            </Group>
            <Text size="sm" c="dimmed" visibleFrom="sm">
              {formatDate(todayISO())}
            </Text>
          </Group>
          <Group gap="sm" wrap="nowrap">
            <Popover width={340} position="bottom-end" shadow="md" radius="lg">
              <Popover.Target>
                <Indicator color="red" disabled={!ready || !finance.settings.budgetAlerts || alerts.length === 0} size={8} offset={6}>
                  <ActionIcon variant="subtle" color="gray" size="lg" aria-label="Open alerts">
                    <IconBell size={18} stroke={1.75} />
                  </ActionIcon>
                </Indicator>
              </Popover.Target>
              <Popover.Dropdown p="md">
                <Text fw={650} mb={4}>
                  Alerts
                </Text>
                <Text size="xs" c="dimmed" mb="sm">
                  {formatDate(todayISO()).replace(/, \d{4}$/, '')} · {ready ? finance.settings.displayName : 'Workspace'}
                </Text>
                {!ready || !finance.settings.budgetAlerts ? (
                  <Text size="sm" c="dimmed">
                    Budget alerts are turned off. You can enable them in Settings.
                  </Text>
                ) : alerts.length === 0 ? (
                  <Text size="sm">No budget alerts. You are inside every limit this month.</Text>
                ) : (
                  <Stack gap="sm">
                    {alerts.slice(0, 4).map((alert) => (
                      <div key={alert.budget.id}>
                        <Text size="sm" fw={600}>
                          {alert.category?.name} is {alert.ratio >= 1 ? 'over budget' : 'nearly spent'}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {formatMoney(alert.spent, finance.settings.currency)} of {formatMoney(alert.budget.limit, finance.settings.currency)}
                        </Text>
                      </div>
                    ))}
                  </Stack>
                )}
                {ready && saved > 0 ? (
                  <Text size="sm" mt="sm" c="teal.8">
                    {formatMoney(saved, finance.settings.currency)} kept from this month&apos;s income.
                  </Text>
                ) : null}
              </Popover.Dropdown>
            </Popover>
            <Menu position="bottom-end" radius="md">
              <Menu.Target>
                <UnstyledButton aria-label="Account menu">
                  <Group gap="sm" wrap="nowrap">
                    <Avatar color="indigo" radius="xl">
                      {ready ? initials(finance.settings.displayName) : 'M'}
                    </Avatar>
                    <Box visibleFrom="md">
                      {ready ? (
                        <>
                          <Text size="sm" fw={650} lh={1.2}>
                            {finance.settings.displayName}
                          </Text>
                          <Text size="xs" c="dimmed">
                            Personal workspace
                          </Text>
                        </>
                      ) : (
                        <Skeleton height={28} width={120} />
                      )}
                    </Box>
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item component={Link} to="/settings">
                  Settings
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section>
          <Group gap={10}>
            <span className="brand-mark" aria-hidden>
              <BrandMark />
            </span>
            <div>
              <Text fw={700} lh={1.15}>
                Meridian
              </Text>
              <Text size="xs" c="dimmed">
                Personal finance
              </Text>
            </div>
          </Group>
        </AppShell.Section>
        <AppShell.Section grow component={ScrollArea} mt="lg" mx="-md" px="md">
          {nav.map((group) => (
            <div key={group.label}>
              <Text className="nav-label">{group.label}</Text>
              <Stack gap={4}>
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`}
                  >
                    <item.icon size={18} stroke={1.75} />
                    {item.label}
                  </NavLink>
                ))}
              </Stack>
            </div>
          ))}
        </AppShell.Section>
        <AppShell.Section mt="md">
          <UnstyledButton component={Link} to="/settings" className="user-chip">
            <Avatar color="indigo" radius="xl" size="sm">
              {ready ? initials(finance.settings.displayName) : 'M'}
            </Avatar>
            <div>
              <Text size="sm" fw={650} lh={1.2}>
                {ready ? finance.settings.displayName : 'Loading…'}
              </Text>
              <Text size="xs" c="dimmed" lineClamp={1}>
                {ready ? finance.settings.email : 'Preparing workspace'}
              </Text>
            </div>
          </UnstyledButton>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <Box maw={1180} mx="auto">
          {/* {finance.status === 'loading' ? <LoadingState /> : null} */}
          {finance.status === 'error' ? <ErrorScreen /> : null}
          {finance.status === 'ready' ? <Outlet /> : null}
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}

function BrandMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path d="M2.5 12.5 6.4 8.2l2.5 2.2L15.2 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
