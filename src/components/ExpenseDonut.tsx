import { Box, Text } from '@mantine/core';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { formatMoney } from '../lib/finance';

export function ExpenseDonut({
  slices,
  total,
}: {
  slices: { name: string; value: number; color: string }[];
  total: number;
}) {
  const { settings } = useFinance();
  return (
    <Box pos="relative" h={240}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={slices} dataKey="value" nameKey="name" innerRadius={68} outerRadius={92} paddingAngle={2} stroke="none">
            {slices.map((slice) => (
              <Cell key={slice.name} fill={slice.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatMoney(typeof value === 'number' ? value : Number(value), settings.currency)}
            contentStyle={{
              border: '1px solid #e7ebf3',
              borderRadius: 12,
              boxShadow: '0 8px 24px rgba(16, 24, 40, 0.08)',
              fontSize: 13,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <Box className="donut-center">
        <Text size="xs" c="dimmed" ta="center">
          Spent
        </Text>
        <Text fw={700} ta="center" fz={15}>
          {formatMoney(total, settings.currency)}
        </Text>
      </Box>
    </Box>
  );
}
