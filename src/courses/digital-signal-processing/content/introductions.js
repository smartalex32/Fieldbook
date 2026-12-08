import { references } from './teaching.js';

export const signal = {
  id: 'what-is-a-digital-signal',
  title: 'What is a digital signal?',
  summary: 'See what survives when a changing physical quantity becomes a list of numbers.',
  outcome: 'Explain what a sample records and what makes a collection of readings a signal.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  concepts: [
    { title: 'A number with a time attached', text: 'A temperature is a measurement. The changing temperature over an afternoon is a signal. A graph of that signal has time along the horizontal axis and temperature up the vertical axis. The temperature exists between observations, including at times when nobody observes it.' },
    { title: 'What the list contains', text: 'A recorder can take readings at regular instants. Each reading is a sample. In a stored digital signal, each sample has one of the values the recorder can represent. The sample clock determines when a reading is taken. The scale determines what its value means. The same list of numbers could describe a slow afternoon of cooling or a rapid fluctuation, depending on how far apart the readings were taken.' },
    { title: 'Processing changes the description', text: 'Digital signal processing uses rules to turn one list of samples into another description. One rule might combine adjacent samples to emphasise a slow change. Another might report how strongly a particular rhythm appears throughout the record. Both start from the measured samples. What happened between them has to be inferred from additional assumptions.' },
  ],
  sources: [references.sampling, references.quantisation],
};

export const repeatedTrace = {
  id: 'what-the-clock-can-miss',
  title: 'What the sample clock can miss',
  summary: 'Compare the rhythm of a signal with the rhythm of the clock that observes it.',
  outcome: 'Explain how two different continuous rhythms can leave the same readings.',
  intro: true, minutes: 4, questions: [], examples: [],
  figureAfter: 'What a snapshot leaves out',
  prerequisites: ['sampled-signals'],
  concepts: [
    { title: 'One complete repeat', text: 'A tone is a smooth repeating variation, like the height of a dot on the rim of a steadily turning wheel. As the dot completes a turn, its height passes through a peak and a trough and returns to its starting height and direction. The size of the swing about the middle is its amplitude. One repeat takes one period. The number of repeats per second is its frequency in hertz. The starting position within a cycle is its phase.' },
    { title: 'What a snapshot leaves out', text: 'Picture equally spaced photographs of a marked wheel. One wheel might advance a little between pictures. A faster wheel could make a whole extra turn and still put the mark at exactly the same place in each photograph. Any list containing just those photographed heights would be identical. This ambiguity is called aliasing. Knowing a suitable frequency limit for the original signal can rule out the extra turns.' },
  ],
  sources: [references.sampling],
};

export const system = {
  id: 'what-a-discrete-system-does',
  title: 'What a discrete-time system does',
  summary: 'Follow readings through a rule that can remember earlier inputs.',
  outcome: 'Distinguish an input, an output and the memory used by a processing rule.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  prerequisites: ['sampled-signals'],
  concepts: [
    { title: 'One output for each tick', text: 'A system is a rule connecting an input signal to an output signal. Discrete time means the rule works at separate numbered instants. An identity rule passes each reading through as it arrives. A delay holds a reading and releases it on a later tick. Both preserve the values, but only the delay changes their positions in time.' },
    { title: 'Why memory changes the trace', text: 'A rule that averages the latest reading and the previous one needs memory for that earlier value. A single high reading in a string of zeros now affects two successive outputs. This spreading tells us something about the rule itself. The output produced by one unit-height input surrounded by zeros is called the impulse response.' },
    { title: 'When one short response describes the whole rule', text: 'If doubling an input doubles the response, and responses to added inputs also add, the rule is linear. If starting an input one tick later simply starts its response one tick later, the rule is time invariant. With these properties and zero initial stored input or output, a long record can be understood as a sum of shifted, scaled single-sample responses. Computing that sum is convolution.' },
  ],
  sources: [references.systems],
};

export const frequencyView = {
  id: 'what-a-frequency-view-shows',
  title: 'What a frequency view shows',
  summary: 'Hear two notes as separate rhythms even when a single trace records their sum.',
  outcome: 'Relate a time trace and a frequency description to the same signal.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  prerequisites: ['what-the-clock-can-miss', 'impulse-response-and-convolution'],
  concepts: [
    { title: 'A chord leaves one trace', text: 'A microphone hearing two steady notes has one output at each instant. The faster vibration can look like small ripples on a slower curve. A frequency description gives a different account of those same readings. It names the repeating components, the size of each and where it lies in its cycle relative to a time reference. These last two properties are magnitude and phase.' },
    { title: 'Comparing rhythms over time', text: 'A Fourier transform compares the signal with steadily rotating reference rhythms. When the reference rhythm matches a tone in the recording, the contributions point the same way and add up. At a different frequency they can line up for a while and then cancel as their timing drifts apart. Two coordinates let us measure the match even when the tone starts at an unknown point in its cycle. Complex numbers give those coordinates a compact notation.' },
    { title: 'A spectrum and a response answer different questions', text: 'A signal spectrum describes the frequency content of a signal. A system’s frequency response describes what the system does to an input tone at each frequency. Its magnitude gives the factor by which the tone’s amplitude changes. Its phase gives the shift within the cycle. For a stable linear, time-invariant system, the transform of its impulse response gives this frequency response.' },
  ],
  sources: [references.dtft, references.systems],
};

