import { ActionIcon, Badge, Button, Group, Modal, SegmentedControl, Stack, Text, TextInput, ThemeIcon } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconCategory, IconPencil, IconPlus, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
import { categoryApi } from '../api/services';
import { confirmDelete } from '../components/confirm';
import { PageHeader } from '../components/PageHeader';
import { SectionCard } from '../components/SectionCard';
import { useFinance } from '../context/FinanceContext';
import { notifyError } from '../lib/notify';
import { TX_TYPE, type Category, type TxType } from '../types';

const typeOptions = [
  { value: String(TX_TYPE.EXPENSE), label: 'Expense' },
  { value: String(TX_TYPE.INCOME), label: 'Income' },
];

export default function Categories() {
  const { categories, refreshCategories } = useFinance();
  const [opened, { open, close }] = useDisclosure(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<TxType>(TX_TYPE.EXPENSE);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing(null);
    setName('');
    setType(TX_TYPE.EXPENSE);
    open();
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setName(category.name);
    setType(category.type);
    open();
  };

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      notifyError('Missing name', 'Enter a category name.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await categoryApi.update(editing.id, trimmed, type);
      else await categoryApi.create(trimmed, type);
      await refreshCategories();
      close();
    } catch (err) {
      notifyError('Could not save category', err);
    } finally {
      setSaving(false);
    }
  };

  const remove = (category: Category) =>
    confirmDelete('Delete category?', `"${category.name}" will be removed.`, async () => {
      try {
        await categoryApi.remove(category.id);
        await refreshCategories();
      } catch (err) {
        // Backend từ chối khi danh mục đang có giao dịch hoặc ngân sách
        notifyError('Cannot delete category', err);
      }
    });

  const renderList = (list: Category[]) => {
    if (list.length === 0) {
      return (
        <Text size="sm" c="dimmed">
          No categories yet.
        </Text>
      );
    }
    return (
      <Stack gap={0}>
        {list.map((c) => (
          <Group key={c.id} justify="space-between" wrap="nowrap" py={10} style={{ borderTop: '1px solid #eef1f6' }}>
            <Group gap="sm" wrap="nowrap">
              <ThemeIcon variant="light" color={c.type === TX_TYPE.INCOME ? 'teal' : 'indigo'} size={34} radius="md">
                <IconCategory size={16} stroke={1.75} />
              </ThemeIcon>
              <Text size="sm" fw={600}>
                {c.name}
              </Text>
              {c.isSystem ? (
                <Badge variant="light" color="gray" size="sm">
                  Default
                </Badge>
              ) : null}
            </Group>
            {c.isSystem ? null : (
              <Group gap={4} wrap="nowrap">
                <ActionIcon variant="subtle" color="gray" aria-label="Edit category" onClick={() => openEdit(c)}>
                  <IconPencil size={16} />
                </ActionIcon>
                <ActionIcon variant="subtle" color="red" aria-label="Delete category" onClick={() => remove(c)}>
                  <IconTrash size={16} />
                </ActionIcon>
              </Group>
            )}
          </Group>
        ))}
      </Stack>
    );
  };

  return (
    <Stack gap="lg">
      <PageHeader
        eyebrow="Planning"
        title="Categories"
        description="Group your income and spending. Default categories are read-only."
        action={
          <Button leftSection={<IconPlus size={16} />} onClick={openNew}>
            New category
          </Button>
        }
      />

      <SectionCard title="Income categories">{renderList(categories.filter((c) => c.type === TX_TYPE.INCOME))}</SectionCard>
      <SectionCard title="Expense categories">{renderList(categories.filter((c) => c.type === TX_TYPE.EXPENSE))}</SectionCard>

      <Modal opened={opened} onClose={close} title={editing ? 'Edit category' : 'New category'}>
        <Stack gap="md">
          <TextInput label="Name" required value={name} onChange={(e) => setName(e.currentTarget.value)} />
          <SegmentedControl fullWidth data={typeOptions} value={String(type)} onChange={(v) => setType(Number(v) as TxType)} />
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={close}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving}>
              Save
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
