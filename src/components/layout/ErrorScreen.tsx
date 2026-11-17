import { Button, Paper, Stack, Text, Title } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useFinance } from '../../context/FinanceContext';

export function ErrorScreen() {
  const { restoreSample } = useFinance();
  return (
    <Paper className="surface" p="xl" maw={520} mx="auto" mt="xl">
      <Stack align="center" gap="sm">
        <IconAlertTriangle size={28} color="#e11d48" />
        <Title order={3}>This workspace could not be read</Title>
        <Text size="sm" c="dimmed" ta="center">
          The saved finance data on this browser is incomplete or damaged. Restoring the sample workspace replaces it.
        </Text>
        <Button
          mt="sm"
          onClick={() => {
            restoreSample();
            notifications.show({
              color: 'indigo',
              title: 'Sample workspace restored',
              message: 'Balances, transactions, and budgets are ready to review.',
            });
          }}
        >
          Restore sample data
        </Button>
      </Stack>
    </Paper>
  );
}
