import { tree } from '../figures/discrete.jsx';
import { pipes, route, routeName } from '../figures/networks.jsx';
import { courts, tariffs } from '../figures/time.jsx';
import { bills, waits, chance } from '../figures/choices.jsx';
import { branch, flow, fastest, rounds, storage, kits, queue, acceptChance } from './illustrations.js';

const fraction = (tick) =>
  tick === 20
    ? '1/3'
    : tick === 15
      ? '1/4'
      : tick === 30
        ? '1/2'
        : tick % 60 === 0
          ? String(tick / 60)
          : tick + '/60';
export default {
  'upgrade-branches': {
    controls: [['Search step', 0, 2, 1, 1]],
    read(step) {
      const { ceiling, best, gap } = branch(step);
      return {
        title: 'Upgrade scores',
        status: best === null ? 'At most ' + ceiling : best + ' to ' + ceiling + ' points',
        view: tree(step),
        height: 363,
        result:
          step === 0
            ? 'The relaxed plan uses half of the second upgrade. No whole plan has been checked yet.'
            : step === 1
              ? 'The first upgrade alone scores 4. The open branch might still earn 5, leaving a gap of ' +
                gap +
                ' point.'
              : 'One remaining plan scores 3. The other needs four units and only three are available. The gap is zero, so 4 is proved.',
      };
    },
  },
  'route-capacity': {
    controls: [['Capacity from A to T (t/h)', 0, 6, 1, 3]],
    read(c) {
      const { upper, lower, total, cuts } = flow(c);
      return {
        title: 'Terminal flow',
        status: total + ' t/h',
        height: 285,
        view: pipes(c),
        result:
          'A passes ' +
          upper +
          ' and B passes ' +
          lower +
          ' tonnes per hour. ' +
          (c === 4
            ? 'Both cuts limit flow to 6 t/h.'
            : c < 4
              ? 'The cut through S to B and A to T limits flow to ' + cuts[1] + ' t/h.'
              : 'The source can send only ' +
                cuts[0] +
                ' t/h. Spare capacity after A cannot increase that supply.'),
      };
    },
  },
  'route-time': {
    controls: [
      ['Travel from C to B (min)', 0, 6, 1, 1],
      ['Settled places', 1, 6, 1, 6],
    ],
    read(c, n) {
      const { steps, routes, time } = fastest(c),
        { from, changes, costs } = steps[n - 1];
      return {
        title: 'Travel from A',
        status: n === 6 ? time + ' min' : 'Settled ' + from,
        view: route(c, n),
        height: n === 6 && routes.length > 1 ? 315 : 296,
        result:
          n === 6
            ? routes.map(routeName).join(' and ') +
              (routes.length > 1 ? ' tie at ' : ' takes ') +
              time +
              ' minutes. Going through C reaches B in ' +
              (2 + c) +
              ' minutes. Going straight takes 4. Set the second slider to 1 and step forward to trace the updates.'
            : 'Settle ' +
              from +
              ' at ' +
              costs[from] +
              ' min. ' +
              (changes.length ? changes.join('. ') + '.' : 'No shorter travel time appears.'),
      };
    },
  },
  'court-rests': {
    controls: [['Period 3', 0, 1, 1, 1]],
    read(closed) {
      const slots = rounds(closed);
      return {
        title: 'Both courts',
        status: 'Finish in period ' + slots[2],
        view: courts(closed),
        height: 164,
        result:
          'Everyone plays in periods ' +
          slots.join(', ') +
          '. ' +
          (closed
            ? 'The closure pushes the second round to 4. The teams then need period 5 off.'
            : 'Two rest periods fit between three rounds. Five periods suffice.'),
      };
    },
  },
  'store-tariff': {
    controls: [['First price (credits/kWh)', 0, 6, 1, 1]],
    read(price) {
      const { best } = storage(price);
      return {
        title: 'Cheapest path',
        status: best + (best === 1 ? ' credit' : ' credits'),
        view: tariffs(price),
        height: 246,
        result:
          price === 4
            ? 'Both paths cost four credits and end empty.'
            : price < 4
              ? 'Charge now. Waiting costs ' + (4 - price) + ' more. The final unit comes from storage.'
              : 'Wait and pay four credits. Charging now would cost ' + (price - 4) + ' more.',
      };
    },
  },
  'kit-demand': {
    controls: [['Chance of needing eight kits', 0, 60, 1, 15, fraction]],
    read(tick) {
      const p = tick / 60,
        { small, large } = kits(p);
      return {
        title: 'Average bill',
        status: small === large ? 'Tie' : small < large ? 'Reserve four' : 'Reserve eight',
        view: bills(p),
        result:
          'Reserving four costs ' +
          +small.toFixed(2) +
          ' credits on average. Eight always cost 16. ' +
          (small === large
            ? 'The averages match at one third.'
            : small < large
              ? 'Four are cheaper on average.'
              : 'Eight are cheaper on average.'),
      };
    },
  },
  'desk-rate': {
    controls: [['Service rate (jobs/h)', 8, 16, 1, 10]],
    read(rate) {
      const q = queue(rate);
      return {
        title: 'Wait then service',
        status: q ? +q.wait.toFixed(2) + ' min waiting' : 'Unstable',
        height: 181,
        view: waits([rate]),
        result: q
          ? 'The mean time at the desk including the queue is ' +
            +q.total.toFixed(2) +
            ' minutes. The wait alone ' +
            (q.wait <= 12 ? 'meets' : 'exceeds') +
            ' the 12 minute target.'
          : 'Service only matches average arrivals. Random backlogs can build up without a finite steady mean wait.',
      };
    },
  },
  annealing: {
    controls: [['Temperature (km)', 0.5, 8, 0.1, 4]],
    read(t) {
      const p = acceptChance(t);
      return {
        title: 'Draw 0.4',
        status: p > 0.4 ? 'Accept' : 'Reject',
        view: chance(t),
        result:
          'Accept draws below ' +
          p.toFixed(3) +
          '. The draw of 0.4 ' +
          (p > 0.4
            ? 'qualifies, so the trial moves to 25 km.'
            : 'falls outside that range, so the route stays at 23 km.'),
      };
    },
  },
};
