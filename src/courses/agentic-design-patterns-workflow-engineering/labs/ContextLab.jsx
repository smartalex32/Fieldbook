import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { textWidth } from '../../../components/lab/SystemPlot.jsx';
import { tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { handoffTokens, passages, selectEvidence } from './models.js';

const mandatory = 200;
const colours = { specification: tone.first, fixture: tone.second, history: tone.proof };
const longest = 1450;

function WindowDrawing({ windowTokens, rows }) {
  const height = 34 + rows.length * 42;
  return <Drawing height={height} maxWidth={640} label={`Window of ${windowTokens} tokens. ${rows.map(({ name, tokens, out }) => `${name}: ${tokens} tokens${out ? ', does not fit' : ''}`).join('. ')}.`}>
    {width => {
      const px = tokens => 4 + tokens * (width - 8) / longest;
      const edge = px(windowTokens);
      return <>
        <rect x={px(0)} y="22" width={edge - px(0)} height={height - 28} fill={tone.code} fillOpacity=".07" />
        <Label x={edge} y={15} anchor={edge > width - 60 ? 'end' : edge < 60 ? 'start' : 'middle'} size={13}>window {windowTokens}</Label>
        {rows.map(({ id, name, tokens, from, out, colour, full }, index) => {
          const y = 28 + index * 42;
          const to = Math.min(from + tokens, longest);
          const text = `${name} ${tokens}`;
          const bar = { y: y + 18, height: 16, rx: 2 };
          const noteX = Math.min(textWidth(text, 13) + 16, width - 54);
          // The window line runs through a row's heading only where there is no text.
          const lineTop = edge > noteX + (out || full ? 56 : -8) ? y - 5 : y + 17;
          return <g key={id}>
            <path d={`M${edge} ${lineTop}V${y + 37}`} stroke={c.ink} strokeWidth="2.4" />
            <Label x={6} y={y + 12} anchor="start" size={13}>{name} <tspan className="figure-mono">{tokens}</tspan></Label>
            {full && <rect {...bar} x={px(from)} width={px(Math.min(from + full, longest)) - px(from) - 1} fill="none" stroke={c.muted} strokeDasharray="2 3" />}
            <rect {...bar} x={px(from)} width={Math.max(1, px(to) - px(from) - 1)} fill={out ? tone.stop : colour}
              fillOpacity={out ? 0.08 : 0.32} stroke={out ? tone.stop : colour} strokeWidth="1.6" strokeDasharray={out ? '4 3' : undefined} />
            {from + tokens > longest && <path d={`M${px(longest) - 8} ${y + 21}l5 5l-5 5`} fill="none" stroke={tone.stop} strokeWidth="2" />}
            {(out || full) && <Label x={noteX} y={y + 12} anchor="start" size={13} tone={out ? tone.stop : c.muted}>{out ? 'no room' : `not ${full}`}</Label>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function ContextLab({ handoffs = 0 }) {
  const [windowTokens, setWindowTokens] = useState(1000);
  const [outputTokens, setOutputTokens] = useState(300);
  const [turns, setTurns] = useState(handoffs);
  const [form, setForm] = useState('compact');
  const history = handoffTokens({ turns, fullTranscript: form === 'full' });
  const transcript = handoffTokens({ turns, fullTranscript: true });
  const { available, remaining, overage, selected, withheld } = selectEvidence({ windowTokens, reservedTokens: mandatory + outputTokens + history, passages });
  const rows = [];
  let from = 0;
  const add = (id, name, tokens, colour, out = false, full = null) => {
    // A withheld passage starts no later than the window ends, so its bar shows how far it would stick out.
    rows.push({ id, name, tokens, from: out ? Math.min(from, windowTokens) : from, out: out || from + tokens > windowTokens, colour, full });
    if (!out) from += tokens;
  };
  add('mandatory', 'Instructions and task', mandatory, tone.code);
  add('output', 'Reserved for the answer', outputTokens, tone.limit);
  if (handoffs > 0) add('handoffs', plural(turns, 'earlier handoff'), history, tone.saved, false, form === 'compact' ? transcript : null);
  passages.forEach(passage => add(passage.id, passage.name, passage.tokens, colours[passage.id], withheld.includes(passage)));
  const names = list => list.map(({ name }) => name.toLowerCase()).join(' and the ');
  return <Bench>
    <PlotStage formula="each bar starts where the last one ended" status={overage ? 'Too much before evidence' : withheld.length ? `${withheld.length} of 3 withheld` : 'Everything fits'} tone={overage ? 'danger' : withheld.length ? 'signal' : 'success'}>
      <WindowDrawing windowTokens={windowTokens} rows={rows} />
    </PlotStage>
    <ControlGroup title="The request, in tokens">
      <Slider name="Context window" min={400} max={1400} step={10} value={windowTokens} onChange={setWindowTokens} />
      <Slider name="Reserved for the answer" min={100} max={700} step={10} value={outputTokens} onChange={setOutputTokens} />
      {handoffs > 0 && <>
        <Slider name="Earlier handoffs" min={1} max={5} value={turns} onChange={setTurns} />
        <Segmented label="Pass them on as" value={form} onChange={setForm} options={[['compact', 'Compact record'], ['full', 'Full transcript']]} />
      </>}
    </ControlGroup>
    <Result items={[['Room for evidence', available + ' tokens'], ['Used by evidence', available - remaining + ' tokens'], ['Left over', remaining + ' tokens']]}>
      {overage ? `The fixed parts alone need ${overage} tokens more than the window has. No evidence can be added.`
        : !available ? 'The fixed parts fill the window exactly. No evidence can be added.'
        : !selected.length ? `Only ${available} tokens are free. Every passage is longer than that.`
          : !withheld.length ? `All three passages fit, with ${remaining} tokens to spare.`
            : `The ${names(selected)} ${selected.length > 1 ? 'fit' : 'fits'}. The ${names(withheld)} ${withheld.length > 1 ? 'are' : 'is'} withheld and should be listed as such.`}
      {handoffs > 0 && form === 'compact' && ` The compact record takes ${history} tokens, where the full text of ${plural(turns, 'handoff')} would take ${transcript}.`}
    </Result>
    <p className="lab-caption">The passages are tried in this order, and one that does not fit is skipped. {handoffs > 0 && 'A full transcript adds 140 tokens for each handoff. A compact record is rewritten each time and always takes 60, so details have to be looked up at the source. '}All token counts are invented.</p>
  </Bench>;
}
