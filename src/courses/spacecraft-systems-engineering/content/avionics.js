import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'avionics-introduction', title: 'What does the onboard computer have to keep doing?',
  summary: 'Follow commands into the spacecraft and measurements back to the ground.',
  preparation: 'Recall the earlier daily data budget. This unit follows the hardware and software that make a useful bit available to the radio.',
  figureAfter: 'Keep working without a ground contact',
  figureId: 'stored-pass',
  conceptFigures: { 'Protect the critical work': 'critical-path' },
  concepts: [
    ['Keep working without a ground contact', 'Larkspur Concept may fly over a lake hours before it can transmit the image. Its onboard computers and electronics, called **avionics**, run the observation, collect status readings, timestamp the result and store it for later. A computer on the ground may be unable to intervene until the next contact.'],
    ['Protect the critical work', 'A **data bus** carries digital information between devices. A command tells the spacecraft what to do. Urgent commands need to get through even while the recorder is busy. The spacecraft uses these links for commands, measurements and health reports. Several devices can need attention at once. The flight computer must keep some work going even if another device stalls or the main program restarts.'],
  ],
  sources: [s.soaAvionics('Introduction and onboard computing')],
});

const computers = lesson({
  id: 'flight-computers-and-buses', title: 'Flight computers, memory and data buses',
  summary: 'Connect time-critical sensors and high-rate payload data without letting one starve the other.',
  outcome: 'Assign devices to suitable data paths and account for memory type, errors and timing.',
  prerequisites: [opening.id],
  relevance: 'Optional refresher [UART, SPI and I²C](#course/emb/emb-buses-uart-spi-i2c).',
  intuition: 'Can one narrow cable serve both the camera and the controls?',
  figureAfter: 'Give different traffic a suitable path',
  conceptFigures: { 'Place work and storage on purpose': 'memory-map' },
  concepts: [
    ['Place work and storage on purpose', 'Larkspur Concept’s flight processor handles commands and deadlines. Working memory holds current tasks and calculations. The recorder keeps images until transmission. Non-volatile storage retains programs and image files without power. **Error-correcting code memory** stores extra bits that let the system detect certain errors and repair some without losing the record. The code defines which patterns can be corrected.'],
    ['Give different traffic a suitable path', 'A **serial link** sends bits in sequence. A universal asynchronous receiver/transmitter (UART) sends bytes over a simple link without a shared clock line. Serial Peripheral Interface (SPI) clocks data to nearby chips. Inter-Integrated Circuit (I²C) addresses several devices over a clock and data pair. Controller Area Network (CAN) lets messages compete based on priority. **SpaceWire** is a spacecraft networking standard suitable for higher-rate interconnects. Capacity, distance, error containment and determinism all matter.'],
    ['Use a shared measurement time', 'A clock distribution or time-correlation scheme lets the team associate imagery with attitude and position. Timestamp as close to the measurement as practical and keep the clock reference and validity status. Buffering can make receipt time differ substantially from measurement time.'],
  ],
  examples: [['Separate image and housekeeping traffic', 'At 20 Mbit/s, 6 min of imaging generates 7,200 Mbit or 900 MB using decimal units. A bus offering 1 Mbit/s cannot carry this stream directly. A faster payload path to storage preserves capacity on a separate lower-rate path for control messages.']],
  practice: [['A file arrives 2 s after a frame was exposed. What problem arises if receipt time is used for geolocation?', 'The estimator pairs the frame with an attitude and spacecraft position from 2 s later. The resulting location error depends on the spacecraft’s motion. Store the exposure time with its clock reference.']],
  check: ['Which design isolates pointing updates from a saturated image bus?', ['Send both at the same priority over the image path', 'Reserve a separate or explicitly protected control path', 'Increase file capacity without changing the buses'], 1, 'A protected control path preserves capacity and deadlines when payload traffic peaks.'],
  sources: [s.soaAvionics('Onboard computing, memory and interfaces'), s.mit('Computer systems')],
});

