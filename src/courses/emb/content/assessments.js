import { embId, question } from './lesson.js';

function makeAssessment(id, title, task, criteria, questions) {
  return {
    id, title, task, criteria,
    description: 'Submit the short questions to check your decisions. Use the criteria to review your design independently.',
    questions: questions.map(([lesson, ...item]) => question(item, embId(lesson))),
  };
}

export const units = {
  processor: makeAssessment('processor-memory-assessment', 'Place a river logger’s firmware',
    'For a station with 32 KiB SRAM, sketch the MCU/gateway boundary and a startup map. Budget 2 KiB initialised writable state, 19 KiB zeroed objects, 4 KiB other reservations and a 5 KiB nested-stack bound. Describe a W1C overrun response and a calibration commit that survives interruption.',
    ['Place .data at a flash load address and SRAM run address, and show the remaining 2 KiB SRAM.',
      'Draw startup initialisation and separate gateway recovery from sample acquisition.',
      'Clear only the named flag with a direct mask and distinguish volatile access from ownership.'],
    [
      ['memory-flash-ram-nvm', 'space', 'How much SRAM remains in this provisional budget?', ['2 KiB', '4 KiB', '7 KiB'], 0, 'Subtract 2 + 19 + 4 + 5 = 30 KiB from 32 KiB. Both writable sections and the stack consume SRAM.'],
      ['cpu-registers-mmio', 'mask', 'How should the logger clear only overrun bit 2 in a W1C register?', ['Clear that bit in a cached copy and write back', 'Write 0x04 directly', 'Write all ones'], 1, 'The only one bit is the requested clear. The cached write can omit bit 2 or clear unrelated flags and all ones clears all writable flags.'],
    ]),
  signals: makeAssessment('signals-time-assessment', 'Calibrate and time a sensor channel',
    'Set up a virtual sensor channel with codes 500 and 2500 at 0 and 2 m of stage. Choose a 5 kHz edge-aligned PWM output at a 4 MHz timer input and use 60% duty. Add a sampled-interference and GPIO bounce test.',
    ['Show that code 1500 maps to 1.0 m within the assumed linear calibration.',
      'Give PSC = 0, ARR = 799 and CCR = 480 or an equivalent exact configuration for the STM32 inclusive counter.',
      'Identify analogue filtering, timing and hardware tolerances in the test.'],
    [
      ['gpio-adc-dac', 'calibration', 'What stage corresponds to code 1500 in the stated calibration?', ['1.5 m', '0.5 m', '1.0 m'], 2, 'The code is halfway between the calibration endpoints. The full code span is 2000 per 2 m.'],
      ['timers-counters-pwm', 'reload', 'At PSC = 0, which STM32 ARR and CCR give the requested waveform?', ['799 and 480', '800 and 480', '799 and 479'], 0, 'There are 800 inclusive count states. At 60% duty, 480 of them must meet CNT < CCR.'],
    ]),
  acquisition: makeAssessment('acquisition-assessment', 'Move a burst stream into firmware',
    'Plan a timer-triggered, one-channel stream at 50 ksample/s with 16-bit samples. Use two halves of 200 samples and a bounded notification. Calculate ownership deadlines, document overrun and cache handling, and draw edge-to-first-service and block-end-to-consumption evidence.',
    ['Show 800 B of total buffer space and 4 ms to consume a completed half.',
      'Identify the DMA path, ownership handoff and bounded notification separately.',
      'Give an overload policy and, for non-coherent cached memory, a documented maintenance sequence or non-cacheable placement.'],
    [
      ['dma-zero-copy', 'reuse', 'How long until the completed half is reused after handoff?', ['2 ms', '4 ms', '8 ms'], 1, 'The other half is 200/50,000 s = 4 ms. The whole buffer fill time is twice that.'],
      ['interrupts-polling-latency', 'ack', 'Which handler design supports a bounded handoff?', ['Acknowledge, capture status and notify with no wait', 'Parse and send a report before returning', 'Wait inside the ISR for the consumer'], 0, 'Short acknowledgement and notification limit IRQ occupation. Communications and waiting can block other urgent work.'],
    ]),
  buses: makeAssessment('buses-firmware-assessment', 'Define a sensor-to-gateway exchange',
    'Draw a 7-bit I²C sensor write to address 0x36 and a Classical CAN report at standard ID 0x140. Compare a competing diagnostic ID 0x240. Sketch the main-loop recovery for a NACK or a delayed gateway, and define payload units, sequencing, safe defaults and overflow.',
    ['Decode wire address byte 0x6C and ninth-bit ACK, and show STOP for the chosen write failure.',
      'Predict CAN arbitration when both start together and budget the blocking if diagnostics has already started.',
      'Give a bounded state step, retry deadline, drop accounting and stable control behaviour during disconnect.'],
    [
      ['buses-uart-spi-i2c', 'first-byte', 'Which first wire byte encodes address 0x36 and write direction?', ['0x37', '0x6C', '0x6D'], 1, 'Shift the 7-bit address left and append zero. 0x6D encodes a read; 0x37 changes the unshifted address.'],
      ['can-bus-sensors-actuators', 'blocking', 'If both start together, which frame remains on the wire?', ['0x240 diagnostics', 'Both frames collide destructively', '0x140 report'], 2, 'The lower standard identifier has a dominant zero at the first differing bit. The diagnostic node withdraws.'],
    ]),
  realtime: makeAssessment('real-time-execution-assessment', 'Defend a timing guarantee',
    'For periodic tasks (1,4), (2,6), (2,10) in milliseconds, calculate utilisation, test RM and EDF, and show all RM fixed points. Then give the lowest-priority task a shared mutex with a 1 ms protocol-derived blocking bound for the highest-priority task. Explain what to revise before claiming a new guarantee.',
    ['Explain the inconclusive RM utilisation check and show exact responses of 1, 3 and 6 ms without blocking.',
      'Prove the baseline EDF condition and state all modelling assumptions.',
      'Reanalyse the effects of shared locking and release jitter using the selected protocol, and identify evidence needed for all bounds.'],
    [
      ['scheduling-rm-edf', 'proof', 'Which baseline result is correct?', ['The RM utilisation bound proves schedulability', 'RM is disproved by U = 0.7833', 'RM RTA and the EDF utilisation test both pass'], 2, 'Only the RM shortcut is inconclusive. RTA gives 1, 3, 6 ms and U ≤ 1 proves the ideal EDF case.'],
      ['priority-inversion-jitter', 'bound', 'If A has no higher-priority interference and its protocol guarantees at most 1 ms blocking, what response bound follows using C = 1 ms and no other effects?', ['1 ms', '2 ms', '4 ms'], 1, 'Own execution plus blocking gives 2 ms. The period remains 4 ms, and ignoring the lock gives the optimistic 1 ms answer.'],
    ]),
  dependability: makeAssessment('dependability-energy-assessment', 'Recover with a limited battery',
    'Design a sleep and watchdog policy for a node with a 60 s cycle, a 100 mA radio at 0.10 s per cycle, and 15 µA background during the remaining time. Estimate charge over five synthetic years. Define fresh progress, a safe reset state and evidence for a brownout during an NVM commit.',
    ['Show approximately 0.182 mA and 7.96 Ah baseline battery-rail demand, before derating and reserve.',
      'Check wakeup timing and watchdog service at clock tolerances.',
      'Define reset and physical safe behaviour, boot-time data integrity and a repeatable brownout test.'],
    [
      ['power-low-power-modes', 'budget', 'What is the approximate baseline 5-year charge at 43,830 h?', ['0.18 Ah', '7.96 Ah', '43.83 Ah'], 1, 'Duty-weighted current is about 0.182 mA. Multiply by elapsed hours after converting mA to A.'],
      ['watchdogs-fault-safety', 'health', 'A sampler has not advanced this window. What should the healthy timer ISR do?', ['Refresh anyway', 'Extend the watchdog window automatically', 'Leave refresh to the health supervisor and retain the failed-progress indication'], 2, 'The healthy ISR does not prove sampling progress. Refreshing or extending the window would conceal this fault.'],
    ]),
  deployment: makeAssessment('evidence-deployment-assessment', 'Localise an intermittent deadline miss',
    'An MCU commits a sample at 83 µs after an external edge, and measured ISR entry is 41 µs with a 5 µs body. The gateway can restart at any time. Propose one SIL check, one HIL trace, an interface boundary and an evidence rule for a 70 µs maximum.',
    ['Locate the overshoot on the full interval and specify physical pins or instruments for the relevant endpoints.',
      'Distinguish software transition coverage, observed maxima and a justified timing bound.',
      'Specify local buffering, sequence/epoch and loss when the Linux gateway restarts.'],
    [
      ['hil-sil-debugging', 'overrun', 'How far did the observed commit exceed its deadline?', ['5 µs', '13 µs', '41 µs'], 1, '83 − 70 = 13 µs. The ISR duration is 5 µs and entry delay 41 µs, neither the deadline overshoot.'],
      ['embedded-linux', 'allocation', 'What should drive the acquisition trigger during Linux restart?', ['A Linux userspace timer on the unavailable gateway', 'An MCU timer under a local acquisition contract', 'Only the next archived acknowledgement'], 1, 'The MCU trigger has a local timing basis independent of gateway service. The other options tie collection to a machine that may be offline.'],
    ]),
};

