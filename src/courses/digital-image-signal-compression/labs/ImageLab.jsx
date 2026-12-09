import React, { useMemo, useState } from 'react';
import { Axes, Colorbar, Legend, Metrics, Raster, Slider, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import { compressImage, imageNames, imageSize, makeImage, pointSourceAperture, pointSourceRegion, quantisationSteps } from './image-model.js';
import './compression-labs.css';

const modes = ['Cosine blocks', 'Haar blocks'];
const grayscale = [[0, 0, 0], [255, 255, 255]];
const errorPalette = [[0, 33, 78], [71, 90, 111], [145, 140, 120], [218, 198, 104], [255, 233, 69]];
const primary = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';
const warning = 'var(--chart-warning)';
const bitrate = value => value.toFixed(2);
const psnr = value => value === null ? 'Exact' : `${value.toFixed(2)} dB`;
const rowValues = (pixels, row) => pixels.slice(row * imageSize, (row + 1) * imageSize);
const columns = [0, 4, 8, 12, 16, 20, 24, 28, 31];
const pointList = (values, x, y) => values.map((value, i) => `${x(i)},${y(value)}`).join(' ');

function Image({ label, values, row, showAperture = false, error = false }) {
  const palette = error ? errorPalette : grayscale;
  const scale = error ? 48 : 255;
  return <div className="compression-image">
    <Raster width={imageSize} height={imageSize} label={label}
      draw={(x, y) => interpolatePalette(palette, values[y * imageSize + x] / scale)}>
      <svg className="compression-scanline" viewBox={`0 0 ${imageSize} ${imageSize}`} aria-hidden="true">
        <path d={`M0 ${row + .5}H${imageSize}`} stroke="black" vectorEffect="non-scaling-stroke" />
        <path d={`M0 ${row + .5}H${imageSize}`} stroke="white" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        {showAperture && <circle cx={pointSourceRegion.column + .5} cy={pointSourceRegion.row + .5}
          r={pointSourceRegion.radius} fill="none" stroke="white" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />}
      </svg>
      <figcaption>{label}</figcaption>
    </Raster>
    {error && <Colorbar palette={errorPalette} labels={['0', '24', '48+ levels']} />}
  </div>;
}

export default function ImageLab({ initialImage = 'Fine detail', initialStep = 12 }) {
  const [image, setImage] = useState(initialImage);
  const [stepIndex, setStepIndex] = useState(quantisationSteps.indexOf(initialStep));
  const [mode, setMode] = useState(modes[0]);
  const [row, setRow] = useState(16);
  const original = useMemo(() => makeImage(image), [image]);
  const curves = useMemo(() => modes.map(transform => quantisationSteps.map(step => compressImage(original, step, transform))), [original]);
  const result = curves[modes.indexOf(mode)][stepIndex];
  const originalRow = rowValues(original, row);
  const decodedRow = rowValues(result.pixels, row);
  const referenceAperture = image === 'Faint point source' ? pointSourceAperture(original) : null;
  const apertureShift = referenceAperture === null ? null : 100 * (pointSourceAperture(result.pixels) / referenceAperture - 1);
  return <div className="compression-lab">
    <div className="compression-controls">
      <label className="lab-control">Synthetic image
        <select value={image} onChange={event => setImage(event.target.value)}>
          {imageNames.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="lab-control">Block transform
        <select value={mode} onChange={event => setMode(event.target.value)}>
          {modes.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <Slider name="Quantisation step" min={0} max={quantisationSteps.length - 1} value={stepIndex}
        format={index => `${quantisationSteps[index]} coefficient levels`} onChange={setStepIndex} />
      <Slider name="Scanline row" min={0} max={imageSize - 1} value={row} format={index => `Row ${index}`} onChange={setRow} />
    </div>
    <Metrics items={[
      ['Stored size', `${result.bytes.length} bytes`], ['Rate', `${bitrate(result.bpp)} bits/pixel`],
      ['Peak signal-to-noise ratio', psnr(result.psnr)], ['Maximum pixel error', `${result.maxError} levels`],
      ...(apertureShift === null ? [] : [['Point-source aperture change', `${apertureShift.toFixed(1)}%`]]),
    ]} />
    {apertureShift !== null && <p>The dotted aperture sums each reading above the known background within {pointSourceRegion.radius} pixels of column {pointSourceRegion.column}, row {pointSourceRegion.row}. The percentage is relative to the same region in the original and uses uncalibrated levels.</p>}
    <div className="compression-images">
      <Image label="Original (0–255 levels)" values={original} row={row} showAperture={apertureShift !== null} />
      <Image label="Reconstruction (0–255 levels)" values={result.pixels} row={row} showAperture={apertureShift !== null} />
      <Image label="Absolute error (0–48+ levels)" values={result.errors.map(Math.abs)} row={row} error />
    </div>
    <Legend items={[['Original (solid)', secondary], ['Reconstruction (dashed)', primary]]} />
    <Axes responsive label={`Scanline at row ${row}, original and reconstructed pixel levels`}
      xLabel="Pixel column" yLabel="Grey level" xDomain={[0, imageSize - 1]} yDomain={[0, 255]}
      xTicks={columns} compactXTicks={[0, 8, 16, 24, 31]} yTicks={[0, 64, 128, 192, 255]}>
      {(x, y) => <>
        <polyline fill="none" stroke={secondary} strokeWidth="2" points={pointList(originalRow, x, y)} />
        <polyline fill="none" stroke={primary} strokeWidth="2" strokeDasharray="5 4" points={pointList(decodedRow, x, y)} />
      </>}
    </Axes>
    <Legend items={[['Cosine (circles)', primary], ['Haar (squares)', secondary], ['Selected setting (outlined)', warning]]} />
    <Axes responsive label="Rate and root mean square error for each tested quantisation step"
      xLabel="Stored bits per pixel" yLabel="RMSE (levels)" xDomain={[0, 10]} yDomain={[0, 12]}
      xTicks={[0, 2, 4, 6, 8, 10]} compactXTicks={[0, 2, 6, 10]} yTicks={[0, 3, 6, 9, 12]}>
      {(x, y) => <>
        {curves.map((points, curve) => <g key={modes[curve]}>
          <polyline fill="none" stroke={curve ? secondary : primary} strokeWidth="2" strokeDasharray={curve ? '5 4' : undefined}
            points={points.map(point => `${x(point.bpp)},${y(Math.sqrt(point.mse))}`).join(' ')} />
          {points.map((point, i) => {
            const centreX = x(point.bpp);
            const centreY = y(Math.sqrt(point.mse));
            return curve ? <rect key={i} x={centreX - 3} y={centreY - 3} width="6" height="6" fill={secondary} />
              : <circle key={i} cx={centreX} cy={centreY} r="3" fill={primary} />;
          })}
        </g>)}
        <circle cx={x(result.bpp)} cy={y(Math.sqrt(result.mse))} r="7" fill="none" stroke={warning} strokeWidth="2" />
      </>}
    </Axes>
    <details>
      <summary>Inspect the row and rate–distortion data</summary>
      <div className="compression-table" tabIndex={0} role="region" aria-label="Scanline values and rate–distortion tables">
        <table><caption>Row {row} · grey levels</caption>
          <thead><tr><th scope="col">Column</th><th scope="col">Original</th><th scope="col">Decoded</th><th scope="col">Error</th></tr></thead>
          <tbody>{originalRow.map((value, i) => <tr key={i}><th scope="row">{i}</th><td>{value}</td>
            <td>{decodedRow[i]}</td><td>{decodedRow[i] - value}</td></tr>)}</tbody>
        </table>
        {curves.map((points, curve) => <table key={modes[curve]}><caption>{modes[curve]} · tested steps</caption>
          <thead><tr><th scope="col">Step</th><th scope="col">Bytes</th><th scope="col">Bits/pixel</th><th scope="col">Max error (levels)</th><th scope="col">RMSE (levels)</th><th scope="col">Peak SNR</th></tr></thead>
          <tbody>{points.map((point, i) => <tr key={i}><th scope="row">{quantisationSteps[i]}</th>
            <td>{point.bytes.length}</td><td>{bitrate(point.bpp)}</td><td>{point.maxError}</td>
            <td>{Math.sqrt(point.mse).toFixed(2)}</td><td>{psnr(point.psnr)}</td></tr>)}</tbody>
        </table>)}
      </div>
    </details>
    <p>The educational stream includes a four-byte header. It scans each 8 × 8 block in zigzag order, then stores variable-length signed indices and zero runs. Both transforms use that same stream layout. The curves apply only to these images and this encoder.</p>
  </div>;
}
