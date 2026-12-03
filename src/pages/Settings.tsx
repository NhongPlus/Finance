import { Button, Group, Stack, Text, TextInput } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { SectionCard } from '../components/SectionCard';

export default function Settings() {
  const { user, logout } = useAuth();

  return (
    <Stack gap="lg">
      <PageHeader eyebrow="Account" title="Settings" description="Your account details." />

      <SectionCard title="Profile" description="Account information from PersonalFinanceAPI.">
        <Stack gap="md">
          <TextInput label="Full name" value={user?.fullName ?? ''} readOnly />
          <TextInput label="Email" value={user?.email ?? ''} readOnly />
          <Text size="xs" c="dimmed">
            Editing your profile is not available yet: the API has no endpoint to update the user.
          </Text>
        </Stack>
      </SectionCard>

      <Group justify="flex-end">
        <Button color="red" variant="light" leftSection={<IconLogout size={16} />} onClick={logout}>
          Sign out
        </Button>
      </Group>
    </Stack>
  );
}
