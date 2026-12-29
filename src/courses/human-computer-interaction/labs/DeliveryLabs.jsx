import React, { useId, useRef, useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Badge, Button, Cell, Field, Screen, tone } from '../parts.jsx';
import { Actions, Bench, Result } from './bench.jsx';
import { contrastRatio, paints, prototypeStep, targetSize, themeTokens } from './models.js';

function PaintedBadge({ x, y, w, text, surface }) {
  return <g><rect x={x} y={y} width={w} height="34" rx="17" fill={surface} stroke={text} strokeWidth="1.6" />
    <path d={`M${x + 20} ${y + 11}l6 11h-12Z`} fill={text} /><text x={x + 33} y={y + 22} fontSize="14" fontWeight="650" fontFamily="var(--font-sans)" fill={text}>Stale</text></g>;
}

function TokenDrawing({ theme, paint }) {
  const { surface } = themeTokens[theme];
  return <Drawing height={226} maxWidth={560} label={`Three badges use the role, which now means ${paint}. A fourth badge keeps its own copy of amber-700.`}>
    {width => {
      const right = width - 122;
      const role = Math.min(150, right - 40);
      return <>
        <Label x={8} y={18} anchor="start" size={13} weight={700}>stale text role</Label>
        <Cell x={8} y={66} w={role} h={44} tone={tone.screen} strong mono>{paint}</Cell>
        <rect x="8" y="118" width={role} height="12" rx="3" fill={paints[paint]} stroke={c.axis} />
        <rect x={right - 8} y="8" width="126" height="210" rx="8" fill={surface} stroke={c.axis} />
        {[0, 1, 2].map(index => <g key={index}><Wire d={`M${8 + role} 88H${8 + role + 12}L${right - 12} ${35 + index * 48}`} tone={tone.screen} /><PaintedBadge x={right + 4} y={18 + index * 48} w={102} text={paints[paint]} surface={surface} /></g>)}
        <Label x={8} y={176} anchor="start" size={13} weight={700}>copied colour</Label><rect x="8" y="184" width={role} height="12" rx="3" fill={paints['amber-700']} stroke={c.axis} />
        <Wire d={`M${8 + role} 190H${right - 12}`} tone={tone.rest} dash="4 4" /><PaintedBadge x={right + 4} y={170} w={102} text={paints['amber-700']} surface={surface} />
      </>;
    }}
  </Drawing>;
}

const ratioText = ratio => ratio.toFixed(2) + ':1';

export function TokenLab() {
  const [theme, setTheme] = useState('light');
  const [chosen, setChosen] = useState({ light: 'amber-700', dark: 'amber-700' });
  const paint = chosen[theme];
  const { surface } = themeTokens[theme];
  const role = contrastRatio(paints[paint], surface);
  const copy = contrastRatio(paints['amber-700'], surface);
  const failing = (role < 4.5 ? 3 : 0) + (copy < 4.5 ? 1 : 0);
  return <Bench caption="The panel on the right is painted in the colours of the chosen theme, whatever theme this page uses. Normal text needs 4.5:1.">
    <PlotStage formula="role → paint" status={failing ? failing + ' of 4 too faint' : 'All readable'} tone={failing ? 'danger' : 'success'}>
      <TokenDrawing theme={theme} paint={paint} />
    </PlotStage>
    <ControlGroup title="Theme and role">
      <Segmented label="Theme" value={theme} onChange={setTheme} options={[['light', 'Light'], ['dark', 'Dark']]} />
      <Segmented label={'Stale text in the ' + theme + ' theme'} value={paint} onChange={value => setChosen({ ...chosen, [theme]: value })} options={Object.keys(paints).map(name => [name, name])} />
    </ControlGroup>
    <Result items={[['Badges with the role', ratioText(role)], ['Badge with a copy', ratioText(copy)]]}>
      {role >= 4.5 && copy >= 4.5 ? 'Role and copy look alike here. The difference shows as soon as the theme changes.'
        : role >= 4.5 ? 'One new value fixed three badges. The copied colour does not know about the change.'
          : copy >= 4.5 ? 'This paint is too faint on this surface. Three badges follow the role, so one choice breaks or mends them together.' : 'The dark surface needs a lighter paint. Change the role and watch which badges follow.'}
    </Result>
  </Bench>;
}

