import { Group, Text, UnstyledButton } from '@mantine/core';
import { COLOR_SWATCHES } from '../lib/finance';

export function ColorSwatches({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const colors = COLOR_SWATCHES.includes(value) ? COLOR_SWATCHES : [value, ...COLOR_SWATCHES];
  return (
    <div>
      <Text size="sm" fw={500} mb={8}>
        Color
      </Text>
      <Group gap={8}>
        {colors.map((color) => {
          const selected = color === value;
          return (
            <UnstyledButton
              key={color}
              aria-label={`Use color ${color}`}
              aria-pressed={selected}
              onClick={() => onChange(color)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                background: color,
                boxShadow: selected ? `0 0 0 2px #fff, 0 0 0 4px ${color}` : 'inset 0 0 0 1px rgba(16,24,40,0.08)',
              }}
            />
          );
        })}
      </Group>
    </div>
  );
}
