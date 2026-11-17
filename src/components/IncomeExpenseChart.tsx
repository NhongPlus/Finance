import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { currencySymbol, formatMoney } from '../lib/finance';

export function IncomeExpenseChart({
  data,
}: {
  data: { label: string; income: number; expense: number }[];
}) {
  const { settings } = useFinance();
  const symbol = currencySymbol(settings.currency);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} barGap={4} barCategoryGap="28%">
        <CartesianGrid stroke="#eef1f6" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: '#98a2b3', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: '#98a2b3', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={48}
          tickFormatter={(value: number) => (value >= 1000 ? `${symbol}${Math.round(value / 1000)}k` : `${symbol}${value}`)}
        />
        <Tooltip
          cursor={{ fill: 'rgba(79, 70, 229, 0.04)' }}
          formatter={(value, name) => [
            formatMoney(typeof value === 'number' ? value : Number(value), settings.currency),
            name === 'income' ? 'Income' : 'Expenses',
          ]}
          contentStyle={{
            border: '1px solid #e7ebf3',
            borderRadius: 12,
            boxShadow: '0 8px 24px rgba(16, 24, 40, 0.08)',
            fontSize: 13,
          }}
        />
        <Bar dataKey="income" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={18} />
        <Bar dataKey="expense" fill="#fb7185" radius={[6, 6, 0, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
