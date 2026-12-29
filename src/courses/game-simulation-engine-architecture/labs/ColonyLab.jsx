import React, { useState } from 'react';
import {
  advanceColony, createColony, enqueueVisit, loadColony, maxCommandsPerTick, maxSaveCharacters, maxTick, replayFrom, saveColony,
  tickMilliseconds,
} from '../examples/colony.js';
import { measureColony } from '../examples/benchmark.js';
import { cellCoordinates, depot, findRoute } from '../examples/hex-world.js';
import { ground, hexCentre, hexCorners, HexPath, HexTiles, Pawn, tone } from '../parts.jsx';
import { Bench, ControlGroup, Drawing, Legend, PlotStage, Select } from './bench.jsx';

function newRun(world) {
  return { world, origin: world, log: [], events: [], decisions: [] };
}

/** Checks of the chosen worker in the last tick. The first group whose checks all pass decides. */
function DecisionTrace({ worker, decision, tick }) {
  return <section className="engine-trace">
    <h3>Worker {worker} behaviour tree</h3>
    {decision ? <>
      <p>Tick {tick}. The selector stopped at the first group that passed.</p>
      <ol>
        {decision.trace.map(branch => <li key={branch.name}>
          <strong>{branch.name}</strong>{branch.passed ? ' passed and was carried out' : ' failed'}
          {branch.outcomes.length > 0 && <ul>
            {branch.outcomes.map(check => <li key={check.label}>{check.label}: {check.passed ? 'yes' : 'no'}</li>)}
          </ul>}
        </li>)}
      </ol>
    </> : <p>Advance one tick to see which checks the worker made.</p>}
  </section>;
}

