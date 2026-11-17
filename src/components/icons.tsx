import type { ComponentType } from 'react';
import {
  IconBolt,
  IconBriefcase,
  IconBuildingBank,
  IconCar,
  IconCash,
  IconChartLine,
  IconCreditCard,
  IconDeviceMobile,
  IconDeviceTv,
  IconDots,
  IconHeartbeat,
  IconHome,
  IconPigMoney,
  IconPlane,
  IconReceiptRefund,
  IconRepeat,
  IconShoppingBag,
  IconShoppingCart,
  IconToolsKitchen2,
} from '@tabler/icons-react';
import type { CategoryIcon, WalletType } from '../types';

type GlyphProps = { size?: number; stroke?: number; color?: string };

const categoryIcons: Record<CategoryIcon, ComponentType<GlyphProps>> = {
  salary: IconBriefcase,
  freelance: IconCash,
  investment: IconChartLine,
  refund: IconReceiptRefund,
  housing: IconHome,
  groceries: IconShoppingCart,
  dining: IconToolsKitchen2,
  transport: IconCar,
  utilities: IconBolt,
  health: IconHeartbeat,
  shopping: IconShoppingBag,
  entertainment: IconDeviceTv,
  subscriptions: IconRepeat,
  travel: IconPlane,
  other: IconDots,
};

const walletIcons: Record<WalletType, ComponentType<GlyphProps>> = {
  cash: IconCash,
  bank: IconBuildingBank,
  ewallet: IconDeviceMobile,
  credit: IconCreditCard,
  savings: IconPigMoney,
};

export const walletTypeLabel: Record<WalletType, string> = {
  cash: 'Cash',
  bank: 'Bank',
  ewallet: 'E-wallet',
  credit: 'Credit',
  savings: 'Savings',
};

export const categoryIconLabel: Record<CategoryIcon, string> = {
  salary: 'Salary',
  freelance: 'Freelance',
  investment: 'Investments',
  refund: 'Refund',
  housing: 'Housing',
  groceries: 'Groceries',
  dining: 'Dining',
  transport: 'Transport',
  utilities: 'Utilities',
  health: 'Health',
  shopping: 'Shopping',
  entertainment: 'Entertainment',
  subscriptions: 'Subscriptions',
  travel: 'Travel',
  other: 'Other',
};

export const categoryIconOptions = (Object.keys(categoryIconLabel) as CategoryIcon[]).map((value) => ({
  value,
  label: categoryIconLabel[value],
}));

export function CategoryGlyph({ icon, size = 18, stroke = 1.75, color }: GlyphProps & { icon: CategoryIcon }) {
  const Icon = categoryIcons[icon] ?? IconDots;
  return <Icon size={size} stroke={stroke} color={color} />;
}

export function WalletGlyph({ type, size = 18, stroke = 1.75, color }: GlyphProps & { type: WalletType }) {
  const Icon = walletIcons[type];
  return <Icon size={size} stroke={stroke} color={color} />;
}
