import { Group, Paper, Text } from '@mantine/core';
import type { ReactNode } from 'react';

export function SectionCard({
  title,
  description,
  action,
  children,
  flush = false,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  flush?: boolean;
}) {
  return (
    <Paper className="surface" p={flush ? 0 : 'lg'}>
      <Group justify="space-between" align="flex-start" gap="sm" px={flush ? 'lg' : 0} pt={flush ? 'lg' : 0} pb="md" wrap="nowrap">
        <div>
          <Text fw={650}>{title}</Text>
          {description ? (
            <Text size="xs" c="dimmed" mt={2}>
              {description}
            </Text>
          ) : null}
        </div>
        {action}
      </Group>
      {children}
    </Paper>
  );
}
