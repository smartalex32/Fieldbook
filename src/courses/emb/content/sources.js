export const sources = {
  cps: ['EMB-01 · Edward A. Lee and Sanjit A. Seshia, Introduction to Embedded Systems, 2nd ed. (2017)', 'https://ptolemy.berkeley.edu/books/leeseshia/download.html'],
  liu: ['EMB-02 · Jane W. S. Liu, Real-Time Systems (2000), bibliographic reference', 'https://www.pearson.com/en-us/subject-catalog/p/real-time-systems/P200000003344'],
  white: ['EMB-03 · Elecia White, Making Embedded Systems, 2nd ed. (2024), publisher contents', 'https://www.oreilly.com/library/view/making-embedded-systems/9781098151539/'],
  arm: ['EMB-04a · Arm, Cortex-M4 Technical Reference Manual, exception model and NVIC', 'https://documentation-service.arm.com/static/5fce431be167456a35b36ade'],
  armv8: ['EMB-04b · Arm, Introduction to the Armv8-M Architecture and its Programmers Model, exception masks', 'https://documentation-service.arm.com/static/64b7f5c638511951cb79fc45'],
  cmsis: ['EMB-04c · Arm CMSIS 6, NVIC priority interface', 'https://arm-software.github.io/CMSIS_6/main/Core/group__NVIC__gr.html'],
  latency: ['EMB-04d · Joseph Yiu (Arm), Cortex-M interrupt latency and entry assumptions', 'https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/beginner-guide-on-interrupt-latency-and-interrupt-latency-of-the-arm-cortex-m-processors'],
  freertos: ['EMB-05a · FreeRTOS Kernel V11.1.0, queue.h, ISR send and task wakeup contract', 'https://github.com/FreeRTOS/FreeRTOS-Kernel/blob/V11.1.0/include/queue.h'],
  freertosPort: ['EMB-05b · FreeRTOS Kernel V11.1.0, GCC ARM_CM4F port, interrupt priority validation', 'https://github.com/FreeRTOS/FreeRTOS-Kernel/blob/V11.1.0/portable/GCC/ARM_CM4F/port.c'],
  zephyrSched: ['EMB-05c · Zephyr 4.2.0, scheduling policy, static priority and deadline tie-break', 'https://docs.zephyrproject.org/4.2.0/kernel/services/scheduling/index.html'],
  zephyrQueue: ['EMB-05d · Zephyr 4.2.0, message queues and ISR rules', 'https://docs.zephyrproject.org/4.2.0/kernel/services/data_passing/message_queues.html'],
  zephyrMutex: ['EMB-05e · Zephyr 4.2.0, mutexes and priority inheritance', 'https://github.com/zephyrproject-rtos/zephyr/blob/v4.2.0/doc/kernel/services/synchronization/mutexes.rst'],
  ll: ['EMB-06 · C. L. Liu and J. W. Layland, Scheduling Algorithms for Multiprogramming in a Hard-Real-Time Environment, Journal of the ACM 20(1), 46–61 (1973), §§3–5', 'https://igm.univ-mlv.fr/~masson/pdfANDps/liulayland73.pdf'],
  rta: ['EMB-07 · N. Audsley, A. Burns, M. Richardson, K. Tindell and A. Wellings, Applying New Scheduling Theory to Static Priority Pre-emptive Scheduling, Software Engineering Journal 8(5), 284–292 (1993), §§3–4', 'https://beru.univ-brest.fr/cheddar/publications/audsley93.pdf'],
  ut: ['EMB-08 · Jonathan Valvano and Ramesh Yerraballi, Introduction to Embedded Systems, UT Austin EE319K (2022 edition)', 'https://embedded.ece.utexas.edu/'],
  c: ['EMB-09 · ISO WG14 N1570, C11 committee draft, §§5.1.2.3–4, 6.7.3, 7.17 (2011)', 'https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf'],
  linker: ['EMB-10 · GNU Binutils, ld manual, Output Section LMA', 'https://www.sourceware.org/binutils/docs/ld/Output-Section-LMA.html'],
  stm32: ['EMB-11 · STMicroelectronics RM0008 rev. 21, DMA, timers, ADC, sleep and watchdog chapters', 'https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf'],
  cache: ['EMB-12 · STMicroelectronics AN4839, STM32F7/H7 cache and non-coherent DMA', 'https://www.st.com/resource/en/application_note/dm00272913-level-1-cache-on-stm32f7-series-and-stm32h7-series-stmicroelectronics.pdf'],
  i2c: ['EMB-13 · NXP UM10204 rev. 7.0 (2021), §§3.1 and 6, I²C signalling and timing', 'https://www.nxp.com/docs/en/user-guide/UM10204.pdf'],
  spi: ['EMB-14 · Microchip, SPI Transfer Modes, clock polarity and phase', 'https://onlinedocs.microchip.com/oxy/GUID-DDF2C9BC-07FB-4ABF-938A-774B157B4519-en-US-11/GUID-0E901CC4-8D8D-458D-8FF5-8898F0C41259.html'],
  uart: ['EMB-15 · Microchip, UART Asynchronous Modes, framing and bit order', 'https://onlinedocs.microchip.com/oxy/GUID-B6A81DBA-6AA5-4E9A-8EF4-B633AF28B555-en-US-17/GUID-F37FDF72-1D87-438A-A2F1-D70FD2AC07AC.html'],
  can: ['EMB-16 · Robert Bosch GmbH, CAN Specification Version 2.0 (1991), Parts A and B', 'https://www.tekeye.uk/downloads/can2spec.pdf'],
  linux: ['EMB-17 · Linux kernel documentation, How realtime kernels differ', 'https://docs.kernel.org/core-api/real-time/differences.html'],
  cpp: ['EMB-18 · ISO WG21 N4861 (April 2020), [intro.races], [atomics.order], [dcl.constexpr]', 'https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2020/n4861.pdf'],
  gcc: ['EMB-19 · GNU Compiler Collection manual, When is a Volatile Object Accessed?', 'https://gcc.gnu.org/onlinedocs/gcc/Volatiles.html'],
  stmAdc: ['EMB-22 · STMicroelectronics AN2834 §4.4.3, sampling time and source impedance', 'https://www.st.com/resource/en/application_note/an2834-how-to-optimize-the-adc-accuracy-in-the-stm32-mcus-stmicroelectronics.pdf#page=44'],
  stmTimer: ['EMB-20 · STMicroelectronics AN4013 rev. 15 (2026), STM32 timers, time base and PWM', 'https://www.st.com/resource/en/application_note/an4013-stm32-crossseries-timer-overview-stmicroelectronics.pdf'],
};

export function cite(keys) {
  return keys.map(key => {
    const [label, url] = sources[key];
    return { label, url };
  });
}
