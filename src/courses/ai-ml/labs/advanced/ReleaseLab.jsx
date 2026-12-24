import React, { useMemo, useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, Segmented, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../../components/lab/SystemFigure.jsx';
import { Cells, Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { missLimit, release, runRelease, stages } from './operations-models.js';

const stageNames = ['Shadow', '1%', '5%', '25%', '100%'];
const wrongUnits = 0.41;
const sameUnits = 0.02;

export default function ReleaseLab() {
  const [newMissRate, setNewMissRate] = useState(0.25);
  const [daysPerStage, setDaysPerStage] = useState(1);
  const [inputDrift, setInputDrift] = useState(sameUnits);
  const days = useMemo(() => runRelease({ newMissRate, daysPerStage, inputDrift }), [newMissRate, daysPerStage, inputDrift]);
  const play = usePlayhead({ duration: stages.length * daysPerStage - 1, rate: 1.2, step: 1, initial: 2 });
  const index = Math.min(Math.floor(play.time), days.length - 1);
  const today = days[index];
  const stopped = today.reason;
  const finished = !stopped && index === stages.length * daysPerStage - 1;
  const extra = today.misses - release.oldMissRate * today.failures;
  const atOnce = (newMissRate - release.oldMissRate) * release.failuresPerDay;
  const reach = Math.max(8, Math.ceil(today.failures * 1.15));
  const failuresAt = Array.from({ length: 41 }, (_, step) => Math.round(step * reach / 40));
  const highest = Math.max(6, missLimit(reach), today.misses) * 1.08;

  return <MlLab quiet={play.playing}
    message={stopped === 'inputs' ? 'Rolled back in shadow mode. The live inputs do not match training, and no pump was affected.'
      : stopped ? `Rolled back at ${percent(today.share)}. The new model missed ${today.misses} of ${today.failures} failures, and the limit was ${today.limit}.`
        : finished ? 'The new model now decides for every pump. Keep watching, because later changes can still harm it.'
          : today.share === 0 ? 'In shadow mode the new model sees every case but decides nothing.'
            : `The new model decides for ${percent(today.share)} of the pumps and is still below its limit.`}
    metrics={[
      ['Failures handled by the new model', today.failures.toLocaleString('en-GB')],
      ['Failures it missed', String(today.misses)],
      ['More misses than the old model', today.failures ? fixed(extra, 1) : '0'],
      ['Extra misses on day 1 if released to all', fixed(atOnce, 0)],
    ]}
    caption={`An invented fleet with ${release.failuresPerDay} failures a day and one fixed run of luck, chosen as a typical one. The old model misses ${percent(release.oldMissRate)}. The limit is the number of misses that a model as good as the old one would reach less than 1% of the time at that check. Checking every day makes a false alarm somewhat more likely than that.`}>
    <StagePair>
      <PlotStage formula="who decides today?" status={stopped ? 'Rolled back' : stageNames[today.stage]} tone={stopped ? 'danger' : finished ? 'success' : 'primary'}>
        <Drawing height={280} maxWidth={440} label={`Day ${index + 1}, stage ${stageNames[today.stage]}. ${stopped ? 'The old model decides for all pumps again.' : `The new model decides for ${percent(today.share)} of the pumps.`}`}>
          {width => {
            const gap = width / stages.length;
            const cell = Math.min(15, (width - 24) / 20 - 2);
            const share = stopped ? 0 : Math.round(today.share * 100);
            const checks = [
              ['live inputs match', !(inputDrift >= release.driftLimit), `PSI ${fixed(inputDrift)}`],
              ['misses below limit', today.failures === 0 ? null : stopped !== 'misses', today.failures === 0 ? 'no data yet' : `${today.misses}, limit ${today.limit}`],
            ];
            return <>
              {stageNames.map((name, stage) => <g key={name}>
                {stage > 0 && <line x1={(stage - 0.5) * gap + 11} x2={(stage + 0.5) * gap - 11} y1="22" y2="22" stroke={stage <= today.stage ? tone.model : c.axis} strokeWidth="2" />}
                <circle cx={(stage + 0.5) * gap} cy="22" r="9" fill={stage === today.stage ? stopped ? tone.error : tone.model : c.plot} stroke={stage === today.stage && stopped ? tone.error : stage <= today.stage ? tone.model : c.axis} strokeWidth="2" />
                <Label x={(stage + 0.5) * gap} y={50} size={13} tone={stage === today.stage ? c.ink : c.muted}>{name}</Label>
              </g>)}
              <Cells x={(width - 20 * (cell + 2) + 2) / 2} y={68} count={100} columns={20} size={cell} gap={2}
                toneAt={square => square < share ? [tone.model] : today.share === 0 && !stopped ? [tone.model, false, '3 2'] : [tone.data, true]} />
              <Label x={width / 2} y={86 + 5 * (cell + 2)} size={13} tone={c.muted}>{today.share === 0 && !stopped ? 'the new model only watches' : 'each square is 1% of the pumps'}</Label>
              {checks.map(([name, passed, value], row) => <g key={name}>
                {passed === null ? <circle cx="20" cy={208 + row * 34} r="5" fill="none" stroke={c.axis} strokeWidth="2" /> : passed ? <Tick x={20} y={208 + row * 34} /> : <Cross x={20} y={208 + row * 34} size={5} />}
                <Label x={36} y={213 + row * 34} anchor="start" size={13}>{name}</Label><Label x={width - 10} y={213 + row * 34} anchor="end" size={13} mono tone={passed === false ? tone.error : c.muted}>{value}</Label>
              </g>)}
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="misses against the limit" status={`Day ${index + 1}`}>
        <Drawing height={280} maxWidth={440} label={`After ${today.failures} failures the new model has missed ${today.misses}. The rollback limit there is ${today.limit}.`}>
          {width => <Chart box={[46, 32, width - 18, 226]} xDomain={[0, reach]} yDomain={[0, highest]} xTicks={[0, Math.round(reach / 2), reach]} yTicks={[0, Math.round(highest / 2), Math.floor(highest)]} xLabel="failures handled by the new model" yLabel="failures missed">
            {(x, y) => <>
              <Curve points={failuresAt.filter(count => count > 0).map(count => [count, missLimit(count)])} x={x} y={y} stroke={tone.limit} width={2.4} />
              <Curve points={[[0, 0], [reach, reach * release.oldMissRate]]} x={x} y={y} stroke={tone.check} dash="6 4" width={2.2} />
              <Curve points={days.slice(0, index + 1).map(day => [day.failures, day.misses])} x={x} y={y} width={2.8} />
              {days.slice(0, index + 1).map((day, step) => <circle key={step} cx={x(day.failures)} cy={y(day.misses)} r={step === index ? 7 : 4} fill={step === index && stopped === 'misses' ? tone.error : tone.model} stroke={c.plot} strokeWidth="1.8" />)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['New model', tone.model], ['Old model', tone.data, 'band'], ['Expected from the old model', tone.check, 'dashed'], ['Rollback limit', tone.limit]]} />
    <PlaybackBar playing={play.playing} disabled={index === days.length - 1 && Boolean(stopped)} onTogglePlay={play.toggle} onStep={play.step} onReset={play.reset} stepLabel="Next day" />
    <ControlGroup title="Release">
      <Segmented label="Live readings arrive in" value={inputDrift} options={[[sameUnits, 'The right unit'], [wrongUnits, 'The wrong unit']]} onChange={setInputDrift} />
      <Slider name="New model’s true miss rate" value={newMissRate} min={0.05} max={0.5} step={0.01} format={value => percent(value)} onChange={setNewMissRate} />
      <Slider name="Days at each stage" value={daysPerStage} min={1} max={4} onChange={setDaysPerStage} />
    </ControlGroup>
  </MlLab>;
}
