import { Group, Text, Title } from '@mantine/core';
import type { ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
      <div>
        {eyebrow ? (
          <Text size="xs" fw={650} c="indigo.7" tt="uppercase" style={{ letterSpacing: '0.08em' }}>
            {eyebrow}
          </Text>
        ) : null}
        <Title order={2} className="page-title">
          {title}
        </Title>
        {description ? (
          <Text c="dimmed" size="sm" mt={6} maw={560}>
            {description}
          </Text>
        ) : null}
      </div>
      {action}
    </Group>
  );
}
