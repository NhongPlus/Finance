import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';

export function confirmDelete(title: string, message: string, onConfirm: () => void) {
  modals.openConfirmModal({
    title,
    centered: true,
    radius: 'lg',
    children: (
      <Text size="sm" c="dimmed">
        {message}
      </Text>
    ),
    labels: { confirm: 'Delete', cancel: 'Cancel' },
    confirmProps: { color: 'red' },
    onConfirm,
  });
}
