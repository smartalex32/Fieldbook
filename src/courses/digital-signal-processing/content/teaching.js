const dsp = 'https://ocw.mit.edu/courses/res-6-008-digital-signal-processing-spring-2011/';
const advanced = 'https://ocw.mit.edu/courses/6-341-discrete-time-signal-processing-fall-2005/';

export const references = {
  systems: { label: 'Oppenheim, MIT RES.6-008 · Lectures 2–3, Discrete-time signals and systems', url: dsp + 'pages/study-materials/' },
  sampling: { label: 'Oppenheim, MIT 6.341 · Lecture 4, Discrete-time processing of continuous-time signals', url: advanced + 'resources/lec04/' },
  quantisation: { label: 'Oppenheim, MIT 6.341 · Lecture 6, Quantization and oversampled noise shaping', url: advanced + 'resources/lec06/' },
  correlation: { label: 'SciPy developers · scipy.signal.correlate, Notes on full linear correlation', url: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.correlate.html' },
  dtft: { label: 'Oppenheim, MIT RES.6-007 · Lecture 11, Discrete-time Fourier transform', url: 'https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-11-discrete-time-fourier-transform/' },
  z: { label: 'Oppenheim, MIT RES.6-008 · Lectures 5–7, z-transform, inverse and properties', url: dsp + 'pages/study-materials/' },
  dft: { label: 'Oppenheim, MIT 6.341 · Lectures 15–16 and 19, DFT, linear filtering and FFT', url: advanced + 'pages/lecture-notes/' },
  spectra: { label: 'Oppenheim, MIT 6.341 · Lectures 17 and 21, DFT spectral analysis and short-time Fourier analysis', url: advanced + 'pages/lecture-notes/' },
  fir: { label: 'Oppenheim, MIT 6.341 · Lectures 2, 7 and 9, phase and FIR structures and design', url: advanced + 'pages/lecture-notes/' },
  iir: { label: 'Oppenheim, MIT RES.6-008 · Lectures 12–16, recursive structures, quantisation and IIR design', url: dsp + 'pages/study-materials/' },
  rate: { label: 'Oppenheim, MIT 6.341 · Lecture 5 and lectures 10–11, sample-rate conversion and polyphase structures', url: advanced + 'pages/lecture-notes/' },
};

export function check(lessonId, title, question) {
  return { id: lessonId + '-check', title, questions: [{ ...question, id: 'decision', lessonId }] };
}