function Habitat({ world, goal, onPick }) {
  const described = world.agents.map(agent => `Worker ${agent.id} is on tile ${agent.cell}${agent.cargo ? ' with a bundle' : ''}.`).join(' ');
  const radius = width => Math.min(24, (width - 8) / 17.6);
  return <Drawing height={width => radius(width) * 11.4 + 14} maxWidth={640} label={`Map of Reedbank at tick ${world.tick}. ${described} The chosen tile is ${goal}.`}>
    {width => {
      const r = radius(width);
      const map = { x: (width - 17.4 * r) / 2 + r, y: r + 5, r };
      return <><HexTiles terrain={world.terrain} {...map} pick={onPick} />
        <polygon points={hexCorners(hexCentre(goal, map), r - 1.8).map(p => p.map(value => value.toFixed(1)).join(',')).join(' ')} fill="none" stroke="#5b2a86" strokeWidth="3" pointerEvents="none" />
        {world.agents.filter(agent => agent.goal !== null && agent.goal !== agent.cell).map(agent => <HexPath key={agent.id} cells={findRoute(world.terrain, agent.cell, cell => cell === agent.goal).path} map={map} tone={tone.ask} />)}
        {world.agents.map(agent => {
          const [x, y] = hexCentre(agent.cell, map);
          const sharing = world.agents.filter(other => other.cell === agent.cell);
          const place = sharing.indexOf(agent);
          // Three in a row are wider than a tile, so they form a triangle on it, clear of the number on a reed tile.
          const [dx, dy] = sharing.length === 3 ? [[0, -9], [-8, 4.5], [8, 4.5]][place].map((value, axis) => axis && world.terrain[agent.cell].kind === 'reed' ? value - 8 : value) : [(place - (sharing.length - 1) / 2) * 17, -r * 0.62];
          return <Pawn key={agent.id} x={x + dx} y={y + dy} id={agent.id} r={7.5} filled={agent.cargo > 0} />;
        })}
        {world.terrain.map((tile, cell) => tile.kind === 'reed' && <text key={cell} x={hexCentre(cell, map)[0]} y={hexCentre(cell, map)[1] + r * 0.5 + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="var(--font-sans)" fill="#23211a" stroke={ground.reed} strokeWidth="5" strokeLinejoin="round" paintOrder="stroke" pointerEvents="none">{tile.stock}</text>)}</>;
    }}
  </Drawing>;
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

  const total = remaining + carried + world.stored;
  return <Bench live="off"
    result={`Tick ${world.tick}: ${remaining} ${remaining === 1 ? 'bundle' : 'bundles'} on the patches, ${carried} carried and ${world.stored} in the depot. Together this is ${total}.`}
    items={[['Tick', world.tick], ['Simulated time', (world.tick * tickMilliseconds / 1000).toFixed(1) + ' s'], ['Orders waiting', world.commands.length],
      ['On patches', remaining], ['Carried', carried], ['In the depot', world.stored], ['All bundles', total]]}
    caption="Three workers, 49 tiles and ticks of 100 ms. The number on a reed patch is its stock of bundles. Several workers may stand on one tile, and every step costs the same. If two workers want the last bundle, the lower number gets it. The time measurement warms up once and leaves out making the map and drawing. It does not measure frame rate."
    after={<>
      <p className="engine-trace">Last tick events {events.length ? events.map(event => event.id + ' ' + event.kind + ' by Worker ' + event.agent).join(' · ') : 'none'}.</p>
      <DecisionTrace worker={worker} tick={world.tick} decision={decisions.find(item => item.worker === worker)} />
      <div className="engine-actions">
        <button className="button" type="button" onClick={captureSave}>Capture save</button>
        <button className="button" type="button" onClick={restoreSave} disabled={!saveText}>Restore save</button>
        <button className="button" type="button" onClick={verifyReplay}>Verify replay</button>
        <button className="button" type="button" onClick={() => setBenchmark(measureColony(world.seed))}>Measure 240 ticks</button>
      </div>
      <label className="engine-field">Save data (JSON)
        <textarea rows={3} value={saveText} maxLength={maxSaveCharacters} onChange={event => setSaveText(event.target.value)} />
      </label>
      {benchmark && <p role="status">
        Measured on this device with seed {world.seed}. Averages of the three runs {benchmark.means.map(value => value.toFixed(3)).join(', ')} ms/tick.
        Median of three means {benchmark.medianPerTick.toFixed(3)} ms/tick for {benchmark.ticksPerRun} ticks per run.
        {' '}{benchmark.medianPerTick <= 1 ? 'Within' : 'Above'} the example goal of 1 ms/tick.
      </p>}
      <form className="engine-fields" onSubmit={resetSeed}>
        <label className="engine-field">
          <span>Colony seed</span>
          <input type="number" min="0" max="4294967295" step="1" required value={seedInput} onChange={event => setSeedInput(event.target.value)} />
        </label>
        <button className="button" type="submit">Start seeded colony</button>
      </form>
    </>}>
    <PlotStage formula={`Reedbank, seed ${world.seed}`} status={`tick ${world.tick}`} tone="primary">
      <Habitat world={world} goal={goal} onPick={setGoal} />
    </PlotStage>
    <Legend items={[['Numbered worker', tone.world, 'open'], ['Worker with a bundle', tone.stock, 'band'], ['Way of an ordered visit', tone.ask], ['Chosen tile', tone.ask, 'open']]} />
    <ControlGroup title="Give an order">
      <Select name="Worker" value={worker} onChange={value => setWorker(Number(value))} options={world.agents.map(agent => [agent.id, 'Worker ' + agent.id])} />
      <Select name="Ordered tile" value={goal} options={options} onChange={value => setGoal(Number(value))} />
    </ControlGroup>
    <div className="engine-actions">
      <button className="button" type="button" onClick={queueVisit} disabled={world.tick >= maxTick || pending.length >= maxCommandsPerTick}>Queue visit</button>
      <button className="button" type="button" onClick={() => advance(1)} disabled={world.tick >= maxTick}>Advance one tick</button>
      <button className="button" type="button" onClick={() => advance(6)} disabled={world.tick > maxTick - 6}>Advance six ticks</button>
    </div>
    <p role="status">{report}</p>
    <p>{world.commands.length ? 'Waiting: ' + world.commands.map(command => `worker ${command.agent} to tile ${command.cell} at tick ${command.tick}`).join(' · ') + '.' : 'No order is waiting.'}</p>
  </Bench>;
}