const software = lesson({
  id: 'onboard-software-and-safe-mode', title: 'Onboard software, scheduling and safe mode',
  summary: 'Keep the spacecraft responsive through scheduled work and recovery from stalled software.',
  outcome: 'Explain how time-tagged commands, deadlines and a watchdog support autonomous operation.',
  prerequisites: [computers.id, 'functional-architecture-and-modes'],
  relevance: 'Optional refresher [Watchdogs and fault safety](#course/emb/emb-watchdogs-fault-safety).',
  intuition: 'A phone restarts after an alarm was due. Should it still ring?',
  figureAfter: 'Execute earlier instructions at the right time',
  figureId: 'command-window',
  conceptFigures: { 'Start recovery with a known state': 'reboot-state' },
  concepts: [
    ['Keep the essential loop running', '**Flight software** operates the spacecraft’s devices and mission functions. Device drivers talk to hardware. An operating system or executive schedules work. Applications carry out observations, communication and health monitoring. A long storage write should not prevent the power and pointing tasks from meeting their deadlines.'],
    ['Execute earlier instructions at the right time', 'A **time-tagged command** is uploaded before it is needed and includes its execution time. Before running it, check rules such as mode, available storage and time validity. If the required conditions are missing, record the reason and follow the planned skip or retry behaviour.'],
    ['Start recovery with a known state', 'A **watchdog** checks that essential software keeps responding. If those signs stop, it can reset a task or computer. After reset, establish a safe configuration before resuming activities. Repeated resets call for an escalated recovery action and a record of the last cause.'],
  ],
  examples: [['Prevent replay of an expired observation', 'A command requests imaging at 12:00 with a window ending at 12:01. Larkspur Concept restarts and recovers a valid clock at 12:03. It checks the original window, writes an expired-command event and waits for the next eligible observation.']],
  practice: [['A watchdog still gets a heartbeat from a logging task while the pointing update has stopped. What must change?', 'Connect the recovery signal to progress in essential tasks. A live logger alone gives no evidence that pointing updates are running.']],
  check: ['What should precede resuming the normal mission schedule after a reset?', ['Replay the last schedule from its first command', 'Restart in the highest science-priority mode', 'Check configuration and scheduled actions'], 2, 'Recovery establishes a known state and prevents commands from running outside their prerequisites.'],
  sources: [s.soaAvionics('Flight software and onboard computing'), s.seh('Product transition and technical risk management')],
});

const telemetry = lesson({
  id: 'telemetry-telecommand-and-storage', title: 'Telemetry, telecommand and onboard storage',
  summary: 'Identify a science or health record by its packet fields and preserve it through interruptions.',
  outcome: 'Explain the role of packet identity, sequence, timing and backlog handling.',
  prerequisites: [software.id, 'data-volume-and-downlink'],
  intuition: 'An album skips from picture 42 to 44. Was the missing scene blank?',
  figureAfter: 'Identify a packet before decoding it',
  conceptFigures: { 'Manage undelivered data explicitly': 'missing-record' },
  concepts: [
    ['Know which way messages travel', '**Telemetry** is data returned from the spacecraft. **Housekeeping data** reports engineering health, such as battery voltage. Camera observations are science data. **Telecommand** is an instruction sent to the spacecraft. A contact may carry traffic in both directions.'],
    ['Identify a packet before decoding it', 'The Consultative Committee for Space Data Systems (CCSDS) **Space Packet** starts with a six-byte primary header. It identifies packet version and type, flags for a secondary header, an application process identifier, sequencing information and packet data length. A mission can put time and other metadata in a defined secondary header. The identifier points to the field layout and calibration needed to decode the data.'],
    ['Manage undelivered data explicitly', 'Onboard storage receives records when contact is unavailable. Define queue priorities, safe overwrite rules and an acknowledgement or playback strategy. Use sequence numbers to notice missing records and mark a gap while it is investigated. Preserve time tags and calibration information so recovery yields a useful scientific record.'],
  ],
  examples: [['Find a gap', 'Playback yields records 41, 42 and 44 for the same packet stream with no rollover. Record 43 is missing from this view. A replay may recover it. In the meantime, the missing measurement stays explicitly unknown.']],
  practice: [['A decoder has a packet whose primary header identifies the payload stream. What else is needed to convert its detector counts to a temperature?', 'Use the mission packet-field definition, calibration and timing information. The header identifies the stream but cannot establish sensor units or calibration by itself.']],
  check: ['How should a missing battery reading appear in an engineering archive?', ['As a marked gap awaiting recovery', 'As a measured 0 V', 'As a repeat of the previous value with a measured flag'], 0, 'A missing record contains no measurement. An explicit gap preserves the evidence.'],
  sources: [s.ccsds, s.soaAvionics('Data handling and storage')],
});

