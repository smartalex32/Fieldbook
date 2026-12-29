import React from 'react';
import { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Badge, Bubble, Button, Cell, Cursor, Field, Heading, Lines, Screen, StateMark, Step, tone } from '../parts.jsx';
import { contrastRatio, themeTokens } from '../labs/models.js';

/** Badge painted with fixed theme colours, because the picture shows both themes side by side. */
function PaintedBadge({ x, y, w = 92, colours }) {
  return <g><rect x={x} y={y} width={w} height="30" rx="15" fill={colours.surface} stroke={colours.text} strokeWidth="1.5" />
    <path d={`M${x + 18} ${y + 9}l6 11h-12Z`} fill={colours.text} /><text x={x + 32} y={y + 20} fontSize="14" fontWeight="650" fontFamily="var(--font-sans)" fill={colours.text}>Stale</text></g>;
}

function TokenChain() {
  return <>
    <Label x={56} y={20} size={13} weight={700}>palette</Label><Label x={200} y={20} size={13} weight={700}>role</Label><Label x={338} y={20} size={13} weight={700}>badge</Label>
    <Cell x={116} y={78} w={168} h={38} tone={tone.screen} strong>status-stale-text</Cell>
    {[['light', 'amber-700', 40], ['dark', 'amber-300', 124]].map(([theme, name, y]) => <g key={theme}>
      <rect x="10" y={y} width="30" height="30" rx="4" fill={themeTokens[theme].text} stroke={c.axis} /><Label x={46} y={y + 12} anchor="start" size={13} weight={500}>amber</Label><Label x={46} y={y + 28} anchor="start" size={13} mono weight={500}>{name.slice(6)}</Label>
      <Wire d={`M76 ${y + 23}H96V97H110`} tone={tone.screen} dash={theme === 'dark' ? '5 4' : undefined} />
      <rect x="286" y={y - 8} width="106" height="46" rx="6" fill={themeTokens[theme].surface} stroke={c.axis} /><PaintedBadge x={293} y={y} colours={themeTokens[theme]} />
      <Label x={338} y={y + (theme === 'light' ? -16 + 70 : 54)} size={13} weight={500} tone={c.muted}>{theme} theme</Label>
    </g>)}
    <Wire d="M284 90H296M296 90V82M284 104H296M296 104V114" tone={tone.screen} />
    <Label x={200} y={140} size={13} weight={500}>the name stays the same</Label>
  </>;
}

function RoleOrCopy() {
  const badge = (x, y, changed) => <g><Cell x={x} y={y} w={72} h={26} tone={changed ? tone.good : tone.limit} strong={changed}>▲ Stale</Cell>{changed ? <Tick x={x + 86} y={y + 13} /> : <Cross x={x + 86} y={y + 13} size={5} />}</g>;
  return <>
    <Heading y={20}>Colour copied into each badge</Heading><Heading x={222} y={20}>Badges use the role</Heading>
    <Cell x={8} y={36} w={62} tone={tone.good} strong>new</Cell><Arrow x1={72} y1={50} x2={96} y2={50} color={tone.good} />
    {[0, 1, 2, 3].map(index => <g key={index}>{badge(100, 37 + index * 36, index === 0)}{badge(300, 37 + index * 36, true)}</g>)}
    <Cell x={222} y={90} w={48} tone={tone.good} strong>new</Cell>
    {[0, 1, 2, 3].map(index => <Wire key={index} d={`M270 104L298 ${50 + index * 36}`} tone={tone.good} width={1.6} />)}
    <Label x={96} y={198} size={13} tone={tone.stop}>three were forgotten</Label><Label x={304} y={198} size={13} tone={tone.good}>one change reaches all</Label>
  </>;
}

