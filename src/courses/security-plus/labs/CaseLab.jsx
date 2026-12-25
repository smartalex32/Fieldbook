import React, { useId, useState } from 'react';
import { cases } from '../content/cases.js';
import {
  ChainModel, ClockModel, ContainModel, JoinModel, LayersModel, RequestModel, StudyPlanModel, WindowModel,
} from './BasicModels.jsx';
import {
  AccessModel, ActorModel, AssistantModel, BackupModel, PatchQueueModel, RaceModel, ResponsibilityModel, RoutesModel, SignInModel, ViewsModel,
} from './DefenceModels.jsx';
import {
  AvailabilityModel, FirewallModel, HoldModel, LossModel, ReportModel, RetirementModel, RetryModel, RightsModel, SampleModel, StandardModel, ThresholdModel, UpdateModel,
} from './OperationModels.jsx';
import './study.css';

const models = {
  'exam-orientation': StudyPlanModel,
  'network-and-system-primer': RequestModel,
  'objective-1-1': LayersModel,
  'objective-1-2': WindowModel,
  'objective-1-3': ChainModel,
  'objective-2-1': PatchQueueModel,
  'objective-2-2': ActorModel,
  'objective-2-3': RoutesModel,
  'objective-2-4': RaceModel,
  'objective-2-5': SignInModel,
  'objective-2-6': AssistantModel,
  'objective-3-1': ResponsibilityModel,
  'objective-3-2': AccessModel,
  'objective-3-3': ViewsModel,
  'objective-3-4': BackupModel,
  'objective-4-1': FirewallModel,
  'objective-4-2': RetirementModel,
  'objective-4-3': UpdateModel,
  'objective-4-4': ThresholdModel,
  'objective-4-5': RightsModel,
  'objective-4-6': RetryModel,
  'objective-4-7': ContainModel,
  'objective-4-8': ClockModel,
  'objective-5-1': StandardModel,
  'objective-5-2': LossModel,
  'objective-5-3': AvailabilityModel,
  'objective-5-4': HoldModel,
  'objective-5-5': SampleModel,
  'objective-5-6': ReportModel,
  'defensive-casework': JoinModel,
};

function CaseQuestions({ caseId }) {
  const { context, observations, decisions } = cases[caseId];
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const inputGroup = useId();
  const ready = decisions.every((_, index) => Object.hasOwn(answers, index));
  const correct = decisions.filter((decision, index) => answers[index] === decision.correct).length;

  return (
    <div className="security-study">
      <h3>Now decide a case</h3>
      <p>{context}</p>
      <dl className="security-evidence" aria-label="Scenario evidence">
        {observations.map(([signal, observation]) => (
          <div key={signal}><dt>{signal}</dt><dd>{observation}</dd></div>
        ))}
      </dl>
      {decisions.map(({ prompt, choices, correct, explanation }, index) => (
        <fieldset className="security-options" key={prompt} disabled={checked}>
          <legend>{prompt}</legend>
          {choices.map((choice, option) => (
            <label key={choice}>
              <input type="radio" name={inputGroup + '-' + index} checked={answers[index] === option}
                onChange={() => setAnswers(previous => ({ ...previous, [index]: option }))} />
              <span>{choice}</span>
            </label>
          ))}
          {checked && (
            <p className="security-feedback">
              <strong>{answers[index] === correct ? 'Correct. ' : 'Best decision: ' + choices[correct] + '. '}</strong>
              {explanation}
            </p>
          )}
        </fieldset>
      ))}
      <div className="security-actions">
        {checked ? (
          <>
            <p role="status">{correct} of {decisions.length} decisions correct.</p>
            <button className="button" type="button" onClick={() => setChecked(false)}>Revise decisions</button>
          </>
        ) : (
          <button className="button button-primary" type="button" disabled={!ready} onClick={() => setChecked(true)}>
            Check decisions
          </button>
        )}
      </div>
    </div>
  );
}

/** A small model of the lesson's main idea, followed by the written case. */
export default function CaseLab({ caseId }) {
  const Model = models[caseId];
  return (
    <div className="security-case">
      <Model />
      <CaseQuestions caseId={caseId} />
    </div>
  );
}
