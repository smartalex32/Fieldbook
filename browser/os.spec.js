import { expect, test } from '@playwright/test';
import { checkCourseExperience } from './fixtures/course-experience.js';

test.describe.configure({ mode: 'parallel' });

checkCourseExperience('os', { checkConsole: true });

test('reaps a simulated child while preserving the parent', async ({ page }) => {
  await page.goto('/#course/os/os-processes-threads-lifecycle');
  const lab = page.getByRole('region', { name: 'Replay a process tree' });
  await expect(lab.getByRole('button', { name: 'Fork child' })).toBeDisabled();
  await expect(lab.getByRole('button', { name: 'Exit', exact: true })).toBeDisabled();
  await lab.getByRole('button', { name: 'Wake', exact: true }).press('Enter');
  await lab.getByRole('button', { name: 'Exit', exact: true }).press('Enter');
  await expect(lab.getByRole('status')).toContainText('PID 3 exited and is a zombie');
  await lab.getByRole('combobox', { name: 'Selected PID' }).selectOption('2');
  await lab.getByRole('button', { name: 'Wait and reap' }).press('Enter');
  await expect(lab.getByRole('status')).toContainText('PID 2 collected the exit status of PID 3');
  await expect(lab.getByRole('list', { name: 'Process tree' })).not.toContainText('decoder');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(lab.getByRole('combobox', { name: 'Selected PID' })).toHaveValue('3');
});

test('compares scheduling response in the labelled timeline', async ({ page }) => {
  await page.goto('/#course/os/os-cpu-scheduling-context-switch');
  const lab = page.getByRole('region', { name: 'Compare CPU scheduling timelines' });
  const poll = lab.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Poll', exact: true }) });
  await expect(poll.getByRole('cell').first()).toHaveText('7');
  await lab.getByRole('combobox', { name: 'Policy' }).selectOption('rr');
  await expect(poll.getByRole('cell').first()).toHaveText('1');
  await lab.getByRole('slider', { name: 'Task switch cost (ms)' }).press('ArrowRight');
  await expect(poll.getByRole('cell').first()).toHaveText('2');
  await lab.getByText('Read timeline intervals').press('Enter');
  await expect(lab.getByText('2–3 ms · Switch')).toBeVisible();
});

test('shows child CoW, first to frame 7 and then to frame 9', async ({ page }) => {
  await page.goto('/#course/os/os-page-faults-mmap-cow');
  const lab = page.getByRole('region', { name: 'Translate virtual addresses' });
  const address = lab.getByRole('textbox', { name: 'Virtual address (hex)' });
  const result = lab.getByRole('status', { name: '', exact: true });
  await expect(address).toHaveValue('3ABC');
  await lab.getByRole('button', { name: 'Read', exact: true }).press('Enter');
  await expect(result).toContainText('physical 0x7ABC');
  await lab.getByRole('button', { name: 'Write', exact: true }).press('Enter');
  await expect(result).toContainText('physical 0x9ABC');
  await expect(result).toContainText('Minor · copy-on-write');
  await address.fill('10000');
  await lab.getByRole('button', { name: 'Read', exact: true }).press('Enter');
  await expect(result).toContainText('Enter a virtual address');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(address).toHaveValue('3ABC');
});

test('keeps an unlinked inode until the duplicated descriptor closes', async ({ page }) => {
  await page.goto('/#course/os/os-filesystems-inodes-fds');
  const lab = page.getByRole('region', { name: 'Follow links and open descriptors' });
  await lab.getByRole('button', { name: 'Open name' }).press('Enter');
  await lab.getByRole('button', { name: 'Duplicate descriptor' }).press('Enter');
  await lab.getByRole('button', { name: 'Unlink name' }).press('Enter');
  await expect(lab.getByText('0 hard links · 1 open descriptions · 4 KiB')).toBeVisible();
  const close = lab.getByRole('button', { name: 'Close descriptor' });
  await close.press('Enter');
  await expect(lab.getByRole('status')).toHaveText('Closed FD 3.');
  await close.press('Enter');
  await expect(lab.getByRole('status')).toContainText('Inode 1 is now reclaimed');
});