function BadgeStates() {
  const states = ['Current', 'Stale', 'Unknown'];
  return <>
    <Label x={8} y={42} anchor="start" size={13} weight={700}>standard</Label><Label x={8} y={92} anchor="start" size={13} weight={700}>compact</Label><Label x={8} y={142} anchor="start" size={13} weight={700}>refreshing</Label>
    {states.map((state, index) => { const x = 94 + index * 100; return <g key={state}>
      <Badge x={x} y={26} state={state} />
      <circle cx={x + 14} cy="87" r="14" fill={c.plot} stroke={c.axis} /><StateMark x={x + 14} y={87} state={state} /><Label x={x + 33} y={92} anchor="start" size={13} weight={500} tone={c.muted}>“{state}”</Label>
      <Badge x={x} y={126} state={state} /><path d={`M${x + 8} 158H${x + 74}`} stroke={c.grid} strokeWidth="5" strokeLinecap="round" /><path d={`M${x + 8} 158H${x + 34}`} stroke={tone.screen} strokeWidth="5" strokeLinecap="round" />
    </g>; })}
    <Label x={200} y={190} size={13} weight={500}>In quotes: the name that a screen reader speaks</Label>
  </>;
}

function Fidelity() {
  return <>
    <Heading y={20}>Sketch</Heading><Heading x={142} y={20}>Clickable</Heading><Heading x={276} y={20}>Realistic</Heading>
    <rect x="8" y="32" width="116" height="138" rx="4" fill="none" stroke={c.axis} strokeWidth="2" /><Label x={20} y={58} anchor="start" size={13} halo="none">North 07</Label>
    <path d="M20 76H108M20 90H96M20 104H104" stroke={c.axis} strokeWidth="5" strokeLinecap="round" strokeOpacity=".5" /><rect x="20" y="126" width="80" height="28" fill="none" stroke={c.axis} strokeWidth="2" /><Label x={60} y={145} size={13} halo="none">button</Label>
    <Screen x={142} y={32} w={116} h={138} title="North 07"><Label x={152} y={82} anchor="start" size={13} halo="none">Stale</Label><Label x={152} y={104} anchor="start" size={13} weight={500} halo="none">seen 09:01</Label><Button x={152} y={124} w={92}>Hand off</Button><Cursor x={226} y={140} /></Screen>
    <Screen x={276} y={32} w={116} h={138} title="North 07"><Badge x={286} y={62} state="Stale" /><Cell x={284} y={92} w={100} h={24} tone={tone.stop}>no reply yet</Cell><Button x={286} y={126} w={92} dash="4 3">Saving…</Button></Screen>
    <Label x={66} y={192} size={13} weight={500}>Can they find it?</Label><Label x={200} y={192} size={13} weight={500}>Does it flow?</Label><Label x={334} y={192} size={13} weight={500}>Can they recover?</Label>
  </>;
}

function Storyboard() {
  return <>
    <Screen x={8} y={14} w={108} h={106} title="Stations"><Cell x={18} y={48} w={88} h={24} tone={tone.limit} strong>North 07</Cell><Cell x={18} y={78} w={88} h={24} tone={tone.rest}>East 04</Cell></Screen>
    <Arrow x1={118} y1={62} x2={142} y2={62} color={tone.person} />
    <Screen x={146} y={14} w={108} h={106} title="North 07"><Badge x={158} y={46} state="Stale" /><Button x={156} y={80} w={88}>Hand off</Button></Screen>
    <Arrow x1={256} y1={95} x2={280} y2={95} color={tone.person} />
    <Screen x={284} y={14} w={108} h={106} title="Handoff"><Field x={294} y={62} w={88} h={22} name="Note" /><Button x={294} y={90} w={88} h={24}>Submit</Button></Screen>
    <Arrow x1={362} y1={122} x2={362} y2={160} color={tone.good} /><Arrow x1={300} y1={122} x2={300} y2={145} color={tone.stop} />
    <Cell x={330} y={164} w={62} h={34} tone={tone.good} strong>Saved</Cell>
    <Screen x={146} y={148} w={172} h={92} title="Handoff"><Label x={156} y={188} anchor="start" size={13} weight={500} halo="none">North 07 kept</Label><Cell x={156} y={200} w={152} h={28} tone={tone.stop}>Enter a note</Cell></Screen>
    <Wire d="M144 194H132V140H274V112H282" tone={tone.person} dash="5 4" /><Arrow x1={276} y1={112} x2={284} y2={112} color={tone.person} />
    <Label x={124} y={190} anchor="end" size={13} tone={tone.person}>correct it</Label><Label x={124} y={206} anchor="end" size={13} tone={tone.person}>and resubmit</Label>
  </>;
}

