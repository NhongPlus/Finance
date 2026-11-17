import { Button, Stack, Text, ThemeIcon } from '@mantine/core';
import type { ReactNode } from 'react';
import type { ComponentType } from 'react';

type Glyph = ComponentType<{ size?: number; stroke?: number }>;

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: Glyph;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Stack align="center" gap={6} py={36} px="md">
      <ThemeIcon size={48} radius="xl" variant="light" color="indigo">
        <Icon size={22} stroke={1.75} />
      </ThemeIcon>
      <Text fw={650} mt={8}>
        {title}
      </Text>
      <Text size="sm" c="dimmed" ta="center" maw={380}>
        {description}
      </Text>
      {action ? <div style={{ marginTop: 8 }}>{action}</div> : null}
    </Stack>
  );
}

export function InlineError({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <Stack align="center" gap="xs" py={28}>
      <Text fw={650}>{title}</Text>
      {action ?? <Button variant="light">Try again</Button>}
    </Stack>
  );
}