const nodes = ['overview', 'station', 'form', 'error', 'saved'];
const screens = { overview: 'Stations', station: 'North 07', form: 'Handoff', error: 'Handoff', saved: 'Handoff' };

function PrototypeDrawing({ screen, visited, hasNote, errorPath }) {
  return <Drawing height={244} maxWidth={560} label={`Prototype shows ${screens[screen]}${screen === 'error' && !hasNote ? ' with an error on the note' : screen === 'saved' ? ', saved' : ''}. Visited: ${visited.join(', ')}.`}>
    {width => {
      const gap = (width - 24) / 4;
      const at = { overview: [12, 208], station: [12 + gap, 208], form: [12 + gap * 2, 208], error: [12 + gap * 2, 226], saved: [12 + gap * 4, 208] };
      const names = { overview: 'list', station: 'station', form: 'form', saved: 'saved' };
      const left = (width - 244) / 2;
      return <>
        <Screen x={left} y={8} w={244} h={146} title={screens[screen]}>
          {screen === 'overview' && <><Cell x={left + 14} y={46} w={216} h={34} tone={tone.limit} strong>North 07 · stale</Cell><Cell x={left + 14} y={88} w={216} h={34} tone={tone.rest}>East 04 · current</Cell></>}
          {screen === 'station' && <><Badge x={left + 14} y={48} state="Stale" /><Label x={left + 14} y={98} anchor="start" size={13} weight={500} halo="none">last seen 09:01 UTC</Label><Button x={left + 14} y={112} w={100}>Hand off</Button></>}
          {(screen === 'form' || screen === 'error') && <><Field x={left + 14} y={64} w={216} name="Note" value={hasNote ? 'Feed stale since 09:01' : ''} tone={screen === 'error' && !hasNote ? tone.stop : c.axis} />
            <Button x={left + 14} y={114} w={90}>Submit</Button>{screen === 'error' && !hasNote && <Label x={left + 116} y={134} anchor="start" size={13} tone={tone.stop} halo="none">Enter a note</Label>}</>}
          {screen === 'saved' && <><Label x={left + 122} y={80} size={15} weight={700} tone={tone.good} halo="none">Handoff saved</Label><Label x={left + 122} y={106} size={13} weight={500} tone={hasNote ? c.ink : tone.stop} halo="none">{hasNote ? 'with your note' : 'with no note at all'}</Label></>}
        </Screen>
        <path d={`M${at.overview[0]} 188H${at.saved[0]}`} stroke={c.axis} strokeWidth="2" />
        {errorPath && <path d={`M${at.form[0]} 188C${at.form[0] + 10} 236 ${at.form[0] + gap - 10} 236 ${at.form[0] + gap} 188`} fill="none" stroke={visited.includes('error') ? tone.person : c.axis} strokeWidth="2" strokeDasharray="4 3" />}
        {nodes.filter(node => node !== 'error').map(node => <g key={node}>
          <circle cx={at[node][0]} cy="188" r={node === screen || (node === 'form' && screen === 'error') ? 9 : 6} fill={visited.includes(node) ? tone.person : c.plot} stroke={tone.person} strokeWidth="2" />
          <Label x={at[node][0] + (node === 'overview' ? -8 : node === 'saved' ? 8 : 0)} y={174} anchor={node === 'overview' ? 'start' : node === 'saved' ? 'end' : 'middle'} size={13} weight={500}>{names[node]}</Label>
        </g>)}
        {errorPath && <Label x={at.form[0] + gap / 2} y={240} size={13} weight={500}>error path</Label>}
      </>;
    }}
  </Drawing>;
}

const moves = { overview: [['open', 'Open North 07']], station: [['handoff', 'Hand off']], form: [['submit', 'Submit']], error: [['submit', 'Submit']], saved: [['restart', 'Start again']] };