function LongName() {
  const name = 'Northern Ridge Automatic Station 07';
  return <>
    <Heading y={20}>Fixed size</Heading><Heading x={208} y={20}>Grows with its content</Heading>
    <rect x="8" y="32" width="150" height="112" rx="6" fill={c.surface} stroke={c.axis} />
    <Label x={18} y={62} anchor="start" size={13} halo="none">Northern Ridg…</Label><Badge x={18} y={78} state="Stale" /><Button x={18} y={110} w={92} h={26}>Hand off</Button>
    <rect x="208" y="32" width="184" height="140" rx="6" fill={c.surface} stroke={c.axis} />
    <Lines x={218} y={56} anchor="start" gap={18} halo="none" lines={['Northern Ridge', 'Automatic Station 07']} /><Badge x={218} y={90} state="Stale" /><Button x={218} y={128} w={92} h={30} strong>Hand off</Button>
    <Label x={83} y={166} size={13} tone={tone.stop}>which station?</Label><Label x={300} y={194} size={13} tone={tone.good}>{name.length} characters, all readable</Label>
  </>;
}

function BuiltIn() {
  return <>
    <Heading y={20}>A real button</Heading><Heading x={212} y={20}>A box that looks like one</Heading>
    <Button x={24} y={44} w={132} h={36} focus strong>Refresh view</Button><Button x={228} y={44} w={132} h={36} strong>Refresh view</Button>
    {[['Tab stops on it', 110], ['Enter and Space press it', 134]].map(([text, y]) => <g key={y}><Tick x={18} y={y - 5} /><Label x={32} y={y} anchor="start" size={13} weight={500}>{text}</Label></g>)}
    {[['Tab skips it', 110], ['only a mouse works', 134]].map(([text, y]) => <g key={y}><Cross x={222} y={y - 5} size={5} /><Label x={236} y={y} anchor="start" size={13} weight={500}>{text}</Label></g>)}
    <Bubble x={8} y={164} w={184} up tail={90}>“Refresh view, button”</Bubble><Bubble x={228} y={164} w={132} up tail={290}>“Refresh view”</Bubble>
    <Label x={200} y={218} size={13} tone={c.muted}>spoken by a typical screen reader</Label>
  </>;
}

function DialogFocus() {
  return <>
    <Button x={8} y={22} w={122} focus>Open details</Button>
    <Screen x={168} y={14} w={224} h={166} title="North 07 details"><Lines x={182} y={66} anchor="start" gap={19} halo="none" weight={500} lines={['Last seen 09:01 UTC', 'Age 180 s']} />
      <Button x={184} y={128} w={84} focus>History</Button><Button x={290} y={128} w={84}>Close</Button></Screen>
    <Arrow x1={138} y1={37} x2={186} y2={118} color={tone.person} /><Step x={150} y={78} n={1} />
    <Arrow x1={274} y1={138} x2={286} y2={138} color={tone.person} /><path d="M332 160V172H226V166" fill="none" stroke={tone.person} strokeWidth="2" /><Arrow x1={226} y1={172} x2={226} y2={162} color={tone.person} /><Step x={279} y={172} n={2} />
    <path d="M168 196H70V66" fill="none" stroke={tone.person} strokeWidth="2" strokeDasharray="6 4" /><Arrow x1={70} y1={70} x2={70} y2={58} color={tone.person} /><Step x={70} y={130} n={3} />
    <Label x={176} y={201} anchor="start" size={13}>Escape or Close leads back</Label>
  </>;
}

