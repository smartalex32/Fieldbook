import React, { useState } from 'react';
import { Colorbar, interpolatePalette, Metrics, Raster } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Range, SEQUENTIAL, Select, Toggle } from './LabParts.jsx';
import { fixed } from './models/common.js';
import { FLOOD_HEIGHT, FLOOD_WIDTH, floodScene, MINIMUM_DROP_DB, SCENE_ZONES } from './models/scattering.js';

const cells = FLOOD_WIDTH * FLOOD_HEIGHT;

export default function Optical({ initialView = 'flood' }) {
  const [view, setView] = useState(initialView);
  const [cloud, setCloud] = useState(0);
  const [night, setNight] = useState(false);
  const [wind, setWind] = useState(0);
  const [vegetation, setVegetation] = useState(35);
  const [threshold, setThreshold] = useState(-17);
  const [outline, setOutline] = useState(true);
  const scene = floodScene({ cloud, night, wind: wind / 100, vegetation: vegetation / 100, threshold });
  const at = (col, row) => scene.values[row * FLOOD_WIDTH + col];
  const sensors = view === 'sensors';
  const drawRadar = (after, col, row) => {
    const pixel = at(col, row);
    if (pixel.shadow) return (col + row) % 3 === 0 ? [171, 171, 171] : [35, 35, 35];
    if (after && outline && pixel.detected && (col + row) % 3 === 0) return [227, 237, 244];
    return interpolatePalette(SEQUENTIAL, ((after ? pixel.afterDb : pixel.beforeDb) + 30) / 32);
  };
  return <Lab frame="Shared 64 × 48 local grid · level reference surface · c = 299,792,458 m/s"
    assumptions="Synthetic watershed with known flood cells and a dry harvested patch whose radar return falls after the first observation. This experiment has no Sentinel-1 pixels. The radar change rule uses after-event darkness and a minimum 5 dB drop and excludes permanent water and shadow. Optical sightings require illumination, cloud clearance and unobscured water. The fixture illustrates mechanisms instead of predicting measured backscatter or flooded area.">
    <div className="sar-controls">
      <Select name="Scene view" value={view} onChange={setView} options={[['flood', 'Before and after radar'], ['sensors', 'After-event radar and optical']]} />
      <Range name="Radar darkness threshold" min={-28} max={-8} value={threshold} unit="dB" onChange={setThreshold} />
      <Range name="Wind roughening" min={0} max={100} step={5} unit="%" value={wind} onChange={setWind} />
      <Range name="Flooded woodland double bounce" min={0} max={100} step={5} unit="%" value={vegetation} onChange={setVegetation} />
      <Toggle name="Stipple the radar detections" value={outline} onChange={setOutline} />
      {sensors && <>
        <Range name="Optical cloud coverage" min={0} max={100} step={5} unit="%" value={cloud} onChange={setCloud} />
        <Toggle name="Night, no reflected sunlight" value={night} onChange={setNight} />
      </>}
    </div>
    <div className="sar-panels">
      <div>
        <p className="sar-legend">{sensors ? 'After · optical' : 'Before · radar'}</p>
        <Raster label={sensors ? 'Synthetic optical image, with cloud and darkness controlled above' : 'Synthetic radar power before flooding'}
          width={FLOOD_WIDTH} height={FLOOD_HEIGHT} draw={(col, row) => sensors ? at(col, row).optical : drawRadar(false, col, row)} />
      </div>
      <div>
        <p className="sar-legend">After · radar</p>
        <Raster label="Synthetic radar power after flooding with stippled detections and striped shadow"
          width={FLOOD_WIDTH} height={FLOOD_HEIGHT} draw={(col, row) => drawRadar(true, col, row)}>
          <Colorbar palette={SEQUENTIAL} labels={['−30 dB', '−14 dB', '+2 dB']} />
        </Raster>
      </div>
    </div>
    <p className="sar-legend">Zones left to right · {SCENE_ZONES.join(', ')}. Radar shadow is striped. {outline ? 'Radar detections are stippled.' : 'Radar detection overlay is hidden.'}</p>
    <Metrics items={[
      ['Radar flood detections', scene.hits + scene.extras + ' cells'],
      ['Detected / missed true flood', scene.hits + ' / ' + scene.misses],
      ['Extra radar detections', scene.extras + ' cells'],
      ['Minimum drop', MINIMUM_DROP_DB + ' dB'],
      ...(sensors ? [
        ['Optical flood sightings', scene.optDetections + ' cells'],
        ['Usable optical coverage', fixed(scene.visible / cells * 100, 1) + '%'],
        ['Joint observation', fixed(scene.jointlyObserved / cells * 100, 1) + '%'],
      ] : []),
    ]} />
    <DataTable name="sample scene cells" headers={['Cell (col, row)', 'Cover', 'Before (dB)', 'After (dB)', 'Flood state', 'Radar rule', ...(sensors ? ['Optical sighting'] : [])]}
      rows={[[8, 24], [20, 24], [40, 24], [49, 24], [57, 10]].map(([col, row]) => {
        const pixel = at(col, row);
        return [
          `${col}, ${row}`, SCENE_ZONES[pixel.zone],
          pixel.shadow ? '—' : fixed(pixel.beforeDb, 2), pixel.shadow ? '—' : fixed(pixel.afterDb, 2),
          pixel.water ? 'Permanent water' : pixel.flooded ? 'Flood' : 'Dry',
          pixel.shadow ? 'Unobserved' : pixel.water ? 'Excluded' : pixel.detected ? 'Detected' : 'No detection',
          ...(sensors ? [!pixel.opticalValid ? 'Cloud or dark' : pixel.opticalDetected ? 'Visible water' : 'No flood sighting'] : []),
        ];
      })} />
  </Lab>;
}