export function PrototypeLab() {
  const [kind, setKind] = useState('happy');
  const [visited, setVisited] = useState(['overview']);
  const [hasNote, setHasNote] = useState(false);
  const move = useRef(null);
  const screen = visited.at(-1);
  const errorPath = kind === 'errors';
  function restart(value = kind) {
    setKind(value);
    setVisited(['overview']);
    setHasNote(false);
  }
  const silent = screen === 'saved' && !hasNote;
  const ready = hasNote && (screen === 'form' || screen === 'error');
  return <Bench caption="The dots under the screen are the linked frames of the prototype. Filled dots have been visited.">
    <PlotStage formula={errorPath ? 'prototype with an error path' : 'Submit always opens “saved”'} status={silent ? 'Saved nothing' : screen === 'saved' ? 'Saved' : ready ? 'Ready to submit' : screen === 'error' ? 'Needs a note' : 'In progress'}
      tone={silent ? 'danger' : screen === 'saved' ? 'success' : screen === 'error' && !ready ? 'signal' : 'primary'}>
      <PrototypeDrawing screen={screen} visited={visited} hasNote={hasNote} errorPath={errorPath} />
    </PlotStage>
    <Actions>
      {moves[screen].map(([action, label]) => <button key="move" ref={move} type="button" className="button button-primary" onClick={() => {
        if (action === 'restart') restart();
        else setVisited([...visited, prototypeStep(screen, action, hasNote, errorPath)]);
      }}>{label}</button>)}
      {(screen === 'form' || screen === 'error') && !hasNote && <button type="button" className="button" onClick={() => { setHasNote(true); move.current.focus(); }}>Write the note</button>}
    </Actions>
    <ControlGroup title="Prototype">
      <Segmented label="What is linked" value={kind} onChange={restart} options={[['happy', 'Success only'], ['errors', 'With an error path']]} />
    </ControlGroup>
    <Result items={[['Screens opened', visited.length], ['Note', hasNote ? 'written' : 'empty']]}>
      {silent ? 'The prototype claims success for an empty form. A participant could never show you how they recover.'
        : ready ? 'The note is written. Submit it.'
        : screen === 'error' ? 'The station is kept and the message names the missing field. Now you can watch someone recover.'
          : screen === 'saved' ? 'The task is complete, and the result says so.'
            : screen === 'form' ? 'Try to submit without writing the note first.' : 'Follow the task as a participant would.'}
    </Result>
  </Bench>;
}

const palettes = [['#666666', '#222222', 'Dark grey on black'], ['#777777', '#ffffff', 'Grey on white'], ['#f5f5f5', '#222222', 'White on black']];

// Never round a failing pair up to a passing threshold.
function contrastText(ratio, below = '<') {
  const rounded = ratio.toFixed(3);
  const limit = [3, 4.5].find(value => ratio < value && Number(rounded) >= value);
  return limit ? below + limit : rounded;
}

function ContrastDrawing({ foreground, background, ratio }) {
  return <Drawing height={186} maxWidth={560} label={`Text ${foreground} on ${background} has a contrast of ${contrastText(ratio, 'less than ')} to 1.`}>
    {width => {
      const x = value => width * (0.05 + 0.9 * Math.log(value) / Math.log(21));
      return <>
        <rect x="10" y="10" width={width - 20} height="56" rx="6" fill={background} stroke={c.axis} />
        <text x={width / 2} y="44" textAnchor="middle" fontSize="16" fontWeight="500" fontFamily="var(--font-sans)" fill={foreground}>North 07 is stale</text>
        <rect x={x(1)} y="112" width={x(21) - x(1)} height="14" fill="none" stroke={c.axis} />
        <rect x={x(4.5)} y="112" width={x(21) - x(4.5)} height="14" fill={tone.good} fillOpacity=".35" />
        {[1, 3, 4.5, 21].map(value => <g key={value}><path d={`M${x(value)} 108V130`} stroke={value === 4.5 ? tone.limit : c.axis} strokeWidth="2" /><Label x={x(value)} y={148} anchor={value === 1 ? 'start' : value === 21 ? 'end' : 'middle'} size={13} mono weight={500}>{value}</Label></g>)}
        <path d={`M${x(ratio)} 110l-8 -14h16Z`} fill={tone.person} /><Label x={Math.min(width - 60, Math.max(60, x(ratio)))} y={90} size={13} mono tone={tone.person}>{contrastText(ratio)}:1</Label>
        <Label x={width / 2} y={176} size={13} weight={500}>3 for large text, 4.5 for normal text</Label>
      </>;
    }}
  </Drawing>;
}