function ContrastLine() {
  const x = ratio => 16 + Math.log(ratio) / Math.log(21) * 366;
  const samples = [['#666666', '#222222'], ['#777777', '#ffffff'], ['#767676', '#ffffff'], ['#f5f5f5', '#222222']];
  return <>
    <path d="M16 96H382" stroke={c.axis} strokeWidth="2" />
    <rect x={x(4.5)} y="88" width={x(21) - x(4.5)} height="16" fill={tone.good} fillOpacity=".25" stroke={tone.good} />
    {[1, 3, 4.5, 7, 21].map(ratio => <g key={ratio}><path d={`M${x(ratio)} 90V104`} stroke={ratio === 4.5 ? tone.limit : c.axis} strokeWidth="2" /><Label x={x(ratio)} y={124} size={13} mono weight={500}>{ratio}</Label></g>)}
    {samples.map(([text, surface], index) => {
      const ratio = contrastRatio(text, surface);
      const left = [70, 128, 214, 300][index];
      const below = index === 1 || index === 2;
      const y = below ? 148 : 22;
      return <g key={text}><rect x={left} y={y} width="78" height="28" rx="4" fill={surface} stroke={c.axis} /><text x={left + 39} y={y + 19} textAnchor="middle" fontSize="14" fontWeight="600" fontFamily="var(--font-sans)" fill={text}>Stale</text>
        <path d={below ? `M${x(ratio)} 130L${left + 39} 146` : `M${x(ratio)} 88V72L${left + 39} 52`} fill="none" stroke={c.axis} strokeDasharray="3 3" />
        <Label x={left + 39} y={below ? 194 : 16} size={13} mono>{ratio.toFixed(below ? 3 : 2)}</Label></g>;
    })}
    <Label x={14} y={154} anchor="start" size={13} tone={tone.limit}>limit 4.5</Label><Label x={386} y={150} anchor="end" size={13} tone={tone.good}>passes</Label>
  </>;
}

function HiddenFocus() {
  const page = (x, height, title) => <g>
    <Screen x={x} y={32} w={180} h={172} title={title}><Field x={x + 12} y={80} w={156} name="Note" value="Feed is stale" /><Button x={x + 12} y={130} w={92} focus>Submit</Button></Screen>
    <rect x={x + 1} y={203 - height} width="178" height={height} fill={c.surface} stroke={c.axis} /><rect x={x + 1} y={203 - height} width="178" height={height} fill={tone.rest} fillOpacity=".25" /><Label x={x + (height > 50 ? 144 : 90)} y={203 - height / 2 + 5} size={13} halo="none">3 alerts</Label>
    {height > 50 && <rect x={x + 7} y="125" width="102" height="40" rx="9" fill="none" stroke={tone.person} strokeWidth="1.6" strokeDasharray="3 4" />}
  </g>;
  return <>
    <Heading y={20} tone={tone.stop}>Focus is under the panel</Heading><Heading x={212} y={20} tone={tone.good}>Focus can be seen</Heading>
    {page(8, 84, 'Handoff')}{page(212, 32, 'Handoff')}
    <Label x={98} y={226} size={13} weight={500}>fails 2.4.11 at level AA</Label><Label x={302} y={226} size={13} weight={500}>the panel is shorter</Label>
  </>;
}

export default {
  'ux-design-systems-tokens': [188, TokenChain],
  'role-or-copy': [208, RoleOrCopy],
  'badge-states': [200, BadgeStates],
  'fidelity': [204, Fidelity],
  'ux-wireframing-prototyping-figma': [252, Storyboard],
  'long-name': [206, LongName],
  'built-in': [228, BuiltIn],
  'ux-accessibility-wcag-audit': [212, DialogFocus],
  'contrast-line': [204, ContrastLine],
  'hidden-focus': [236, HiddenFocus],
};
