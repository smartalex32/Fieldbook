import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import {
  advanceColony, createColony, enqueueVisit, loadColony, maxCommandsPerTick, maxSaveCharacters, maxTick, replayFrom, saveColony,
  tickMilliseconds,
} from '../examples/colony.js';
import { measureColony } from '../examples/benchmark.js';
import { cellCoordinates, depot } from '../examples/hex-world.js';
import { Choice, LabControls } from './LabControls.jsx';
import HexMap from './HexMap.jsx';

function newRun(world) {
  return { world, origin: world, log: [], events: [], decisions: [] };
}

function DecisionTrace({ worker, decision, tick }) {
  return <section className="engine-trace">
    <h3>Worker {worker} behaviour tree</h3>
    {decision ? <>
      <p>Tick {tick}. The selector stopped at the first successful sequence.</p>
      <ol>
        {decision.trace.map(branch => <li key={branch.name}>
          <strong>{branch.name}</strong>{branch.passed ? ' succeeded' : ' failed'}
          {branch.outcomes.length > 0 && <ul>
            {branch.outcomes.map(check => <li key={check.label}>{check.label} {check.passed ? 'passed' : 'failed'}</li>)}
          </ul>}
        </li>)}
      </ol>
    </> : <p>Step the colony to see the selector and condition outcomes.</p>}
  </section>;
}

