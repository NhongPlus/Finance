import { ActionIcon, Button, Group, Modal, NumberInput, Paper, SimpleGrid, Stack, Text, TextInput, ThemeIcon } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconPencil, IconPlus, IconTrash, IconWallet } from '@tabler/icons-react';
import { useState } from 'react';
import { walletApi } from '../api/services';
import { confirmDelete } from '../components/confirm';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { useFinance } from '../context/FinanceContext';
import { CHART_COLORS, formatMoney } from '../lib/finance';
import { notifyError } from '../lib/notify';
import type { Wallet } from '../types';

export default function Wallets() {
  const { wallets, refreshWallets } = useFinance();
  const [opened, { open, close }] = useDisclosure(false);
  const [editing, setEditing] = useState<Wallet | null>(null);
  const [name, setName] = useState('');
  const [balance, setBalance] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const total = wallets.reduce((sum, w) => sum + w.balance, 0);

  const openNew = () => {
    setEditing(null);
    setName('');
    setBalance(0);
    open();
  };

  const openEdit = (wallet: Wallet) => {
    setEditing(wallet);
    setName(wallet.name);
    setBalance(wallet.balance);
    open();
  };

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      notifyError('Missing name', 'Enter a wallet name.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await walletApi.rename(editing.id, trimmed);
      else await walletApi.create(trimmed, balance);
      await refreshWallets();
      close();
    } catch (err) {
      notifyError('Could not save wallet', err);
    } finally {
      setSaving(false);
    }
  };

  const remove = (wallet: Wallet) =>
    confirmDelete('Delete wallet?', `"${wallet.name}" will be removed.`, async () => {
      try {
        await walletApi.remove(wallet.id);
        await refreshWallets();
      } catch (err) {
        notifyError('Cannot delete wallet', err);
      }
    });

  return (
    <Stack gap="lg">
      <PageHeader
        eyebrow="Money"
        title="Wallets"
        description="Every account, card and cash balance in one place."
        action={
          <Button leftSection={<IconPlus size={16} />} onClick={openNew}>
            New wallet
          </Button>
        }
      />

      <Text size="sm" c="dimmed">
        Total balance:{' '}
        <Text span fw={650} c="dark.8">
          {formatMoney(total)}
        </Text>
      </Text>

      {wallets.length === 0 ? (
        <Paper className="surface">
          <EmptyState icon={IconWallet} title="No wallets yet" description="Add a bank account, cash or card to start tracking." />
        </Paper>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          {wallets.map((wallet, index) => (
            <Paper key={wallet.id} className="surface" p="lg">
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <Group gap="sm" wrap="nowrap">
                  <ThemeIcon variant="filled" color={CHART_COLORS[index % CHART_COLORS.length]} size={40} radius="md">
                    <IconWallet size={20} stroke={1.75} color="white" />
                  </ThemeIcon>
                  <Text fw={650} lineClamp={1}>
                    {wallet.name}
                  </Text>
                </Group>
                <Group gap={4} wrap="nowrap">
                  <ActionIcon variant="subtle" color="gray" aria-label="Edit wallet" onClick={() => openEdit(wallet)}>
                    <IconPencil size={16} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" color="red" aria-label="Delete wallet" onClick={() => remove(wallet)}>
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Group>
              <Text fz={24} fw={700} mt="lg" c={wallet.balance < 0 ? 'red.7' : 'dark.8'}>
                {formatMoney(wallet.balance)}
              </Text>
            </Paper>
          ))}
        </SimpleGrid>
      )}

      <Modal opened={opened} onClose={close} title={editing ? 'Rename wallet' : 'New wallet'}>
        <Stack gap="md">
          <TextInput label="Name" required value={name} onChange={(e) => setName(e.currentTarget.value)} />
          {editing ? (
            <Text size="xs" c="dimmed">
              Balance changes through transactions and transfers, so it cannot be edited here.
            </Text>
          ) : (
            <NumberInput
              label="Opening balance"
              thousandSeparator=","
              decimalScale={0}
              value={balance}
              onChange={(v) => setBalance(Number(v) || 0)}
            />
          )}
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
