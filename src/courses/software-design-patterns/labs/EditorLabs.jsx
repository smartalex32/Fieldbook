import React, { useReducer, useState } from 'react';
import {
  Arrow, c, Cell, ControlGroup, Drawing, EditorNote, EditorRect, Head, Label, LaneLab, Note, Outcome, Pointer, PlotStage, Rule, Ruler, Segmented, Slider, tone,
} from './kit.jsx';
import { editHistory, historyLimit, initialHistory } from './history-model.js';
import { gridStep, guideAt, guideReach, snap, snapRules } from './models.js';

const shapes = { note: 'Note', rect: 'Rectangle' };
export function SnapLab() {
  const [active, setActive] = useState('note');
  const [state, setState] = useState({ note: { rule: 'grid', asked: 13 }, rect: { rule: 'free', asked: 28 } });
  const { rule, asked } = state[active];
  const lands = snap(rule, asked);
  const change = part => setState({ ...state, [active]: { ...state[active], ...part } });
  return <LaneLab caption={`The grid has a line every ${gridStep} units. The guide is one line at ${guideAt} and catches everything within ${guideReach} units. Each shape keeps its own rule and its own position.`}>
    <PlotStage formula={`${shapes[active].toLowerCase()} + ${snapRules[rule].toLowerCase()} rule`} status={`Stored: x = ${lands}`} tone="success">
      <Drawing maxWidth={620} height={262} label={`The ${shapes[active].toLowerCase()} is dragged to ${asked}. The ${snapRules[rule].toLowerCase()} rule answers ${lands}, and the ${shapes[active].toLowerCase()} stores it.`}>
        {width => {
          const px = value => 20 + value * (width - 62) / 40;
          const rules = rule === 'grid' ? [0, 10, 20, 30, 40] : rule === 'guide' ? [guideAt] : [];
          const other = active === 'note' ? 'rect' : 'note';
          const Shape = { note: EditorNote, rect: EditorRect };
          const [Active, Other] = [Shape[active], Shape[other]];
          const w = Math.min(120, (width - 90) / 2);
          return <>
            {rules.map(mark => <path key={mark} d={`M${px(mark)} 34V148`} stroke={tone.swap} strokeWidth="1.8" strokeDasharray="4 4" />)}
            {rule === 'guide' && <rect x={px(guideAt - guideReach)} y="34" width={px(2 * guideReach) - px(0)} height="114" fill={tone.swap} fillOpacity=".12" />}
            <Pointer x={px(asked)} y={36} length={14} tone={tone.call} label={`dragged to ${asked}`} anchor={asked < 8 ? 'start' : asked > 32 ? 'end' : 'middle'} />
            <Active x={px(asked)} y={40} w={34} h={28} colour={tone.rest} dash="4 3" /><Active x={px(lands)} y={76} w={34} h={28} colour={tone.good} />
            <Other x={px(snap(state[other].rule, state[other].asked))} y={112} w={34} h={28} colour={tone.part} />
            <Ruler y={152} px={px} to={40} step={10} />
            <Rule y={186} x2={width - 8} />
            <Cell x={8} y={206} w={w} h={34} tone={tone.part} strong>{shapes[active]}</Cell><Cell x={width - 8 - w} y={206} w={w} h={34} tone={tone.swap} strong>{snapRules[rule]} rule</Cell>
            <Arrow x1={10 + w} y1={216} x2={width - 12 - w} y2={216} color={tone.call} /><Arrow x1={width - 10 - w} y1={231} x2={12 + w} y2={231} color={tone.good} />
            <Label x={width / 2} y={210} size={13} mono>{asked}</Label><Label x={width / 2} y={249} size={13} mono>{lands}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The shape and its rule">
      <Segmented label="Shape" value={active} onChange={setActive} options={Object.entries(shapes)} />
      <Segmented label="Its rule" value={rule} onChange={value => change({ rule: value })} options={Object.entries(snapRules)} />
      <Slider name="Drag it to" value={asked} min={0} max={40} format={value => 'x = ' + value} onChange={value => change({ asked: value })} />
    </ControlGroup>
    <Outcome items={[['The rule answers', lands], ['Note stores', snap(state.note.rule, state.note.asked)], ['Rectangle stores', snap(state.rect.rule, state.rect.asked)]]}>
      {rule === 'free' ? 'The free rule returns what it is given. The shape still asks, so its own code stays the same.' : lands === asked ? rule === 'guide' && asked !== guideAt ? 'The guide is too far away, so the shape stays where you put it.' : 'The shape is already on the line.' : `The ${snapRules[rule].toLowerCase()} rule turns ${asked} into ${lands}. It keeps no position. The ${shapes[active].toLowerCase()} stores the answer.`}
    </Outcome>
  </LaneLab>;
}

const actions = { move: 'Move', resize: 'Resize', recolour: 'Recolour', undo: 'Undo', redo: 'Redo', clear: 'Clear history' };
const editText = ({ action, before, after }) => action === 'move' ? `x ${before.x} → ${after.x}` : action === 'resize' ? `width ${before.width} → ${after.width}` : `${before.colour} → ${after.colour}`;

export function HistoryLab() {
  const [history, dispatch] = useReducer(editHistory, null, initialHistory);
  const { shape, past, future } = history;
  return <LaneLab caption={`The rectangle is the whole document. Move adds 12 units and starts again from the left at 72. The history keeps the last ${historyLimit} edits, and the drawing shows the four nearest of each stack.`}>
    <PlotStage formula="one rectangle" status={future.length ? `${future.length} to redo` : 'Nothing to redo'} tone={future.length ? 'success' : 'primary'}>
      <Drawing maxWidth={620} height={296} label={`Rectangle at x ${shape.x}, width ${shape.width}, ${shape.colour}. Undo stack: ${past.map(({ action }) => action).reverse().join(', ') || 'empty'}. Redo stack: ${future.map(({ action }) => action).reverse().join(', ') || 'empty'}.`}>
        {width => {
          const px = value => 14 + value * (width - 28) / 130;
          const half = (width - 26) / 2;
          const stack = (x, title, entries, colour) => <g>
            <Head x={x} y={122}>{title}</Head>
            {entries.length ? entries.slice(-4).reverse().map((entry, index) => <Cell key={entries.length - index} x={x} y={132 + index * 34} w={half} h={28} tone={colour} strong={index === 0}>{editText(entry)}</Cell>) : <Cell x={x} y={132} w={half} h={28} tone={tone.rest} dash="3 4">empty</Cell>}
            {entries.length > 4 && <Note x={x} y={286} anchor="start">{`and ${entries.length - 4} older`}</Note>}
          </g>;
          return <>
            <EditorRect x={px(shape.x)} y={14} w={px(shape.width) - px(0)} h={34} colour={shape.colour === 'blue' ? tone.part : tone.swap} /><Label x={px(shape.x + shape.width / 2)} y={36} size={13}>{shape.colour}</Label>
            <Ruler y={58} px={px} to={120} step={20} />
            <Rule y={96} x2={width - 8} />
            {stack(8, 'Undo, next on top', past, tone.stored)}{stack(18 + half, 'Redo, next on top', future, tone.good)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <div className="lane-actions">
      {Object.entries(actions).map(([action, label]) => <button className="button" key={action} type="button" disabled={(action === 'undo' && !past.length) || (action === 'redo' && !future.length) || (action === 'clear' && !past.length && !future.length)} onClick={() => dispatch(action)}>{label}</button>)}
    </div>
    <Outcome items={[['Position', `x = ${shape.x}`], ['Edits to undo', past.length], ['Edits to redo', future.length]]}>
      {future.length ? 'An undone edit waits in the redo stack with the values it had. A new edit would throw it away.' : past.length ? 'Each edit is stored with the value before and the value after. Undo puts the first one back.' : 'The history is empty. The rectangle stays as it is.'}
    </Outcome>
  </LaneLab>;
}