function FocusDrawing({ trail, focus }) {
  const stops = { open: 'Open details', close: 'Close', refresh: 'Refresh view' };
  const shown = trail.slice(-4);
  return <Drawing height={216} maxWidth={560} label={trail.length ? 'Visible keyboard focus went to ' + trail.map(stop => stops[stop]).join(', then ') : 'No button has shown keyboard focus yet.'}>
    {width => {
      const inset = width * 0.05;
      const w = Math.min(120, (width - 2 * inset - 32) / 2);
      const at = { open: [inset, 20], refresh: [inset, 92], close: [width - w - inset, 56] };
      const dialogOpen = focus?.stop === 'close';
      return <>
        <rect x={width - w - inset - 9} y="16" width={w + 18} height="98" rx="8" fill={dialogOpen ? c.surface : 'none'} stroke={dialogOpen ? tone.screen : c.axis} strokeWidth="1.6" strokeDasharray={dialogOpen ? undefined : '5 4'} />
        <Label x={width - w / 2 - inset} y={40} size={13} weight={500}>{dialogOpen ? 'dialog open' : 'dialog closed'}</Label>
        {Object.entries(at).map(([stop, [x, y]]) => <Button key={stop} x={x} y={y} w={w} h={34} focus={focus?.visible && stop === focus.stop} dash={stop === 'close' && !dialogOpen ? '4 3' : undefined}>{stops[stop]}</Button>)}
        <Label x={inset} y={152} anchor="start" size={13} weight={700}>Path of the focus</Label>
        {shown.length === 0 ? <Label x={inset} y={184} anchor="start" size={13} weight={500} tone={c.muted}>press Tab to begin</Label>
          : shown.map((stop, index) => { const step = (width - 2 * inset + 6) / 4; return <g key={index}><Cell x={inset + index * step} y={164} w={step - 6} h={34} tone={tone.person} strong={focus?.visible && index === shown.length - 1}>{stop}</Cell></g>; })}
      </>;
    }}
  </Drawing>;
}

const buttonGap = 4;

function SizeDrawing({ size }) {
  return <Drawing height={150} maxWidth={420} label={`Two square buttons, each ${size} pixels across, with a ${buttonGap} pixel gap. A dashed circle 24 pixels across is centred on each button.`}>
    {width => {
      const left = width / 2 - size - buttonGap / 2;
      return <>
        {[0, 1].map(index => <g key={index}><rect x={left + index * (size + buttonGap)} y={74 - size / 2} width={size} height={size} fill={tone.screen} fillOpacity=".25" stroke={tone.screen} strokeWidth="2" />
          <circle cx={left + index * (size + buttonGap) + size / 2} cy="74" r="12" fill="none" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="3 3" /></g>)}
        <Label x={width / 2} y={20} size={13}>{size} by {size} px, drawn at real size</Label><Label x={width / 2} y={138} size={13} tone={tone.limit}>dashed circle: 24 px across</Label>
      </>;
    }}
  </Drawing>;
}

