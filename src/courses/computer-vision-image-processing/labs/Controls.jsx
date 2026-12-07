import React from 'react';
import { Raster, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import './controls.css';

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control extra-control vision-lab-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

export function PixelSlider(props) {
  return <Slider {...props} format={value => value + ' px'} />;
}

const maskColors = [[21, 30, 34], [236, 238, 225]];
export function GridRaster({ image, label, mask = false }) {
  function draw(col, row) {
    const value = image[row][col];
    if (mask) return maskColors[value];
    return [value, value, value];
  }
  return <div className="vision-lab-raster">
    <Raster width={image[0].length} height={image.length} label={label} draw={draw} />
    <p className="lab-caption">{label}</p>
  </div>;
}

export function decimal(value, unit = '', digits = 2) {
  return value === null ? 'Undefined' : fixed(value, digits) + unit;
}
