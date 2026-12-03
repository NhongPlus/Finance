import { Button, Paper, Stack, Text, Title } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import { useFinance } from '../../context/FinanceContext';

export function ErrorScreen() {
  const { reload } = useFinance();
  return (
    <Paper className="surface" p="xl" maw={520} mx="auto" mt="xl">
      <Stack align="center" gap="sm">
        <IconAlertTriangle size={28} color="#e11d48" />
        <Title order={3}>Could not load your data</Title>
        <Text size="sm" c="dimmed" ta="center">
          The server may be down, or your session may need a fresh sign-in. Check that PersonalFinanceAPI is running, then try again.
        </Text>
        <Button mt="sm" onClick={() => void reload()}>
          Try again
        </Button>
      </Stack>
    </Paper>
  );
}
