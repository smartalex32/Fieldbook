## Read by question

- For embedded architecture, input/output and timing, start with Lee and Seshia chapters 7–12 and the UT Austin course material. The White and Liu books are additional reading. White’s publisher contents and Liu’s bibliographic record were used for orientation.
- For a particular board, read its electrical data sheet and reference manual with the Arm core documentation. The Arm core manual explains exception behaviour. ST RM0008 is the named STM32 example for timers and watchdogs. AN4839 addresses later cached STM32 families and has a different target scope.
- For bus timing, compare the lab with the I²C manual §§3.1 and 6, the Microchip timing diagrams for UART and SPI, and Bosch CAN 2.0 Parts A and B. Capturing voltage edge shape requires a physical setup.
- For scheduling, read Liu and Layland §§3–5 for the assumptions and bounds and Audsley and colleagues §§3–4 for fixed-priority response analysis. The lab keeps its scheduling policies independent of FreeRTOS and Zephyr implementation details.
- For C access rules, see N1570 §§5.1.2.3–4, 6.7.3 and 7.17. Check the compiler, bus and exact device rules for MMIO and interrupt handoffs. The C++ example uses fixed-width unsigned arithmetic and constexpr.

## Model conventions

- Half-scale is code 2047 for the virtual ADC’s floor rule at 12 bits. A real converter’s ideal or measured transfer curve may place transition points differently.
- Lab ARR is a virtual period in ticks. STM32’s named up-counter example includes zero through ARR, so the hardware register value is one below the period count.
- Twelve cycles is the ideal Cortex-M3/M4 exception-entry figure under Arm’s stated conditions. The lab has a fixed entry from dispatch, ideal pulse recognition and no return cost. Real handlers add interference, masking and target-specific costs.
- In the I²C write fixture, an address NACK is the ninth bit and the controller follows it with STOP. The bus specification also permits a repeated START.
- Above the sufficient RM utilisation bound, apply response-time analysis if the model fits. Under independent implicit-deadline jobs on one preemptive CPU with zero overhead, EDF feasibility is equivalent to utilisation at or below 100%.

## Coverage map

| Reader’s question | Where the course applies the sources |
| --- | --- |
| How does software reach hardware? | Processors and memory uses the Arm core manual, GNU linker manual and ISO C access rules. |
| Where do voltage and time become numbers? | Signals and time connects the UT Austin material and STM32 timer manual to virtual pin, ADC and PWM models. |
| How is a sample retained while work overlaps? | Asynchronous acquisition uses the Arm interrupt model and ST DMA/cache documentation for latency and ownership. |
| How do bytes and events move? | Buses and firmware ties vendor timing tables and bus specifications to captured frames, bus arbitration and bounded state steps. |
| Which schedules satisfy deadlines? | Real-time execution uses the primary Liu–Layland and Audsley papers for theorems and checks tagged RTOS interfaces separately. |
| How does the system continue through a fault? | Dependability and energy uses named watchdog and low-power documentation alongside synthetic field assumptions. |
| What can the evidence establish? | Evidence and deployment connects instrumentation and test boundaries with the Linux documentation on PREEMPT_RT. |
