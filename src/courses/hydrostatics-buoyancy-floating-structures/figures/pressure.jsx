import React from 'react';
import { panelDefaults, pressurePanel } from '../labs/models.js';
import { Box, c, Dot, Label, Line, Pair, Push, Water } from './parts.jsx';

const panel = pressurePanel(panelDefaults);

function Windows() {
  return <>
    <Water y={36} h={178} w={213} />
    <Label x={86} y={24}>Fresh water</Label>
    <Line d="M227 16V214" width={6} />
    {[1, 2].map(depth => {
      const y = 36 + 70 * depth;
      return <g key={depth}>
        <Box x={220} y={y - 19} w={14} h={38} color={c.ink} fill={c.plot} opacity={1} />
        <Line d={`M26 ${y}H95`} dash="3 4" />
        <Label x={58} y={y - 8}>{depth} m</Label>
        <Push x={220 - depth * 52} y={y} dx={52 * depth} />
        <Label x={311} y={y + 5}>{(panel.bottomPressure * depth / 2000).toFixed(2)} kPa</Label>
      </g>;
    })}
  </>;
}

function Panes() {
  return <Pair>{i => <>
    <Label x={0} y={23}>{i ? '0.2' : '0.1'} m²</Label>
    <Water x={-90} y={44} w={180} h={118} />
    <Box x={-36 * (1+i)} y={85} w={72 * (1+i)} h={54} color={c.ink} fill={c.primary} />
    <Line d="M-87 112H87" dash="4 4" />
    <Dot x={0} y={112} />
    <Label x={0} y={70}>1 m deep</Label>
    <Label x={0} y={190}>{(0.981 * (i+1)).toFixed(3)} kN</Label>
  </>}</Pair>;
}

function Depth() {
  return <>
    <Water y={40} h={166} />
    <Label x={84} y={25}>Surface</Label>
    <Line d="M72 40V180H314.49" dash="5 4" />
    <Line d="M72 40L314.49 180" color={c.secondary} width={4} />
    <Line d="M72 164h16v16M128 40A56 56 0 0 1 120.5 68" />
    <Label x={151} y={70}>30°</Label><Label x={41} y={115}>2 m</Label>
    <Label x={244} y={96}>4 m cable</Label>
    <Dot x={314.49} y={180} r={8} /><Label x={337} y={149}>Probe</Label>
  </>;
}

function Tube() {
  return <>
    <Line d="M85 45V172A77 47 0 0 0 239 172V45M115 45V172A47 17 0 0 0 209 172V45" />
    <path d="M100 151V172A62 32 0 0 0 224 172V64" stroke={c.primary} strokeWidth="27" opacity=".38" fill="none" />
    <Line d="M85 151h30M209 64h30" color={c.primary} width={3} />
    <Line d="M115 151H313M239 64H313" dash="4 4" />
    <Push x={302} y={64} dy={87} both /><Label x={338} y={113}>2 m</Label>
    <Push x={100} y={62} dy={82} />
    <Label x={88} y={26}>Gas line</Label><Label x={224} y={26}>Open to air</Label>
    <Label x={157} y={250}>Fresh water</Label>
  </>;
}

function Triangle({ hinge = false }) {
  const centre = 40 + panel.pressureDepth * 81;
  return <>
    <Water y={40} h={171} w={191} />
    <Line d="M205 40L65 202H205Z" color={c.cyan} fill={c.cyan} />
    {[1,2,3,4,5,6,7].map(i => <Push key={i} x={205-20*i} y={40+162*i/7} dx={20*i} color={c.cyan} />)}
    <Line d="M205 40V202" width={6} color={c.ink} />
    {hinge ? <>
      <Dot x={205} y={40} r={8} /><Label x={251} y={33}>Hinge</Label>
      <Line d="M220 40H368M205 148H368" dash="4 4" />
      <Push x={357} y={40} dy={108} both color={c.secondary} />
      <Label x={300} y={94}>1⅓ m</Label>
      <Line d="M205 121h31" dash="3 4" /><Label x={292} y={126}>Midpoint</Label>
      <Push x={205} y={centre} dx={116} /><Label x={270} y={177}>19.62 kN</Label>
    </> : <>
      <Label x={68} y={25}>0 kPa</Label>
      <Label x={301} y={97}>2 m tall</Label><Label x={301} y={123}>1 m wide</Label>
      <Label x={135} y={239}>19.62 kPa at bottom</Label>
    </>}
  </>;
}

