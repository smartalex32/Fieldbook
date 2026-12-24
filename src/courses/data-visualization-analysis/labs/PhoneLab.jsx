import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { dashboardLayout, designButton, deskWidth } from './delivery-models.js';

const trend = [0.2, 0.35, 0.5, 0.8, 0.7, 0.45];
const cloud = [[0.1, 0.2], [0.25, 0.35], [0.4, 0.3], [0.5, 0.55], [0.7, 0.7], [0.85, 0.8]];

function Panel({ kind, x, y, w, h }) {
  const px = share => x + w * (0.06 + 0.88 * share);
  const py = share => y + h * (0.92 - 0.84 * share);
  return <g><rect x={x} y={y} width={w} height={h} rx="2" fill={c.plot} stroke={c.axis} strokeWidth="1.2" />
    {kind === 0 && <><rect x={px(0.4)} y={y} width={w * 0.35} height={h} fill={tone.limit} fillOpacity=".3" /><path d={'M' + trend.map((value, index) => `${px(index / 5)} ${py(value)}`).join('L')} fill="none" stroke={tone.data} strokeWidth="2" /></>}
    {kind === 1 && cloud.map(([a, b]) => <circle key={a} cx={px(a)} cy={py(b)} r="2.6" fill={b > 0.5 ? tone.limit : tone.data} />)}
    {kind === 2 && [0.2, 0.5, 0.8].map(row => <path key={row} d={`M${px(0)} ${y + h * row}H${px(row === 0.5 ? 0.7 : 0.9)}`} stroke={c.muted} strokeWidth="1.8" />)}
  </g>;
}

function ScreenDrawing({ width: screen, layout }) {
  return <Drawing height={width => 760 * (width - 16) / deskWidth + 16} maxWidth={480} label={`A screen ${screen} pixels wide with a trend, a scatter plot and a details list.${layout.overflow ? ` ${layout.overflow} pixels of the page lie outside it.` : ''}`}>
    {(width, height) => {
      const scale = (width - 16) / deskWidth;
      const right = 8 + screen * scale;
      return <>{layout.panels.map((panel, index) => { const [x, y, w, h] = panel.map(value => value * scale); return <Panel key={index} kind={index} x={8 + x} y={8 + y} w={w} h={h} />; })}
        {layout.overflow > 0 && <rect x={right} y="4" width={width - 4 - right} height={height - 8} fill={tone.stop} fillOpacity=".28" />}
        <rect x="8" y="8" width={screen * scale} height={height - 16} rx="6" fill="none" stroke={c.ink} strokeWidth="2.6" /></>;
    }}
  </Drawing>;
}

const px = value => (Math.round(value * 10) / 10) + ' px';

export default function PhoneLab() {
  const [screen, setScreen] = useState(320);
  const [method, setMethod] = useState('shrink');
  const layout = dashboardLayout(screen, method);
  const small = layout.textPx < 12;
  const stacked = method === 'rearrange' && layout.panels[0][0] === layout.panels[1][0];
  const problem = small || layout.overflow > 0;
  return <Bench>
    <PlotStage formula={`the whole page on a ${screen} px screen`} status={layout.overflow ? 'must scroll sideways' : small ? 'too small to read' : 'fits and is readable'} tone={problem ? 'danger' : 'success'}>
      <ScreenDrawing width={screen} layout={layout} />
    </PlotStage>
    <StagePair>
      <PlotStage formula="its text at real size" status={px(layout.textPx)}>
        <p style={{ margin: 0, padding: '0 1rem', blockSize: '4.5rem', display: 'grid', placeContent: 'center', fontSize: layout.textPx, color: c.ink }}>Station R2, hour 4: 25 °C</p>
      </PlotStage>
      <PlotStage formula="its button and a fingertip" status={px(layout.buttonPx)}>
        <Drawing height={72} maxWidth={300} label={`The button is ${px(layout.buttonPx)} high. A fingertip needs about ${designButton} pixels.`}>
          {width => <><rect x={width / 2 - layout.buttonPx * 1.1} y={36 - layout.buttonPx / 2} width={layout.buttonPx * 2.2} height={layout.buttonPx} rx={layout.buttonPx / 6} fill={tone.data} fillOpacity=".35" stroke={tone.data} strokeWidth="1.6" /><circle cx={width / 2} cy="36" r={designButton / 2} fill="none" stroke={c.ink} strokeWidth="1.8" strokeDasharray="4 3" /></>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Show the desk dashboard on another screen">
      <Slider name="Screen width" min={320} max={1200} step={40} value={screen} format={value => value + ' px'} onChange={setScreen} />
      <Segmented label="Method" value={method} onChange={setMethod} options={[['shrink', 'Shrink'], ['cut', 'Cut off'], ['rearrange', 'Rearrange']]} />
    </ControlGroup>
    <Result items={[['Text size', px(layout.textPx)], ['Button height', px(layout.buttonPx)], ['Hidden to the right', layout.overflow + ' px']]}>
      {screen === deskWidth ? 'This is the screen the page was designed for. All three methods look the same here.'
        : method === 'shrink' ? small ? 'Everything is on the screen, but the text and the button are too small to use.' : `A little smaller, but still readable. ${layout.buttonPx < designButton ? 'The button is already smaller than a fingertip. ' : ''}Shrinking only works while the screen is nearly as wide as the design.`
          : method === 'cut' ? `Text and buttons keep their size, but ${layout.overflow} px of the page are off the screen. The reader has to push it sideways and loses the comparison.`
            : stacked ? 'The panels stand below each other in the order of reading. Text and buttons keep their size, and the selected hours are still marked.' : 'There is room for two panels side by side. They become narrower while text and buttons keep their size.'}
    </Result>
  </Bench>;
}
