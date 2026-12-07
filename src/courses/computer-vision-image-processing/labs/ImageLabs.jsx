import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { GridRaster, PixelSlider, Select, decimal } from './Controls.jsx';
import {
  componentAreas, corruptedPatch, displayStretch, edgeFixture, filterImage, histogram, kernelFixture,
  maskOverlap, morphology, morphologyFixture, segmentationImage, segmentationTruth, sobelMagnitude, thresholdImage,
} from './image-models.js';

const intensityFixture = Array.from({ length: 96 }, (_, i) => {
  if (i < 36) return 30 + i * 2;
  if (i < 80) return 104 + (i - 36) * 2;
  return 222 + (i - 80) * 2;
});
const originalHistogram = histogram(intensityFixture);

export function HistogramLab() {
  const [gain, setGain] = useState(1.5);
  const [blackPoint, setBlackPoint] = useState(30);
  const { output, clippedLow, clippedHigh } = displayStretch(intensityFixture, gain, blackPoint);
  const histograms = [originalHistogram, histogram(output)];
  const maxCount = Math.ceil(Math.max(...histograms.flat()) / 20) * 20;
  const tones = [color.lime, color.teal];
  return <div className="extra-lab">
    <Slider name="Display gain" value={gain} min={0} max={4} step={0.1} onChange={setGain}
      format={value => value.toFixed(1) + '×'} />
    <Slider name="Black point" value={blackPoint} min={0} max={255} onChange={setBlackPoint}
      format={value => value + ' codes'} />
    <Metrics items={[
      ['Samples in each histogram', intensityFixture.length],
      ['Clipped low', clippedLow + ' px'],
      ['Clipped high', clippedHigh + ' px'],
    ]} />
    <Axes responsive label="Paired histogram counts for original and stretched code values"
      xLabel="Intensity code" yLabel="Pixel count" xDomain={[0, 256]} yDomain={[0, maxCount]}
      xTicks={[0, 64, 128, 192, 255]} yTicks={[0, maxCount / 2, maxCount]}>
      {(x, y) => histograms.map((counts, series) => <g key={series} fill={tones[series]}>
        {counts.map((count, index) => {
          const start = 16 * index + 1 + 7 * series;
          return <rect key={index} x={x(start)} y={y(count)} width={x(start + 6) - x(start)} height={y(0) - y(count)} />;
        })}
      </g>)}
    </Axes>
    <Legend items={ [['Original (left bar)', tones[0]], ['Stretched (right bar)', tones[1]]] } />
    <p className="lab-caption">Each bin covers 16 integer codes. The display maps a fixed set of 96 samples and rounds to the nearest byte. Clipping counts use values outside the range before rounding.</p>
  </div>;
}

const noiseModes = [['gaussian', 'Additive Gaussian'], ['impulse', 'Salt-and-pepper impulses']];
export function NoiseLab() {
  const [kind, setKind] = useState('gaussian');
  const [gaussian, setGaussian] = useState(16);
  const [impulse, setImpulse] = useState(16);
  const isGaussian = kind === 'gaussian';
  const { image, mean, median, rmse, changed } = corruptedPatch(kind, isGaussian ? gaussian : impulse);
  return <div className="extra-lab">
    <Select name="Noise mechanism" options={noiseModes} value={kind} onChange={setKind} />
    {isGaussian
      ? <Slider name="Gaussian standard deviation" value={gaussian} min={0} max={50} onChange={setGaussian}
          format={value => value + ' codes RMS'} />
      : <Slider name="Impulse probability" value={impulse} min={0} max={50} onChange={setImpulse}
          format={value => value + '%'} />}
    <GridRaster image={image} label="Corrupted 16 × 12 patch, dark to bright represents 0 to 255 codes" />
    <Metrics items={[
      ['Mean', decimal(mean, ' codes')], ['Median', decimal(median, ' codes')],
      ['Error RMS', decimal(rmse, ' codes')], ['Changed samples', changed + ' px'],
    ]} />
    <p className="lab-caption">The true patch is 128 codes everywhere. A fixed seed gives repeatable draws. Gaussian samples are rounded and clipped to bytes. Impulses replace selected values with 0 or 255.</p>
  </div>;
}

