import { ActionIcon, Group, Text } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { monthLabel, shiftMonth, type MonthKey } from '../lib/finance';

export function MonthSwitcher({ value, onChange }: { value: MonthKey; onChange: (next: MonthKey) => void }) {
  return (
    <Group gap={6} wrap="nowrap">
      <ActionIcon variant="default" aria-label="Previous month" onClick={() => onChange(shiftMonth(value, -1))}>
        <IconChevronLeft size={16} />
      </ActionIcon>
      <Text fw={600} size="sm" miw={150} ta="center">
        {monthLabel(value)}
      </Text>
      <ActionIcon variant="default" aria-label="Next month" onClick={() => onChange(shiftMonth(value, 1))}>
        <IconChevronRight size={16} />
      </ActionIcon>
    </Group>
  );
}
