import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './diagrams.js';
import {
  Journey,
  Slow,
  Pool,
  Gauge,
  Reset,
  Series,
  Buffered,
  Parent,
  Join,
  Tail,
  Differences,
  Hidden,
  Nested,
  Parallel,
  Shifted,
} from './figures/signals.jsx';
import { Pipeline, BufferPlot, Bias, Sources, Absent, Retention } from './figures/collection.jsx';
import {
  Shift,
  Diagnosis,
  Fraction,
  Qualify,
  Budget,
  Rolling,
  Pace,
  Uneven,
  NestedBurn,
} from './figures/levels.jsx';
import {
  Waiting,
  Retry,
  Steady,
  Useful,
  Shared,
  Degraded,
  Recovery,
  ReplayPoint,
  RestoreCheck,
} from './figures/operations.jsx';
import {
  Matched,
  Gap,
  Same,
  Warm,
  Blind,
  Controlled,
  BrowserShift,
  Heap,
  Timeout,
  Throttle,
  Peak,
  OfflineGap,
  Volume,
  Offer,
  Five,
  FastErrors,
} from './figures/diagnosis.jsx';

const figures = {
  'observe-a-service': [Journey, 252],
  'one-slow-reading': [Slow, 195],
  'idle-queue': [Pool, 205],
  'signed-gauge': [Gauge, 191],
  'reset-trace': [Reset, 240],
  'label-lattice': [Series, 225],
  'buffered-log': [Buffered, 142],
  'parent-change': [Parent, 330],
  'join-record': [Join, 181],
  'ranked-tail': [Tail, 241],
  'bucket-differences': [Differences, 207],
  'hidden-threshold': [Hidden, 228],
  'nested-lookup': [Nested, 220],
  'parallel-finish': [Parallel, 262],
  'shifted-join': [Shifted, 262],
  'collect-and-sample': [Pipeline, 263],
  'export-fill': [BufferPlot, 271],
  'selection-bias': [Bias, 187],
  'pooled-latency': [Sources, 166],
  'absent-rate': [Absent, 230],
  'raw-retention': [Retention, 241],
  'interrupted-shift': [Shift, 204],
  'clock-endpoints': [Diagnosis, 170],
  'cycle-fraction': [Fraction, 242],
  'qualifying-events': [Qualify, 200],
  'budget-ledger': [Budget, 197],
  'rolling-edge': [Rolling, 167],
  'budget-pace': [Pace, 201],
  'uneven-demand': [Uneven, 180],
  'nested-burn': [NestedBurn, 221],
  'waiting-room': [Waiting, 214],
  'retry-wave': [Retry, 214],
  'stable-work': [Steady, 241],
  'useful-throughput': [Useful, 241],
  'shared-limit': [Shared, 242],
  'degraded-screen': [Degraded, 215],
  'recovery-and-backups': [Recovery, 233],
  'replay-point': [ReplayPoint, 242],
  'restore-check': [RestoreCheck, 240],
  'matched-slices': [Matched, 259],
  'handler-gap': [Gap, 278],
  'same-latency': [Same, 308],
  'warm-reader': [Warm, 228],
  'blind-session': [Blind, 149],
  'controlled-fault': [Controlled, 383],
  'browser-shift': [BrowserShift, 247],
  'post-collection': [Heap, 321],
  'timeout-track': [Timeout, 148],
  'throttled-periods': [Throttle, 214],
  'task-peak': [Peak, 201],
  'offline-gap': [OfflineGap, 215],
  'buffer-volume': [Volume, 241],
  'fixed-offer': [Offer, 205],
  'five-causes': [Five, 575],
  'fast-errors': [FastErrors, 266],
};

export default function Illustration({ lesson, figure = lesson.primaryFigure ?? lesson.id }) {
  const [Drawing, height] = figures[figure];
  const { title, caption } = diagrams[figure];
  return (
    <StaticFigure fitPhone title={title} caption={caption} viewBox={`0 0 400 ${height}`}>
      <Drawing />
    </StaticFigure>
  );
}