const filterChoices = [
  ['difference', 'Horizontal difference'],
  ['gaussian', 'Gaussian approximation'],
  ['median', '3 × 3 median'],
  ['sharpen', 'Unsharp mask'],
];
export function KernelLab({ initialFilter = 'difference' }) {
  const [kind, setKind] = useState(initialFilter);
  const [border, setBorder] = useState('replicate');
  const [convolution, setConvolution] = useState(false);
  const [col, setCol] = useState(initialFilter === 'difference' ? 6 : 3);
  const output = filterImage(kernelFixture, kind, { convolution, border });
  const inputRow = kernelFixture[4];
  const outputRow = output[4];
  const ticks = [-255, 0, 255, 510];
  const row = (values, x, y) => values.map((value, i) => x(i) + ',' + y(value)).join(' ');
  return <div className="extra-lab">
    <Select name="Filter" options={filterChoices} value={kind} onChange={setKind} />
    {kind !== 'median' && <label className="lab-toggle">
      <input type="checkbox" checked={convolution} onChange={event => setConvolution(event.target.checked)} />
      Flip kernel for convolution
    </label>}
    <Select name="Outside the image" options={ [['replicate', 'Replicate edge'], ['zero', 'Insert zeros']] }
      value={border} onChange={setBorder} />
    <PixelSlider name="Column on row 4" value={col} min={0} max={11} onChange={setCol} />
    <Metrics items={[
      ['Input at selected pixel', inputRow[col] + ' codes'],
      ['Raw output at selected pixel', decimal(outputRow[col], ' codes')],
    ]} />
    <Axes responsive label="Raw intensity and signed filter response at each pixel in row four"
      xLabel="Column (px)" yLabel="Raw response (codes)" xDomain={[0, 11]} yDomain={[-255, 510]}
      xTicks={[0, 3, 6, 9, 11]} yTicks={ticks}>
      {(x, y, top, bottom) => <>
        <line x1={x(col)} x2={x(col)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="3 4" />
        <polyline points={row(inputRow, x, y)} fill="none" stroke={color.lime} strokeWidth="2" />
        <polyline points={row(outputRow, x, y)} fill="none" stroke={color.teal} strokeWidth="2" strokeDasharray="5 3" />
        <circle cx={x(col)} cy={y(outputRow[col])} r="4" fill={color.teal} />
      </>}
    </Axes>
    <Legend items={ [['Input (solid)', color.lime], ['Output (dashed)', color.teal]] } />
    <p className="lab-caption">A bright impulse sits at column 3 on row 4. The step starts at column 6. The Gaussian weights are the outer product of [1, 2, 1] divided by 16. Unsharp output is twice the original minus the smoothed value.</p>
  </div>;
}

const morphologyChoices = [
  ['mask', 'Unprocessed mask'], ['opening', 'Opening'], ['closing', 'Closing'],
];
const gradient = sobelMagnitude(edgeFixture);
export function EdgeMorphLab({ initialMode = 'sobel' }) {
  const [mode, setMode] = useState(initialMode);
  const [cutoff, setCutoff] = useState(320);
  const [connectivity, setConnectivity] = useState('4');
  const sobel = initialMode === 'sobel';
  const mask = sobel ? thresholdImage(gradient, cutoff) : morphology(morphologyFixture, mode);
  const components = componentAreas(mask, Number(connectivity));
  return <div className="extra-lab">
    {sobel
      ? <Slider name="Sobel magnitude cutoff" value={cutoff} min={0} max={600} step={10}
          onChange={setCutoff} format={value => value + ' code-weight units'} />
      : <Select name="Morphology operation" value={mode} onChange={setMode} options={morphologyChoices} />}
    <Select name="Component connectivity" value={connectivity} onChange={setConnectivity}
      options={ [['4', '4 neighbours'], ['8', '8 neighbours']] } />
    <GridRaster image={sobel ? edgeFixture : morphologyFixture} mask={!sobel}
      label={sobel ? 'Input intensity step' : 'Input foreground mask'} />
    <GridRaster image={mask} mask label={sobel ? 'Pixels above the Sobel cutoff' : 'Foreground after the selected operation'} />
    <Metrics items={[
      ['Foreground pixels', mask.flat().reduce((count, value) => count + value, 0) + ' px'],
      ['Connected regions', components.length],
      ['Largest region', Math.max(0, ...components) + ' px'],
    ]} />
    <p className="lab-caption">{sobel
      ? 'Sobel uses unnormalised 3 × 3 weights and a replicated border. The fixture isolates a straight step, before Canny thinning and hysteresis.'
      : 'White marks foreground. The 3 × 3 morphology treats all positions outside the image as background, and connectivity changes region counting only.'}</p>
  </div>;
}

export function SegmentationLab({ initialMethod = 'global', initialOffset = 6 }) {
  const [method, setMethod] = useState(initialMethod);
  const [threshold, setThreshold] = useState(126);
  const [offset, setOffset] = useState(initialOffset);
  const prediction = thresholdImage(segmentationImage, threshold, method, offset);
  const result = maskOverlap(prediction, segmentationTruth);
  return <div className="extra-lab">
    <Select name="Threshold method" value={method} onChange={setMethod}
      options={ [['global', 'Global intensity cutoff'], ['adaptive', 'Local mean plus offset']] } />
    {method === 'global'
      ? <Slider name="Global cutoff" value={threshold} min={0} max={255} onChange={setThreshold}
          format={value => value + ' codes'} />
      : <Slider name="Local mean offset" value={offset} min={-20} max={40} onChange={setOffset}
          format={value => value + ' codes'} />}
    <GridRaster image={segmentationImage} label="Input image with two bright targets and left-to-right illumination gradient" />
    <GridRaster image={segmentationTruth} label="Reference foreground mask" mask />
    <GridRaster image={prediction} label="Predicted foreground mask" mask />
    <Metrics items={[
      ['Intersection over union', decimal(result.iou, '', 3)],
      ['Intersection', result.intersection + ' px'], ['Union', result.union + ' px'],
      ['Extra foreground', result.falsePositive + ' px'], ['Missed foreground', result.falseNegative + ' px'],
    ]} />
    <p className="lab-caption">The reference marks two planted regions. The adaptive rule uses a replicated 5 × 5 mean in floating point. Both rules require intensity strictly above the cutoff.</p>
  </div>;
}