export const memories = {
  id: 'how-a-recursive-memory-fades',
  title: 'How a recursive memory fades',
  summary: 'Watch one impulse persist when a system carries part of its previous output forward.',
  outcome: 'Connect a memory that fades or grows to the question of whether a filter stays stable.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  prerequisites: ['discrete-time-fourier-transform'],
  concepts: [
    { title: 'A repeated multiplication leaves a tail', text: 'A recursive rule uses earlier outputs to help form the next output. Suppose a lone impulse leaves a value in memory and each later tick carries half the previous value forward. Every tick still contains some memory of the impulse, but each contribution is smaller than the one before. If the memory were doubled at each tick, even that one impulse would produce a growing output.' },
    { title: 'Rotating and changing length', text: 'The Fourier calculation uses a reference point that rotates on a circle of radius one. The z-transform generalises that comparison. In addition to rotation, its weight can grow or shrink from one sample to the next. Whether the resulting sum settles to a finite value depends on the weight and on the tail of the signal. The region of convergence is the set of complex weights for which adding the sizes of all the weighted samples gives a finite total. A short formula for the sum can be shared by different signals, so keep track of the region along with it.' },
  ],
  sources: [references.z, references.iir],
};

export const record = {
  id: 'a-spectrum-from-a-short-record',
  title: 'A spectrum from a short record',
  summary: 'See what a finite listening time allows a frequency display to show.',
  outcome: 'Distinguish the spacing of a display’s frequency marks from its ability to separate nearby tones.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  prerequisites: ['discrete-time-fourier-transform'],
  concepts: [
    { title: 'A recording has edges', text: 'A continuous tone might begin long before a microphone starts recording and continue after it stops. A digital record contains a finite piece. A discrete Fourier transform, or DFT, describes that piece with a chosen set of equally spaced reference rhythms. Each position in the resulting frequency list is called a bin. The value in a bin describes how strongly the record aligns with that particular rhythm and with what phase.' },
    { title: 'Why neighbouring bins can light up', text: 'Compare a recording with exactly ten cycles of a steady tone to one with ten and a half cycles. With equal weights and no extra samples, ten cycles fits a frequency bin exactly. Ten and a half cycles lies between bins, so its contribution spreads across the grid. Changing the weight of the samples near the ends changes this spreading. The weighting shape is called a window.' },
    { title: 'More display marks or a longer observation', text: 'Appending zero-valued samples before the transform makes a denser frequency grid. The extra marks describe the same observations. Recording more of the actual waveform gives nearby tones more time to drift apart in phase, which can make them easier to distinguish. Record duration and window shape both matter when interpreting a pair of peaks.' },
  ],
  sources: [references.dft, references.spectra],
};

export const filters = {
  id: 'what-a-digital-filter-keeps',
  title: 'What a digital filter keeps',
  summary: 'Follow the effect of one reading through a filter and onto a new sample clock.',
  outcome: 'Distinguish filtering a sequence from changing the times at which it is represented.',
  intro: true, minutes: 5, questions: [], examples: [], illustration: false,
  prerequisites: ['impulse-response-and-convolution', 'windows-and-spectral-measurement'],
  concepts: [
    { title: 'Memory can separate rhythms', text: 'For a slow variation, neighbouring readings are much alike. Averaging them leaves much of that variation in place. For a fast alternation, neighbours can have opposite signs and cancel. Averaging +1 and −1 gives zero. A rule with this behaviour is a low-pass filter. Its frequency response describes how gradually it changes from passing slow variations to suppressing fast ones.' },
    { title: 'How long one sample matters', text: 'In a weighted average using a fixed number of recent inputs, a single reading eventually moves beyond the oldest remembered input. Its contribution then ends. This is a finite impulse response, or FIR. Feeding a fraction of each output back into the next calculation can make an impulse’s influence persist indefinitely. This is an infinite impulse response, or IIR, even when that influence soon becomes very small.' },
    { title: 'A slower clock sees less', text: 'Dropping some readings changes the output sample rate. A faster variation that was distinct on the original clock can masquerade as a slower one on the new clock. Filtering the original sequence can suppress those variations before readings are discarded. Increasing the sample rate instead requires values at additional instants, which must be estimated from the original samples under assumptions about their frequency content.' },
  ],
  sources: [references.fir, references.iir, references.rate],
};
