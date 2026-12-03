import { Button, Group, PasswordInput, Stack, Text, TextInput } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { SectionCard } from '../components/SectionCard';
import { accountApi } from '../api/services';
import { notifyError, notifySuccess } from '../lib/notify';

export default function Settings() {
  const { user, logout, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName ?? '');
  }, [user?.fullName]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      notifyError('Could not update profile', 'Full name is required.');
      return;
    }

    setProfileSaving(true);
    try {
      await updateProfile(trimmedName);
      notifySuccess('Profile updated');
    } catch (error) {
      notifyError('Could not update profile', error);
    } finally {
      setProfileSaving(false);
    }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      notifyError('Could not change password', 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      notifyError('Could not change password', 'New password confirmation does not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      await accountApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notifySuccess('Password changed');
    } catch (error) {
      notifyError('Could not change password', error);
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <Stack gap="lg">
      <PageHeader eyebrow="Account" title="Settings" description="Your account details." />

      <SectionCard title="Profile" description="Account information from PersonalFinanceAPI.">
        <form onSubmit={saveProfile}>
          <Stack gap="md">
            <TextInput
              label="Full name"
              required
              minLength={2}
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.currentTarget.value)}
            />
            <TextInput label="Email" value={user?.email ?? ''} readOnly />
            <Group justify="flex-end">
              <Button type="submit" loading={profileSaving} disabled={!fullName.trim()}>
                Save profile
              </Button>
            </Group>
          </Stack>
        </form>
      </SectionCard>

      <SectionCard title="Change password" description="Confirm your current password before choosing a new one.">
        <form onSubmit={savePassword}>
          <Stack gap="md">
            <PasswordInput
              label="Current password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.currentTarget.value)}
            />
            <PasswordInput
              label="New password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.currentTarget.value)}
            />
            <PasswordInput
              label="Confirm new password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.currentTarget.value)}
            />
            <Text size="xs" c="dimmed">
              Use at least 8 characters. Your current session will remain signed in.
            </Text>
            <Group justify="flex-end">
              <Button
                type="submit"
                loading={passwordSaving}
                disabled={!currentPassword || !newPassword || !confirmPassword}
              >
                Change password
              </Button>
            </Group>
          </Stack>
        </form>
      </SectionCard>

      <Group justify="flex-end">
        <Button color="red" variant="light" leftSection={<IconLogout size={16} />} onClick={logout}>
          Sign out
        </Button>
      </Group>
    </Stack>
  );
}
