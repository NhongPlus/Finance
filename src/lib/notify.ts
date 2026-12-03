import { notifications } from '@mantine/notifications';

export function errorMessage(problem: unknown) {
  return problem instanceof Error ? problem.message : String(problem);
}

export function notifyError(title: string, problem: unknown) {
  notifications.show({ color: 'red', title, message: errorMessage(problem) });
}

export function notifySuccess(title: string, message = '') {
  notifications.show({ color: 'indigo', title, message });
}
