import assert from 'node:assert/strict';
import { createCipheriv, createHash, createHmac, scryptSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { shortTags, signedRecords, verifyDeliveries } from '../src/courses/applied-cryptography/labs/crypto-fixtures.js';
import { bitDifferences, caesarShift, toyAgreement } from '../src/courses/applied-cryptography/labs/models.js';
import {
  admitReading, backupState, counterHistory, curve, curvePoints, curveWalk, encryptBlocks, letterCounts, loadedSource, messageLayout, migrationExposure, multiplyMap,
  passwordCost, repeatChance, rewrapCost, swappedAgreement, thermometerPicture, toyBlock, vigenere,
} from '../src/courses/applied-cryptography/labs/toy-models.js';

const figure = name => readFileSync(new URL(`../src/courses/applied-cryptography/figures/${name}.jsx`, import.meta.url), 'utf8');

test('each acceptance rule stops only its own kind of delivery', () => {
  const both = { tag: true, sequence: true };
  assert.deepEqual(admitReading(12, { sequence: 13, tagFits: true }, both), { stored: true, reason: null });
  assert.equal(admitReading(12, { sequence: 13, tagFits: false }, both).reason, 'tag');
  assert.equal(admitReading(12, { sequence: 12, tagFits: true }, both).reason, 'repeat');
  assert.equal(admitReading(12, { sequence: 12, tagFits: true }, { ...both, sequence: false }).stored, true);
  assert.equal(admitReading(12, { sequence: 13, tagFits: false }, { ...both, tag: false }).stored, true);
});

test('a multiplication reaches every place exactly when it has an inverse', () => {
  for (let modulus = 2; modulus <= 13; modulus += 1) for (let multiplier = 1; multiplier <= 12; multiplier += 1) {
    const { targets, reached, inverse } = multiplyMap(modulus, multiplier);
    assert.equal(reached === modulus, inverse !== null);
    if (inverse !== null) targets.forEach((target, value) => assert.equal((target * inverse) % modulus, value));
  }
});

test('letter counts move with a shift and keep their sizes', () => {
  for (let shift = 0; shift < 26; shift += 1) {
    const moved = letterCounts(caesarShift('SENSOR', shift));
    letterCounts('SENSOR').forEach((count, index) => assert.equal(moved[(index + shift) % 26], count));
  }
  assert.equal(vigenere('SENSOR', 'KEY'), 'CILCSP');
});

test('a loaded source always adds up to one, and an even source has four bits', () => {
  for (let share = 1 / 16; share <= 1; share += 1 / 16) {
    const { shares, hit } = loadedSource(share, 16, 16);
    assert.ok(Math.abs(hit - 1) < 1e-12);
    assert.ok(shares[0] >= shares[1] - 1e-12);
  }
  assert.equal(loadedSource(1 / 16, 16, 1).minEntropy, 4);
  assert.equal(loadedSource(0.5, 16, 1).minEntropy, 1);
});

test('padding adds 1 to 16 bytes, as a real AES-CBC cipher does', () => {
  for (let bytes = 1; bytes <= 120; bytes += 1) {
    const layout = messageLayout(bytes);
    assert.ok(layout.padding >= 1 && layout.padding <= 16);
    assert.equal(layout.paddedBytes, bytes + layout.padding);
    const cipher = createCipheriv('aes-128-cbc', Buffer.alloc(16), Buffer.alloc(16));
    assert.equal(cipher.update(Buffer.alloc(bytes)).length + cipher.final().length, layout.paddedBytes);
    assert.ok(layout.streamBlocks * 64 >= bytes && (layout.streamBlocks - 1) * 64 < bytes);
  }
});

test('the toy cipher is reversible and each mode leaks what the lab says', () => {
  assert.equal(new Set(Array.from({ length: 256 }, (_, value) => toyBlock(value, 64))).size, 256);
  const [first, second] = [thermometerPicture(3), thermometerPicture(6)];
  const alike = first.filter((value, index) => value === second[index]).length;
  const equal = (mode, starts) => {
    const [a, b] = [first, second].map((picture, index) => encryptBlocks(picture, mode, 64, starts[index]));
    return a.filter((value, index) => value === b[index]).length;
  };
  assert.equal(alike, 114);
  assert.equal(equal('ecb', [0, 0]), alike);
  assert.equal(equal('ctr', [0, 0]), alike);
  assert.ok(equal('ctr', [0, 120]) < 10);
  assert.ok(equal('cbc', [17, 90]) < 10);
  // Chaining keeps equal starts equal up to the first pixel that differs.
  assert.ok(equal('cbc', [17, 17]) >= first.findIndex((value, index) => value !== second[index]));
  assert.equal(new Set(encryptBlocks(first, 'ecb', 64)).size, 3);
});

test('the chance of a repeated digest reaches one half at 20 draws from 256', () => {
  assert.ok(repeatChance(19, 256) < 0.5 && repeatChance(20, 256) > 0.5);
  assert.equal(repeatChance(1, 256), 0);
  assert.equal(repeatChance(257, 256), 1);
});

test('memory per password check limits logins and guesses together', () => {
  assert.deepEqual(passwordCost({ memory: 64, seconds: 0.25, logins: 10, serverMemory: 1024 }), { needed: 640, fits: 16, guessesPerDay: 5_529_600 });
  assert.equal(passwordCost({ memory: 112, seconds: 0.4375, logins: 10, serverMemory: 1024 }).fits, 9);
});

test('the toy curve has 13 elements and its walk visits each one', () => {
  const points = curvePoints();
  assert.equal(points.length + 1, curve.order);
  const walk = curveWalk(curve.order);
  assert.equal(walk.at(-1), null);
  assert.deepEqual(walk[4], [3, 6]);
  assert.deepEqual(new Set(walk.slice(0, -1).map(String)), new Set(points.map(String)));
});

test('a person in the middle shares one secret with each side', () => {
  assert.deepEqual(swappedAgreement(6, 15, 3), { share: 10, withAlice: 6, withBob: 5 });
  // The drawing uses 13, so that its two secrets differ from every number that is sent.
  assert.deepEqual(swappedAgreement(6, 15, 13), { share: 21, withAlice: 18, withBob: 7 });
  assert.ok(![8, 19, 21].some(sent => [18, 7].includes(sent)));
  // The middle reaches the same two numbers from the public values 8 and 19.
  assert.deepEqual([8 ** 3 % 23, 19 ** 3 % 23], [6, 5]);
});

test('old backups stay readable until the last one leaves', () => {
  const plan = { cutover: 11, keepDays: 14 };
  assert.equal(backupState({ ...plan, day: 15, destroyed: 15 }).lost, 9);
  for (let day = 1; day <= 30; day += 1) {
    assert.equal(backupState({ ...plan, day, destroyed: 24 }).lost, 0);
    assert.equal(backupState({ ...plan, day, destroyed: 24 }).backups.length, Math.min(day, 14));
  }
  // The two steps of the prompt: both dials at 15, then both at 24.
  assert.equal(backupState({ ...plan, day: 24, destroyed: 24 }).lost, 0);
  assert.equal(backupState({ ...plan, day: 23, destroyed: 23 }).lost, 1);
});

test('a new wrapping key leaves the data alone', () => {
  assert.deepEqual(rewrapCost({ objects: 1000, megabytes: 5, change: 'kek' }), { keys: 40_000, payload: 0 });
  assert.deepEqual(rewrapCost({ objects: 1000, megabytes: 5, change: 'dek' }), { keys: 40_000, payload: 5e9 });
});

test('a restored writer repeats numbers unless they were reserved outside', () => {
  assert.deepEqual(counterHistory({ before: 7, snapshotAt: 4, after: 3, block: 0 }).repeated, [5, 6, 7]);
  assert.deepEqual(counterHistory({ before: 7, snapshotAt: 4, after: 3, block: 4 }).second, [9, 10, 11]);
  for (let snapshotAt = 1; snapshotAt <= 7; snapshotAt += 1) assert.equal(counterHistory({ before: 7, snapshotAt, after: 6, block: 4 }).repeated.length, 0);
});

test('old records are exposed from the assumed break until the last one stops mattering', () => {
  assert.deepEqual(migrationExposure({ secretFor: 15, migration: 4, breakYear: 2040 }), { lastOld: 2031, sensitiveUntil: 2046, exposed: 6, safeBefore: 2025 });
  assert.equal(migrationExposure({ secretFor: 15, migration: 1, breakYear: 2040 }).exposed, 3);
  assert.equal(migrationExposure({ secretFor: 1, migration: 2, breakYear: 2030 }).exposed, 0);
  assert.equal(migrationExposure({ secretFor: 5, migration: 15, breakYear: 2030 }).exposed, 17);
});

test('lab tags and signatures come from real algorithms', async () => {
  const tags = await shortTags();
  for (const [name, text] of [['sent', 'A|7|294 K'], ['changed', 'A|7|295 K'], ['old', 'A|6|293 K']]) {
    assert.equal(tags[name].join(''), createHmac('sha256', 'example-key').update(text).digest('hex').slice(0, 8));
  }
  assert.deepEqual(await verifyDeliveries(), { untouched: true, changed: false, spaces: false, stranger: false });
  assert.deepEqual(JSON.parse(signedRecords.spaces), JSON.parse(signedRecords.untouched));
});

test('values printed in the drawings are calculated values', () => {
  const symmetric = figure('symmetric');
  const aes = input => {
    const cipher = createCipheriv('aes-128-ecb', Buffer.from('000102030405060708090a0b0c0d0e0f', 'hex'), null).setAutoPadding(false);
    return cipher.update(Buffer.from(input, 'hex')).toString('hex');
  };
  const [input, output, changed] = ['input', 'output', 'changed'].map(name => new RegExp(`${name}: '([0-9a-f]{32})'`).exec(symmetric)[1]);
  assert.equal(aes(input), output);
  assert.equal(aes('01' + input.slice(2)), changed);
  assert.equal(bitDifferences(Buffer.from(output, 'hex'), Buffer.from(changed, 'hex')), 62);
  const row = name => new RegExp(`${name}: \\[([^\\]]+)\\]`).exec(symmetric)[1].match(/[0-9a-f]{2}/g).join('');
  assert.equal(row('plain'), Buffer.from('294 K').toString('hex'));
  const nonce = Buffer.concat([Buffer.from([1, 0, 0, 0]), Buffer.from('000000000000004a00000000', 'hex')]);
  const stream = createCipheriv('chacha20', Buffer.from(Array.from({ length: 32 }, (_, index) => index)), nonce);
  assert.equal(stream.update(Buffer.from('294 K')).toString('hex'), row('sealed'));
  const composition = figure('composition');
  for (const [salt, stored] of [['salt-1f', '450133b6dfde'], ['salt-9c', '137ac1bd7d8d']]) {
    assert.equal(scryptSync('example password', salt, 8).toString('hex').slice(0, 12), stored);
    assert.ok(composition.includes(stored));
  }
  for (const text of ['{"station":"A","kelvins":294}', '{"station": "A", "kelvins": 294}']) {
    assert.ok(composition.includes(text) && composition.includes(createHash('sha256').update(text).digest('hex').slice(0, 8)));
  }
});

test('the known-answer drawing shows the published AES block', () => {
  const block = createCipheriv('aes-128-ecb', Buffer.from('000102030405060708090a0b0c0d0e0f', 'hex'), null).setAutoPadding(false);
  const output = block.update('00112233445566778899aabbccddeeff', 'hex', 'hex');
  assert.ok(output.startsWith('69c4e0d8') && figure('operations').includes('69c4e0d8…'));
});

test('a toy secret can equal a number that was sent, so the lab has a text for it', () => {
  let same = 0;
  for (let alice = 1; alice <= 21; alice += 1) for (let bob = 1; bob <= 21; bob += 1) {
    const { alicePublic, bobPublic, aliceShared } = toyAgreement(alice, bob);
    if (aliceShared === alicePublic || aliceShared === bobPublic) same += 1;
  }
  assert.equal(same, 79);
});
