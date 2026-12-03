import { Anchor, Button, Group, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../lib/notify';

type Mode = 'login' | 'register';

export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === 'register';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password || (isRegister && !fullName.trim())) {
      setError('Please fill in all required fields.');
      return;
    }
    if (isRegister && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (isRegister) await register(fullName.trim(), email.trim(), password);
      else await login(email.trim(), password);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <Stack align="center" justify="center" mih="100vh" bg="#f4f6fb" p="md">
      <Paper className="surface" p="xl" w="100%" maw={400}>
        <Group gap={10} mb="lg">
          <span className="brand-mark" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2.5 12.5 6.4 8.2l2.5 2.2L15.2 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <Text fw={700}>Meridian</Text>
        </Group>

        <Title order={3}>{isRegister ? 'Create your account' : 'Sign in'}</Title>
        <Text size="sm" c="dimmed" mt={4} mb="lg">
          {isRegister ? 'Your wallets and transactions are private to your account.' : 'Welcome back. Enter your details to continue.'}
        </Text>

        <form onSubmit={submit}>
          <Stack gap="md">
            {isRegister ? (
              <TextInput label="Full name" required value={fullName} onChange={(e) => setFullName(e.currentTarget.value)} autoComplete="name" />
            ) : null}
            <TextInput
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              autoComplete="email"
            />
            <PasswordInput
              label="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
            {error ? (
              <Text size="sm" c="red.7" role="alert">
                {error}
              </Text>
            ) : null}
            <Button type="submit" fullWidth loading={submitting}>
              {isRegister ? 'Create account' : 'Sign in'}
            </Button>
          </Stack>
        </form>

        <Text size="sm" c="dimmed" ta="center" mt="lg">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Anchor
            component="button"
            type="button"
            size="sm"
            onClick={() => {
              setMode(isRegister ? 'login' : 'register');
              setError(null);
            }}
          >
            {isRegister ? 'Sign in' : 'Create an account'}
          </Anchor>
        </Text>
      </Paper>
    </Stack>
  );
}
