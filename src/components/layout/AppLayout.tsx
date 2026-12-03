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
  IconLogout,
  IconReceipt,
  IconSettings,
  IconWallet,
} from '@tabler/icons-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { notificationApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { formatDate, greeting, initials } from '../../lib/finance';
import { notifyError } from '../../lib/notify';
import type { AppNotification } from '../../types';
import { ErrorScreen } from './ErrorScreen';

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
  const { status: dataStatus } = useFinance();
  const { user, logout } = useAuth();
  const ready = dataStatus === 'ready';
  const displayName = user?.fullName ?? 'Account';

  const [unread, setUnread] = useState(0);
  const [alerts, setAlerts] = useState<AppNotification[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);

  const refreshUnread = useCallback(async () => {
    try {
      const result = await notificationApi.unreadCount();
      setUnread(result.count);
    } catch {
      // Lỗi khi kiểm tra định kỳ không cần báo cho người dùng
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    void refreshUnread();
    const timer = window.setInterval(() => void refreshUnread(), 60_000);
    return () => window.clearInterval(timer);
  }, [ready, refreshUnread]);

  // Mở chuông thì sinh cảnh báo ngân sách của tháng hiện tại rồi tải danh sách
  const openAlerts = async (isOpen: boolean) => {
    if (!isOpen) return;
    setAlertsLoading(true);
    try {
      await notificationApi.generateBudget();
      setAlerts(await notificationApi.list());
    } catch (err) {
      notifyError('Could not load alerts', err);
    } finally {
      setAlertsLoading(false);
      void refreshUnread();
    }
  };

  const markRead = async (item: AppNotification) => {
    if (item.isRead) return;
    try {
      await notificationApi.markRead(item.id);
      setAlerts((items) => items.map((a) => (a.id === item.id ? { ...a, isRead: true } : a)));
      void refreshUnread();
    } catch (err) {
      notifyError('Could not update alert', err);
    }
  };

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
              {formatDate(new Date().toISOString())}
            </Text>
          </Group>
          <Group gap="sm" wrap="nowrap">
            <Popover width={340} position="bottom-end" shadow="md" radius="lg" onChange={openAlerts}>
              <Popover.Target>
                <Indicator color="red" disabled={!ready || unread === 0} size={8} offset={6}>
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
                  {unread} unread
                </Text>
                {alertsLoading ? (
                  <Text size="sm" c="dimmed">
                    Loading…
                  </Text>
                ) : alerts.length === 0 ? (
                  <Text size="sm">No alerts yet.</Text>
                ) : (
                  <Stack gap="sm">
                    {alerts.slice(0, 6).map((item) => (
                      <UnstyledButton key={item.id} onClick={() => void markRead(item)} style={{ opacity: item.isRead ? 0.6 : 1 }}>
                        <Text size="sm" fw={item.isRead ? 500 : 650}>
                          {item.title}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {item.message}
                        </Text>
                      </UnstyledButton>
                    ))}
                  </Stack>
                )}
              </Popover.Dropdown>
            </Popover>
            <Menu position="bottom-end" radius="md">
              <Menu.Target>
                <UnstyledButton aria-label="Account menu">
                  <Group gap="sm" wrap="nowrap">
                    <Avatar color="indigo" radius="xl">
                      {user ? initials(user.fullName) : 'M'}
                    </Avatar>
                    <Box visibleFrom="md">
                      {user ? (
                        <>
                          <Text size="sm" fw={650} lh={1.2}>
                            {displayName}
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
                <Menu.Item color="red" leftSection={<IconLogout size={16} />} onClick={logout}>
                  Sign out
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
              {user ? initials(user.fullName) : 'M'}
            </Avatar>
            <div>
              <Text size="sm" fw={650} lh={1.2}>
                {user ? displayName : 'Loading…'}
              </Text>
              <Text size="xs" c="dimmed" lineClamp={1}>
                {user?.email ?? 'Preparing workspace'}
              </Text>
            </div>
          </UnstyledButton>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <Box maw={1180} mx="auto">
          {dataStatus === 'error' ? <ErrorScreen /> : null}
          {ready ? <Outlet /> : null}
          {dataStatus === 'loading' ? (
            <Text size="sm" c="dimmed" ta="center" mt="xl">
              {greeting(displayName)} — loading your workspace…
            </Text>
          ) : null}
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