function Slope() {
  return <>
    <Line d="M14 30H83V115L230.22 200H386V260H14Z" color={c.axis} fill={c.primary} opacity={0.10} />
    <Line d="M83 30H344" dash="5 5" color={c.primary}/>
    <Label x={209} y={24}>Water level</Label>
    <Line d="M14 30H83" color={c.primary} width={3}/>
    {[0.15, 0.39, 0.63, 0.87].map(t => {
      // Wet side below the slope, as in the pressure bench.
      const length = 34 * (1 + t);
      const dx = length / 2;
      const dy = -length * Math.cos(Math.PI / 6);
      return <Push key={t} x={83 + 147.22*t - dx} y={115 + 85*t - dy} dx={dx} dy={dy} color={c.cyan}/>;
    })}
    <Label x={57} y={220}>Water</Label><Label x={193} y={73}>Air</Label>
    <Line d="M83 30V115H327M157 115A74 74 0 0 1 147.09 152" dash="4 4" />
    <Line d="M83 115L230.22 200" width={6} color={c.ink} />
    <Label x={48} y={79}>1 m</Label><Label x={185} y={143}>30°</Label>
    <Label x={287} y={232}>2 m hatch</Label>
    <Line d="M156.61 157.5H344V30" color={c.secondary} dash="5 4" />
    <Label x={292} y={82}>1.50 m</Label>
    <Dot x={156.61} y={157.5} /><Label x={305} y={183}>Mid-depth</Label>
  </>;
}

function Centres() {
  return <Pair>{i => {
    const r = pressurePanel({...panelDefaults,topDepth:i*3});
    const top = 15 - r.topPressure / 490.5;
    const bottom = 15 - r.bottomPressure / 490.5;
    const y = 43 + r.pressureAlongFace * 72;
    return <>
      <Label x={0} y={23}>Top at {i*3} m</Label>
      <Line d={`M15 43H${top}L${bottom} 187H15Z`} fill={c.cyan} color={c.cyan} />
      <Line d="M15 43V187" width={4} />
      <Line d="M-23 115H76" dash="4 4" />
      <Box x={-28} y={110} w={10} h={10} color={c.ink} />
      <Push x={15} y={y} dx={i ? 68 : 17} /><Dot x={15} y={y} color={c.accent} />
      <Label x={0} y={217}>Gap {(r.pressureDepth-r.centroidDepth).toFixed(3)} m</Label>
    </>;
  }}</Pair>;
}

export default {
  'how-water-pushes': [230, Windows, 'Same pane, twice the depth', 'Measure to the centre of each pane. At 1 m the extra pressure is 9.81 kPa. At 2 m it doubles to 19.62 kPa. Both pushes point straight into the glass.'],
  'pane-area': [207, Panes, 'Twice the glass at the same depth', 'Each pane has its centre 1 m down. Multiply the average pressure of 9.81 kPa by each area. Doubling the width doubles the force from 0.981 to 1.962 kN.'],
  'depth-ruler': [220, Depth, 'Only the vertical drop counts', 'The cable drops half a metre for each metre of its length. Four metres at 30° below horizontal gives 4 × sin(30°) = 2 m of depth and 19.62 kPa above air pressure.'],
  'column-pair': [264, Tube, 'Two water levels measure one pressure difference', 'The gas presses the water down on the left. The extra height on the open side balances that push. Divide 19,620 Pa by 9,810 Pa per metre to recover the 2 m difference.'],
  'loads-on-plane-surfaces': [253, Triangle, 'The lower strips push harder', 'The arrow lengths show pressure. Its average is half the bottom reading. For a face 1 m wide and 2 m tall, the total push is ½ × 19.62 × 2 = 19.62 kN.'],
  'tilt-hatch': [273, Slope, 'A metre along the hatch drops only half a metre', 'Water pushes at right angles to the underside. The top is 1 m down and the midpoint is 1.5 m down. Multiply 9.81 × 1.5 by the full 2 m² of hatch to find 29.43 kN.'],
  'gate-arm': [226, () => <Triangle hinge />, 'One push that gives the same turn', 'For this 2 m gate, put the single force two thirds of the way down. The moment is 19.62 × 4/3 = 26.16 kN·m. A push at the midpoint would give only 19.62 kN·m.'],
  'gate-centres': [234, Centres, 'More uniform pressure brings the force closer to halfway', 'The dashed line marks the middle of each 2 m gate. Lowering the gate adds the same pressure everywhere. The single push moves from 0.333 m below the middle to only 0.083 m below it.'],
};