export const capstone = makeAssessment(
  'autonomous-solar-hydrology-node', 'Autonomous solar hydrology node firmware',
  [
    'Design and prototype a **synthetic Cascade Basin river-stage node**. Submit a small host-runnable C11/C17 or C++20 program with a fake HAL, a timing argument and design evidence. No board is required for the host project.',
    '1. Use a hardware-trigger model for 12-bit ADC acquisition at one record per second. Use a two-half DMA buffer with an explicit ownership and sequence protocol. Include a simulated MMIO register with a documented access policy and calibrated stage conversion. Exercise overrun, disconnect and invalid data.',
    '2. Specify a Classical CAN standard-ID message with a maximum eight data bytes containing sequence, scaled stage, temperature and validity. Document byte order, calibration, rollover and stale-data rules, arbitration and retry policy. Preserve at least 10 minutes of local records when storage starts empty. Show recovery throughput including new arrivals.',
    '3. Analyse the CPU arithmetic baseline separately using tasks (2,5), (1,10), (8,25) in milliseconds and implicit deadlines. Show exact RM response-time iterations and the EDF condition. Then identify how your actual IRQ, DMA and transport paths might violate model assumptions and charge or bound them explicitly rather than substituting the baseline proof.',
    '4. Define safe reset outputs, independent progress checks, recovery and data preservation. For power, use 60 acquisitions per minute at 12 mA for 0.10 s each, and one radio burst per minute at 60 mA for 0.20 s. Assume non-overlapping states at the battery and 0.010 mA for the remaining 53.80 s. Budget five years of charge and size the minimum stored charge for a 30-day no-harvest interval. Add a documented reserve, usable-capacity adjustment, variable radio retries and wakeup feasibility.',
    '5. Submit host test results and a HIL plan with sequence-numbered inputs, injected NACK/backpressure/reset and timestamped external-trigger, ISR-entry and commit endpoints. Record assumptions and an acceptance threshold for each test.',
  ].join('\n\n'),
  [
    'Show reproducible source and host tests for a nominal sample, interrupted handoff, full buffer, stale data, wraparound and reset-safe startup.',
    'Trace memory ordering and ownership to the target or fake HAL; distinguish volatile device access from synchronization.',
    'Compute baseline RM responses 2, 3 and 18 ms and EDF utilisation 0.82; document the acquisition path’s separate timing obligations.',
    'Provide a physically meaningful CAN interface contract and storage recovery calculation with an overload rule.',
    'Show average current about 1.409 mA, five-year charge about 61.76 Ah, 30-day no-sun load about 1.01 Ah, and explicitly calculated allowances.',
    'Identify which claims are analytically bounded, exercised on the host, or awaiting target measurements.',
  ],
  [
    ['wcet-schedulability', 'fixed-point', 'What response time does RTA give the lowest-priority baseline task?', ['8 ms', '18 ms', '25 ms'], 1, 'The fixed point includes 8 ms own work, 8 ms from A and 2 ms from B. 8 ms alone omits interference, and 25 ms is the deadline.'],
    ['dma-zero-copy', 'ownership', 'A consumer sees an overrun while a DMA region could be in use. What should it do?', ['Mark the gap and avoid reading or publishing potentially overwritten storage', 'Use the same pointer after waiting for the next cycle', 'Declare the pointer volatile and assume it is stable'], 0, 'Ownership must be restored before use. Delay and volatile do not prevent reuse or identify corrupted data.'],
    ['watchdogs-fault-safety', 'reset', 'How should the node restore configuration after an interrupted flash write?', ['Assume the latest slot is valid', 'Ask the gateway to re-energise all outputs before self-check', 'Keep outputs safe and select a committed, validated calibration record'], 2, 'Validate the record before accepting it, and hold safe states through restart. A partial write may leave inconsistent bytes.'],
    ['power-low-power-modes', 'charge', 'How much baseline battery charge does the capstone’s one-record-per-second profile need over five synthetic years?', ['About 10.08 Ah', 'About 61.76 Ah', 'About 1.01 Ah'], 1, 'The minute uses 72 + 12 + 0.538 mA·s, giving 1.40897 mA. Multiply by 43,830 h and convert from mAh. The first choice uses one acquisition per minute. The last is the capstone’s 30-day consumption.'],
  ],
);
