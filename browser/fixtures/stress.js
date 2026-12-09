import measurements from './measurements/course.js';

const longTerm = 'Konfigurationsänderungsfreigabeprotokoll';
const calibrationCheck = {
  id: 'reference-check',
  title: 'Check an international calibration record',
  questions: [{
    id: 'traceability',
    prompt: 'Which evidence connects the 台灣現場儀器 reading to the approved calibration?',
    choices: [
      longTerm,
      'The current reading from the nearest weather station in Đà Nẵng',
      'The reading \\(x_1\\) by itself',
    ],
    correct: 0,
    explanation: 'The approval record connects the instrument and version to the calibration evidence.',
    lessonId: 'reference-stress',
  }],
};

const first = {
  id: 'reference-stress',
  title: 'Calibrating a shared instrument with Konfigurationsänderungsfreigabeprotokoll and 台灣現場儀器',
  summary: 'Compare a long, unbroken measurement identifier with an equation, a multilingual title, and a reference URL that must stay readable.',
  equationNotation: {
    x: longTerm + ' accompanies this instrument reading in the 台灣現場儀器 calibration record.',
    x_1: 'First instrument reading in the calibration record.',
    σ: 'Standard deviation of the corresponding reading, in its measurement units.',
  },
  concepts: [
    {
      title: 'Recognizing ' + longTerm,
      text: 'Look up ' + longTerm + ' and then read \\[\\frac{(x_1+x_2+x_3+x_4+x_5+x_6+x_7+x_8+x_9+x_{10})^2}{\\sigma_1^2+\\sigma_2^2+\\sigma_3^2+\\sigma_4^2+\\sigma_5^2+\\sigma_6^2+\\sigma_7^2+\\sigma_8^2}\\] inside the lesson.',
    },
  ],
  questions: [{
    prompt: 'Can a reader find an instrument reference if the automatically generated display label starts with a long repository address?',
    answer: 'Wrap the label at a narrow viewport and let the detailed equation scroll independently of the page.',
  }],
  sources: [{
    label: 'https://example.test/instruments/field-telemetry/internationalcalibrationreferenceprofilesproductionfirmwaremeasurementhistory',
    url: 'https://example.test/instruments/field-telemetry/',
  }],
};

const appendix = Array.from({ length: 1000 }, (_, index) => ({
  id: 'reference-' + (index + 1),
  title: 'Field telemetry calibration reference ' + (index + 1),
  summary: 'Compare one dated field calibration record with its reference standard.',
  concepts: [{ title: 'Traceability', text: 'Keep the instrument, time, settings, and the reference result.' }],
  questions: [],
}));

export function makeStressCourse(withAssessment = false) {
  const openingLesson = withAssessment ? {
    ...first,
    questions: [{ ...first.questions[0], prompt: longTerm + ' — ' + first.questions[0].prompt }],
    knowledgeCheck: calibrationCheck,
  } : first;
  return {
    id: 'calibration-references',
    title: 'International Instrumentation, Calibration, and Konfigurationsänderungsfreigabeprotokoll',
    summary: 'Reference examples for reporting experimental and environmental measurements.',
    overview: {
      discipline: 'signal-processing-sensing',
      difficulty: 'Applied',
      minutes: 15,
      audience: 'Learners comparing calibration records.',
      objectives: ['Identify the record that explains how an instrument was calibrated.'],
      prerequisites: [
        { label: '台灣現場儀器 ' + longTerm.repeat(3), comingSoon: true, note: 'Review ' + longTerm.repeat(3) + '.' },
        { label: 'Lab records and instrument readings' },
      ],
    },
    Illustration: measurements.Illustration,
    glossary: [[[longTerm], 'A documented record that identifies who approved a configuration change, which version it applies to, and the effective date. Record both the reference measurement and its settings. Describe the calibration range, uncertainty, environment, acceptance criteria, and the steps members of a distributed field team should take if any criteria are not met.']],
    curriculum: [{
      id: 'international-laboratory-reference-data',
      title: 'International Science and Telemetry – Konfigurationsänderungsfreigabeprotokoll',
      description: 'Instrument history, reference procedures, and archived measurements',
      units: [{
        id: 'field-reference-catalog',
        title: 'Field instruments and Konfigurationsänderungsfreigabeprotokoll for 台灣現場儀器',
        lessons: [openingLesson, ...appendix],
      }],
    }],
  };
}
