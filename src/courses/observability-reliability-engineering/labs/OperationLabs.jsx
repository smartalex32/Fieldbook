import React from 'react';
import { Shared, Recovery, atNoon } from '../figures/operations.jsx';
import { Gap, Outcomes } from '../figures/diagnosis.jsx';
import { capacity, clocks, callGap } from './models.js';
import { replay } from '../capstone/station-model.mjs';
import { Study, slider, select } from './Study.jsx';

export function CapacityLab() {
  return (
    <Study
      controls={[
        slider('Live copies', 2, 1, 4),
        slider('Database capacity', 240, 100, 320, 'requests/s', 10),
        slider('Demand', 150, 100, 250, 'requests/s', 10),
      ]}
      model={capacity}
      Drawing={Shared}
      height={242}
      reading={({ live, database, available, demand, spare }) =>
        `The smaller of ${80 * live} and ${database} gives ${available} requests/s. After ${demand} requested, ${Math.abs(spare)} per second ${spare < 0 ? 'short' : 'spare'}.`
      }
      limit="Each copy handles 80 correct, timely requests per second. All share one database. The vertical mark shows demand. Traffic switches instantly and spreads evenly."
    />
  );
}
export function RecoveryLab() {
  return (
    <Study
      controls={[
        slider('Recovered through', 0, 0, 8, 'min past noon'),
        slider('Verified return', 20, 8, 30, 'min past noon'),
      ]}
      model={clocks}
      Drawing={Recovery}
      height={233}
      reading={({ point, verified, age, duration, ageFits, timeFits }) =>
        `Data through ${atNoon(point)} is ${age} min old at failure (${ageFits ? 'within target' : 'too old'}). Service verified at ${atNoon(verified)} after ${duration} min (${timeFits ? 'within target' : 'too late'}).`
      }
      limit="Dashed outlines mark the five minutes before and fifteen after 12:08. Assume the recovered writes were verified. The time slider includes any replay work."
    />
  );
}
export function GapLab() {
  return (
    <Study
      controls={[
        slider('Client call', 260, 60, 300, 'ms', 20),
        slider('Handler', 40, 20, ([client]) => client, 'ms', 20),
      ]}
      model={callGap}
      constrain={([a, b]) => [a, Math.min(a, b)]}
      Drawing={Gap}
      height={170}
      reading={({ client, handler, gap }) =>
        `${client} − ${handler} = ${gap} ms outside the handler. ${gap ? 'Check queues and transport separately.' : 'The handler fills the entire call.'}`
      }
      limit="The short inner bar is the handler. It cannot outlast the call. The clocks agree here. Centring the bar does not tell us how the remaining wait was divided."
    />
  );
}
export function JourneyLab() {
  return (
    <Study
      controls={[
        select('Fault', 'Overlay', 'None', 'Overlay', 'Reading'),
        select('Overlay fallback', 'Off', 'Off', 'On'),
      ]}
      model={(fault, fallback) => ({
        ...replay(
          { None: 'baseline', Overlay: 'dependency', Reading: 'database' }[fault],
          fault === 'Overlay' && fallback === 'On',
        ),
        fallback,
        fault,
      })}
      Drawing={Outcomes}
      height={171}
      reading={({ good, degraded, errors, fallback, fault }) =>
        `${good} of 100 readings pass. ${errors} failed replies, ${100 - good - errors} late readings and ${degraded} marked omissions. Overlay fallback is ${fallback.toLowerCase()}${fault === 'Overlay' ? '.' : ', unused in this run.'}`
      }
      limit="Faults hit every fifth start from zero. Fallback only changes overlay failures. The required reading must be correct, fresh and within 250 ms. This fixed replay sends no real traffic and has no cascading delays."
    />
  );
}
