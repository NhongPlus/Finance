import { Group, Paper, Text, ThemeIcon } from '@mantine/core';
import type { ReactNode } from 'react';

export function StatCard({
  label,
  value,
  icon,
  color,
  hint,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  color: string;
  hint: ReactNode;
}) {
  return (
    <Paper className="surface" p="lg">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Text className="stat-label">{label}</Text>
        <ThemeIcon variant="light" color={color} size={38} radius="md">
          {icon}
        </ThemeIcon>
      </Group>
      <Text className="stat-value">{value}</Text>
      <div className="stat-foot">{hint}</div>
    </Paper>
  );
}