export default function ColonyLab() {
  const [run, setRun] = useState(() => newRun(createColony(7)));
  const [seedInput, setSeedInput] = useState('7');
  const [goal, setGoal] = useState(depot + 1);
  const [worker, setWorker] = useState(0);
  const [saveText, setSaveText] = useState('');
  const [capture, setCapture] = useState(null);
  const [report, setReport] = useState('');
  const [benchmark, setBenchmark] = useState(null);
  const { world, origin, log, events, decisions } = run;
  const options = world.terrain.flatMap((tile, cell) => {
    if (tile.kind === 'water') return [];
    const { q, r } = cellCoordinates(cell);
    return [[cell, 'Tile ' + cell + ' (' + q + ', ' + r + '), ' + tile.kind]];
  });
  const nextTick = world.tick + 1;
  const pending = world.commands.filter(command => command.tick === nextTick);
  const carried = world.agents.reduce((total, agent) => total + agent.cargo, 0);
  const remaining = world.terrain.reduce((total, tile) => total + tile.stock, 0);

  function resetSeed(event) {
    event.preventDefault();
    const seed = Number(seedInput);
    setRun(newRun(createColony(seed)));
    setGoal(depot + 1);
    setReport('Started a new colony with seed ' + seed + '.');
    setBenchmark(null);
  }

  function queueVisit() {
    const sequence = pending.length ? pending.at(-1).sequence + 1 : 0;
    const command = { type: 'visit', tick: nextTick, sequence, agent: worker, cell: goal };
    try {
      setRun({ ...run, world: enqueueVisit(world, command), log: [...log, { queuedAt: world.tick, command }] });
      setReport('Queued Worker ' + worker + ' for tile ' + goal + ' at tick ' + nextTick + '.');
    } catch (error) {
      setReport(error.message);
    }
  }

  function advance(ticks) {
    const next = advanceColony(world, ticks);
    setRun({ ...run, world: next.state, events: next.events, decisions: next.decisions });
    setReport('Advanced to tick ' + next.state.tick + '.');
  }

  function captureSave() {
    const text = saveColony(world);
    setSaveText(text);
    setCapture({ text, origin, log });
    setReport('Captured the world and pending commands at tick ' + world.tick + '.');
  }

  function restoreSave() {
    try {
      const restored = loadColony(saveText);
      const sameCapture = capture?.text === saveText;
      setRun(sameCapture ? { ...newRun(restored), origin: capture.origin, log: capture.log } : newRun(restored));
      setSeedInput(String(restored.seed));
      setGoal(depot + 1);
      setBenchmark(null);
      setReport('Restored tick ' + restored.tick + (sameCapture ? ' with this run’s replay history.' : ' as a new replay starting point.'));
    } catch (error) {
      setReport('Save rejected. ' + error.message);
    }
  }

  function verifyReplay() {
    const replay = replayFrom(origin, log, world.tick);
    const equal = saveColony(replay) === saveColony(world);
    setReport(equal ? 'Replay matches the saved state at tick ' + world.tick + ' using inputs since tick ' + origin.tick + '.'
      : 'Replay diverged from the saved state at tick ' + world.tick + '.');
  }

  return <>
    <LabControls>
      <form className="engine-choice" onSubmit={resetSeed}>
        <label className="engine-choice">
          <span>Colony seed</span>
          <input type="number" min="0" max="4294967295" step="1" required value={seedInput}
            onChange={event => setSeedInput(event.target.value)} />
        </label>
        <button className="button" type="submit">Start seeded colony</button>
      </form>
      <Choice label="Worker" value={worker} onChange={value => setWorker(Number(value))}
        options={world.agents.map(agent => [agent.id, 'Worker ' + agent.id])} />
      <Choice label="Ordered tile" value={goal} options={options} onChange={value => setGoal(Number(value))} />
    </LabControls>
    <div className="engine-actions">
      <button className="button" type="button" onClick={queueVisit}
        disabled={world.tick >= maxTick || pending.length >= maxCommandsPerTick}>Queue visit</button>
      <button className="button" type="button" onClick={() => advance(1)} disabled={world.tick >= maxTick}>Advance one tick</button>
      <button className="button" type="button" onClick={() => advance(6)} disabled={world.tick > maxTick - 6}>Advance six ticks</button>
    </div>
    <HexMap terrain={world.terrain} agents={world.agents} goal={goal} onPick={setGoal} />
    <p>Committed seed {world.seed}. Tap walkable land to choose a tile or use the Ordered tile menu. Queuing sends intent to a future tick. The numbered workers and depot stock draw from committed state.</p>
    <Metrics items={[
      ['Committed tick', world.tick], ['Simulated time', (world.tick * tickMilliseconds / 1000).toFixed(1) + ' s'],
      ['Queued commands', world.commands.length], ['Stored bundles', world.stored],
      ['On patches', remaining], ['Carried', carried], ['Total bundles', remaining + carried + world.stored],
    ]} />
    <ul aria-label="Worker state">
      {world.agents.map(agent => <li key={agent.id}>Worker {agent.id} on tile {agent.cell}, carrying {agent.cargo}.
        {agent.goal !== null && ' Ordered to tile ' + agent.goal + '.'}</li>)}
    </ul>
    <p>Last tick events {events.length ? events.map(event => event.id + ' ' + event.kind + ' by Worker ' + event.agent).join(' · ') : 'none'}.</p>
    <DecisionTrace worker={worker} tick={world.tick} decision={decisions.find(item => item.worker === worker)} />
    <div className="engine-actions">
      <button className="button" type="button" onClick={captureSave}>Capture save</button>
      <button className="button" type="button" onClick={restoreSave} disabled={!saveText}>Restore save</button>
      <button className="button" type="button" onClick={verifyReplay}>Verify replay</button>
      <button className="button" type="button" onClick={() => setBenchmark(measureColony(world.seed))}>Measure 240 ticks</button>
    </div>
    <label className="engine-save">Save data (JSON)
      <textarea rows={3} value={saveText} maxLength={maxSaveCharacters} onChange={event => setSaveText(event.target.value)} />
    </label>
    <p role="status">{report}</p>
    {benchmark && <p role="status">
      Measured on this device from seed {world.seed}. Run means {benchmark.means.map(v => v.toFixed(3)).join(', ')} ms/tick.
      Median of three means {benchmark.medianPerTick.toFixed(3)} ms/tick for {benchmark.ticksPerRun} ticks per run.
      {' '}{benchmark.medianPerTick <= 1 ? 'Within' : 'Above'} the illustrative 1 ms/tick target.
    </p>}
    <p>The model uses three workers, 49 tiles and 100 ms ticks. Workers may share tiles. Paths use uniform costs and ID order resolves competing bundle claims. The measurement warms up once, starts each timed run fresh and excludes map generation and drawing. It does not measure frame rate.</p>
  </>;
}