const comms = lesson({
  id: 'communications-subsystem', title: 'The communication subsystem and its link',
  summary: 'Estimate free-space loss and explain how contact geometry and bit rate affect link margin.',
  outcome: 'Calculate a first-pass link margin and distinguish link quality from available contact time.',
  prerequisites: [telemetry.id],
  relevance: 'Optional refresher [Thermal noise and budget](#course/communications-engineering/thermal-noise-and-budget).',
  intuition: 'Why does a distant radio need a slower download?',
  figureAfter: 'Account for spreading',
  figureId: 'radio-spread',
  conceptFigures: { 'Include receiver noise': 'link-ledger', 'Compare bit energy with the required value': 'link-waterfall' },
  lab: 'bit-rate',
  labPrompt: 'Double the bit rate from 50 to 100 Mbit/s, then try 200. At which setting does the margin go negative?',
  labModelNote: 'A negative margin means the energy per bit falls below the receiver requirement.',
  concepts: [
    ['Connect the radio to the budget', 'Larkspur Concept uses a low-rate command and health link and a higher-rate science link. A decibel (dB) expresses a ratio. Doubling power adds about 3 dB because ten times the base-ten logarithm of two is about three. The **equivalent isotropically radiated power** (EIRP) is transmitter power plus antenna gain in the selected direction minus transmit losses, expressed in decibels relative to one watt (dBW). Antenna pointing, receiver noise and the path to the station determine how much of that signal is useful.'],
    ['Account for spreading', math`**Free-space path loss** is the reduction in received power because waves spread. It is $L=20\log_{10}(4\pi d/\lambda)$, where $L$ is in dB and slant distance $d$ and wavelength $\lambda$ are both in m. Slant range is the straight-line distance from the station to the satellite and comes from ground geometry. Rain, pointing and antenna mismatch add separate losses.`],
    ['Include receiver noise', math`A receiver with system noise temperature $T$ in kelvin has thermal noise power per hertz $N_0=k_B T$. The Boltzmann constant $k_B=1.380649\times 10^{-23}$ J/K converts noise temperature into this noise density. The receive antenna gain $G$ divided by $T$ is the receive figure of merit, $G/T$. For the link ledger, express $G/T$ in decibels relative to inverse kelvins and combine the listed decibel terms:

$$C/N_0=\mathrm{EIRP}-L-L_{\rm other}+G/T+228.60.$$

Here $C/N_0$ is received carrier power relative to noise density, in decibel-hertz. $L_{\rm other}$ covers losses beyond free-space spreading. The thermal constant contributes 228.60 by taking $-10\log_{10}$ of the numerical value of $k_B$ in J/K.`],
    ['Compare bit energy with the required value', math`Divide carrier power by the bit rate $R_b$ to get energy per bit. In the decibel ledger, $E_b/N_0=C/N_0-10\log_{10}(R_b)$ with the numerical rate in bits per second. Doubling the rate costs about 3 dB at unchanged received signal and noise density. **Link margin** is available $E_b/N_0$ minus the value required for the modulation, coding and target error rate. A high-rate link near the horizon may lose margin even while geometric contact remains available.`],
  ],
  examples: [['A science link example', 'At 8.2 GHz the wavelength is about 0.03656 m. At 2,000 km, 20 log10(4π × 2,000,000 m / 0.03656 m) ≈ 176.74 dB. Using an assumed EIRP of 20 dBW, other losses 2 dB and receiver gain-to-noise-temperature ratio 16 dB/K, the carrier-to-noise density is 20 − 176.74 − 2 + 16 + 228.6 ≈ 85.86 dB-Hz. Subtract 80 dB for 100 Mbit/s to get 5.86 dB Eb/N0. A 4 dB requirement leaves 1.86 dB.']],
  practice: [['The link has 1.86 dB of margin at 100 Mbit/s. Estimate its margin at 200 Mbit/s with all other parameters fixed.', 'Doubling costs 10 log10(2) ≈ 3.01 dB. The new margin is about −1.15 dB, below the assumed requirement.']],
  check: ['The station can see the spacecraft but Eb/N0 is too low at the planned rate. What can help without changing signal power?', ['Lower the bit rate', 'Add more bits per second', 'Count geometric contact as successful delivery'], 0, 'A lower rate gives each bit more received energy at the same signal power.'],
  sources: [s.soaCommunications, s.linkEquation, s.boltzmann],
});

export const avionics = [opening, computers, software, telemetry, comms];
