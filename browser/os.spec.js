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
  const tree = lab.getByRole('img', { name: /Process tree/ });
  await expect(tree).toContainText('gateway');
  await expect(tree).not.toContainText('decoder');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(lab.getByRole('combobox', { name: 'Selected PID' })).toHaveValue('3');
});

test('compares scheduling response in the labelled timeline', async ({ page }) => {
  await page.goto('/#course/os/os-cpu-scheduling-context-switch');
  const lab = page.getByRole('region', { name: 'Compare CPU scheduling timelines' });
  const poll = lab.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Poll', exact: true }) });
  await expect(poll.getByRole('cell').first()).toHaveText('7');
  await lab.getByRole('radio', { name: 'Round-robin' }).click();
  await expect(poll.getByRole('cell').first()).toHaveText('1');
  await lab.getByRole('slider', { name: 'Task switch cost (ms)' }).press('ArrowRight');
  await expect(poll.getByRole('cell').first()).toHaveText('2');
  await lab.getByText('Read timeline intervals').press('Enter');
  await expect(lab.getByText('2–3 ms · Switch')).toBeVisible();
});

test('shows child CoW, first to frame 4 and then to frame 9', async ({ page }) => {
  await page.goto('/#course/os/os-page-faults-mmap-cow');
  const lab = page.getByRole('region', { name: 'Translate virtual addresses' });
  const address = lab.getByRole('textbox', { name: 'Virtual address (hex)' });
  const result = lab.getByRole('status', { name: '', exact: true });
  await expect(address).toHaveValue('1024');
  await lab.getByRole('button', { name: 'Read', exact: true }).press('Enter');
  await expect(result).toContainText('physical 0x4024');
  await lab.getByRole('button', { name: 'Write', exact: true }).press('Enter');
  await expect(result).toContainText('physical 0x9024');
  await expect(result).toContainText('Minor · copy-on-write');
  await address.fill('10000');
  await lab.getByRole('button', { name: 'Read', exact: true }).press('Enter');
  await expect(result).toContainText('Enter a virtual address');
  await lab.getByRole('button', { name: 'Reset lab parameters' }).press('Enter');
  await expect(address).toHaveValue('1024');
});

test('keeps an unlinked inode until the duplicated descriptor closes', async ({ page }) => {
  await page.goto('/#course/os/os-filesystems-inodes-fds');
  const lab = page.getByRole('region', { name: 'Follow links and open descriptors' });
  await lab.getByRole('button', { name: 'Open name' }).press('Enter');
  await lab.getByRole('button', { name: 'Duplicate descriptor' }).press('Enter');
  await lab.getByRole('button', { name: 'Unlink name' }).press('Enter');
  await expect(lab.getByRole('img', { name: /no names, held open by FD 3 and FD 4/ })).toBeVisible();
  const close = lab.getByRole('button', { name: 'Close descriptor' });
  await close.press('Enter');
  await expect(lab.getByRole('status')).toHaveText('Closed FD 3.');
  await close.press('Enter');
  await expect(lab.getByRole('status')).toContainText('Inode 1 is now reclaimed');
});

test('a power cut damages a file overwritten in place but not one replaced by rename', async ({ page }) => {
  await page.goto('/#course/os/os-buffered-io-page-cache');
  const lab = page.getByRole('region', { name: 'Save a checkpoint and cut the power' });
  const next = lab.getByRole('button', { name: 'Next step' });
  await lab.getByRole('checkbox', { name: 'Cut the power here' }).check();
  await expect(lab.getByText('A whole version survives')).toBeVisible();
  while (await next.isEnabled()) {
    await next.click();
    await expect(lab.getByText('A whole version survives')).toBeVisible();
  }
  await expect(lab.getByRole('status')).toHaveText('Sync the directory.');
  await lab.getByRole('radio', { name: 'Overwrite in place' }).click();
  await expect(lab.getByText('Checkpoint may be damaged')).toBeVisible();
  await expect(lab.getByRole('img', { name: /an empty file/ })).toBeVisible();
});

test('a spare write end keeps the pipe reader waiting after the writer exits', async ({ page }) => {
  await page.goto('/#course/os/os-ipc-pipes-signals-sockets');
  const lab = page.getByRole('region', { name: 'Fill, drain and close a pipe' });
  const read = lab.getByRole('button', { name: 'Read a chunk' });
  await lab.getByRole('button', { name: 'Let the writer exit' }).press('Enter');
  await read.press('Enter');
  await read.press('Enter');
  await expect(lab.getByRole('status')).toContainText('spare write end is still open');
  await lab.getByRole('button', { name: 'Close the spare end' }).press('Enter');
  await expect(lab.getByRole('status')).toContainText('the reader reaches end of file');
});

test('more threads spend the CPU budget sooner and a larger quota removes the pauses', async ({ page }) => {
  await page.goto('/#course/os/os-namespaces-cgroups');
  const lab = page.getByRole('region', { name: 'Spend a CPU budget' });
  await expect(lab.getByRole('img', { name: /Work finishes at 325 milliseconds/ })).toBeVisible();
  await lab.getByRole('radio', { name: '4', exact: true }).click();
  await expect(lab.getByRole('img', { name: /Work finishes at 312.5 milliseconds/ })).toBeVisible();
  await lab.getByRole('slider', { name: 'Quota per 100 ms period' }).press('End');
  await expect(lab.getByText('Never throttled')).toBeVisible();
});
