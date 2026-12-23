import { svgColors as c } from '../../components/lab/FigureKit.jsx';

/*
 * One colour, one meaning, in every drawing and lab of this course:
 * program  a program, its threads and what it holds (accent)
 * kernel   the kernel and the records it keeps (violet)
 * hardware the CPU, memory frames, devices, disks and files on them (blue)
 * good     allowed, finished, safe or already at hand (teal)
 * wait     ready but waiting, at a limit, or not yet saved (amber)
 * bad      refused, failed or lost (rose)
 * idle     inactive, empty or asleep (grey)
 */
export const tone = {
  program: c.accent, kernel: c.violet, hardware: c.primary, good: c.secondary, wait: c.warning, bad: c.danger, idle: c.axis,
};