export function AccessibilityLab() {
  const [view, setView] = useState('contrast');
  const [[foreground, background], setPair] = useState(palettes[0]);
  const [size, setSize] = useState(20);
  const [updates, setUpdates] = useState(0);
  const [trail, setTrail] = useState([]);
  const [focus, setFocus] = useState(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const title = useId();
  const ratio = contrastRatio(foreground, background);
  const target = targetSize(size, buttonGap);
  // The path records previous keyboard stops. Only the current button can show a ring.
  const focusEvents = stop => {
    const track = event => {
      const visible = event.currentTarget.matches(':focus-visible');
      setFocus({ stop, visible });
      if (visible) setTrail(path => path.at(-1) === stop ? path : [...path, stop]);
    };
    return { onFocus: track, onKeyDown: track, onPointerUp: track, onBlur: () => setFocus(null) };
  };
  const status = { contrast: [ratio >= 4.5 ? 'Normal text passes' : ratio >= 3 ? 'Large text only' : 'Fails', ratio >= 4.5 ? 'success' : ratio >= 3 ? 'signal' : 'danger'],
    focus: [focus?.visible ? 'Focus is visible' : 'Use the keyboard', focus?.visible ? 'success' : 'primary'], size: { size: ['Meets 24 px', 'success'], spacing: ['Passes by spacing', 'success'], close: ['Too small, too close', 'signal'] }[target] }[view];
  return <Bench caption={{ contrast: 'The line has a logarithmic scale, so equal steps are equal ratios.', focus: 'The drawing follows the real focus of the buttons below. The browser returns the focus when the dialog closes.', size: 'The two buttons are 4 px apart. The size test alone does not decide the criterion, because spacing and other exceptions exist.' }[view]}>
    <PlotStage formula={{ contrast: 'criterion 1.4.3', focus: 'criteria 2.1.2 and 2.4.7', size: 'criterion 2.5.8' }[view]} status={status[0]} tone={status[1]}>
      {view === 'contrast' ? <ContrastDrawing foreground={foreground} background={background} ratio={ratio} /> : view === 'focus' ? <FocusDrawing trail={trail} focus={focus} /> : <SizeDrawing size={size} />}
    </PlotStage>
    <ControlGroup title="Check">
      <Segmented label="What to inspect" value={view} onChange={setView} options={[['contrast', 'Contrast'], ['focus', 'Focus and status'], ['size', 'Target size']]} />
      {view === 'contrast' && <>
        <label className="ux-colour">Text colour <input type="color" value={foreground} onChange={event => setPair([event.target.value, background])} /></label>
        <label className="ux-colour">Background colour <input type="color" value={background} onChange={event => setPair([foreground, event.target.value])} /></label>
      </>}
      {view === 'size' && <Slider name="Button size" value={size} min={16} max={48} step={4} format={value => value + ' px'} onChange={setSize} />}
    </ControlGroup>
    {view === 'contrast' && <Actions>{palettes.map(([text, surface, name]) => <button key={name} type="button" className="button" onClick={() => setPair([text, surface])}>{name}</button>)}</Actions>}
    {view === 'focus' && <>
      <Actions>
        <button className="button" ref={trigger} type="button" {...focusEvents('open')} onClick={() => dialog.current.showModal()}>Open station details</button>
        <button className="button" type="button" {...focusEvents('refresh')} onClick={() => setUpdates(updates + 1)}>Refresh view</button>
      </Actions>
      <p role="status">{updates > 0 && `Refresh ${updates} complete. Last North 07 observation 09:01 UTC. Data stale.`}</p>
      <dialog className="ux-dialog" ref={dialog} aria-labelledby={title} onClose={() => trigger.current.focus()}>
        <h3 id={title}>North 07 station details</h3>
        <p>Last observation 09:01 UTC. Observation age 180 s.</p>
        <form method="dialog"><button className="button" {...focusEvents('close')}>Close details</button></form>
      </dialog>
    </>}
    <Result items={view === 'contrast' ? [['Contrast', contrastText(ratio) + ':1'], ['Normal text', ratio >= 4.5 ? 'Meets 4.5:1' : 'Below 4.5:1'], ['Large text', ratio >= 3 ? 'Meets 3:1' : 'Below 3:1']]
      : view === 'focus' ? [['Stops visited', trail.length], ['View refreshed', updates + (updates === 1 ? ' time' : ' times')]] : [['Button', `${size} × ${size} px`], ['Minimum', '24 × 24 px or an exception']]}>
      {view === 'contrast' ? ratio >= 4.5 ? 'This pair passes at level AA for normal and large text.' : ratio >= 3 ? 'This pair is enough for large text only.' + (ratio >= 4.45 ? ' Use the exact ratio. Rounding up to 4.5 would give the wrong result.' : '') : 'This pair is too faint for any text at level AA.'
        : view === 'focus' ? focus?.visible && focus.stop === 'open' && trail.at(-2) === 'close' ? 'The focus came back to the button that opened the dialog, so you can carry on where you were.' : 'Press Tab to reach the buttons, Enter to press one and Escape to leave the dialog.'
          : { size: 'Each button fits a 24 by 24 CSS pixel square. The circles are only for checking spacing.', spacing: 'The buttons are too small, but the 24 px circles only touch and do not overlap, so the spacing exception applies.', close: 'The circles overlap, so the spacing exception does not apply.' }[target]}
    </Result>
  </Bench>;
}
