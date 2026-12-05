import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, createHmac, hkdfSync, webcrypto } from 'node:crypto';
import test from 'node:test';
import { assessmentHref, courseHref, createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import definition from '../src/courses/applied-cryptography/course.js';
import {
  bitDifferences, caesarShift, certificateCases, certificateTime,
  evaluateCertificate, expectedDnsName, modularTrace, toyAgreement,
} from '../src/courses/applied-cryptography/labs/models.js';
import { authenticateMessage, compareDigest, hashCases, stationAad } from '../src/courses/applied-cryptography/labs/crypto-fixtures.js';

test('course progress, media, preparation and assessment routes resolve', () => {
  const local = createCatalog([...definitions.filter(course => course.id !== definition.id), definition]);
  const course = local.coursesById.get(definition.id);
  const path = courseHref(course);
  assert.equal(course.overview.discipline, 'infrastructure');
  assert.deepEqual(course.curriculum.map(group => group.id), ['foundations', 'applied', 'advanced']);
  assert.equal(course.lessons.length, 20);
  assert.equal(local.resolveRoute(path).lesson.id, 'protection-properties');
  for (const page of ['overview', 'reference', 'sources']) {
    assert.equal(local.resolveRoute(path + '/' + page).page, page);
  }

  const preparation = course.overview.prerequisites.filter(item => item.courseId);
  assert.equal(preparation.length, 5);
  for (const { courseId, lessonId } of preparation) {
    const route = local.resolveRoute('#course/' + courseId + '/' + lessonId);
    assert.equal(route.lesson.id, lessonId);
    assert.equal(route.course.id, courseId);
  }

  const visited = new Set();
  const labs = new Set();
  for (const lesson of course.lessons) {
    assert.equal(local.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
    for (const id of lesson.prerequisites ?? []) {
      assert.ok(visited.has(id), lesson.id + ' prerequisite ' + id);
    }
    visited.add(lesson.id);
    assert.ok(lesson.knowledgeCheck?.questions.length, lesson.id);
    assert.ok(lesson.examples.length && lesson.questions.length && lesson.sources.length, lesson.id);
    if (lesson.lab) {
      labs.add(lesson.lab);
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
    }
    if (lesson.illustration) {
      assert.ok(lesson.concepts.some(concept => concept.title === lesson.figureAfter), lesson.id);
    }
  }
  assert.deepEqual(labs, new Set(Object.keys(course.labs)));
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 6);
  assert.ok(units.every(unit => unit.assessment));
  assert.equal(course.assessments.size, 27);
  for (const assessment of [...units.map(unit => unit.assessment), course.capstone]) {
    assert.equal(local.resolveRoute(assessmentHref(course, assessment)).assessment.id, assessment.id);
  }
});

test('extended Euclid and repeated squaring match worked and non-invertible examples', () => {
  const example = modularTrace(7, 26, 5);
  assert.deepEqual(example, {
    residue: 7,
    gcd: 1,
    coefficients: [-11, 3],
    inverse: 15,
    power: 11,
    divisions: [
      { a: 26, b: 7, quotient: 3, remainder: 5 },
      { a: 7, b: 5, quotient: 1, remainder: 2 },
      { a: 5, b: 2, quotient: 2, remainder: 1 },
      { a: 2, b: 1, quotient: 2, remainder: 0 },
    ],
  });
  const nonUnit = modularTrace(6, 26, 5);
  assert.equal(nonUnit.gcd, 2);
  assert.equal(nonUnit.inverse, null);
  assert.equal(modularTrace(7, 26, 6).power, 25);
  assert.deepEqual(modularTrace(26, 26, 0), {
    residue: 0, gcd: 26, coefficients: [0, 1], inverse: null, power: 1, divisions: [],
  });
});

test('modular lab range preserves canonical residues and Bézout identity', () => {
  for (let divisor = 2; divisor <= 31; divisor += 1) {
    for (let dividend = -12; dividend <= 32; dividend += 1) {
      const result = modularTrace(dividend, divisor, 12);
      const [x, y] = result.coefficients;
      assert.equal(x * dividend + y * divisor, result.gcd);
      assert.equal((dividend - result.residue) % divisor || 0, 0);
      assert.ok(result.residue >= 0 && result.residue < divisor);
      assert.equal(result.power, Number(BigInt(result.residue) ** 12n % BigInt(divisor)));
      if (result.inverse !== null) {
        assert.equal((result.residue * result.inverse) % divisor, 1);
      }
    }
  }
});

test('Caesar fixture wraps and reverses at every shift', () => {
  assert.equal(caesarShift('SENSOR', 3), 'VHQVRU');
  assert.equal(caesarShift('Z', 3), 'C');
  assert.equal(caesarShift('A', -1), 'Z');
  for (let shift = 0; shift < 26; shift += 1) {
    const text = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ, 123!';
    assert.equal(caesarShift(caesarShift(text, shift), -shift), text);
  }
});

test('both DH paths agree for the fixed vector and every pair of slider inputs', () => {
  assert.deepEqual(toyAgreement(6, 15), { alicePublic: 8, bobPublic: 19, aliceShared: 2, bobShared: 2 });
  for (let alice = 1; alice <= 21; alice += 1) {
    for (let bob = 1; bob <= 21; bob += 1) {
      const got = toyAgreement(alice, bob);
      const expected = Number(5n ** BigInt(alice * bob) % 23n);
      assert.equal(got.aliceShared, expected);
      assert.equal(got.bobShared, expected);
    }
  }
});

test('synthetic certificate faults remain separate and certificate endpoints are inclusive', () => {
  const expected = {
    accepted: [],
    'wrong-name': ['name'],
    expired: ['validity'],
    early: ['validity'],
    untrusted: ['path'],
    revoked: ['status'],
    unknown: ['status'],
  };
  for (const fixture of certificateCases) {
    const result = evaluateCertificate(fixture, expectedDnsName, certificateTime);
    assert.deepEqual(Object.keys(result.gates).filter(gate => !result.gates[gate]), expected[fixture.id]);
    assert.equal(result.accepted, fixture.id === 'accepted');
  }
  const approved = certificateCases[0];
  for (const time of [approved.validFrom, approved.validUntil]) {
    assert.ok(evaluateCertificate(approved, expectedDnsName.toUpperCase(), time).accepted);
  }
  for (const time of [approved.validFrom - 1, approved.validUntil + 1]) {
    assert.equal(evaluateCertificate(approved, expectedDnsName, time).gates.validity, false);
  }
});

test('SHA-256 fixtures verify byte encoding, digest width and bit differences', async () => {
  const expectedBytes = { abc: 3, 'line-feed': 4, unicode: 5, empty: 0 };
  for (const fixture of hashCases) {
    const result = await compareDigest(fixture.input);
    assert.equal(result.inputBytes, expectedBytes[fixture.id]);
    assert.equal(result.inputHex, Buffer.from(fixture.input, 'utf8').toString('hex'));
    assert.equal(result.digestBits, 256);
    assert.equal(result.digestHex, createHash('sha256').update(fixture.input).digest('hex'));
    assert.equal(result.difference === 0, fixture.id === 'abc');
  }
  assert.equal((await compareDigest('abc')).digestHex, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(bitDifferences([0, 0b01010101], [255, 0b10101010]), 16);
  assert.equal(bitDifferences([], []), 0);
  assert.throws(() => bitDifferences([0], []), RangeError);
});

test('HMAC-SHA-256 and HKDF-SHA-256 match the cited RFC vectors', () => {
  const hmac = createHmac('sha256', Buffer.alloc(20, 0x0b)).update('Hi There').digest('hex');
  assert.equal(hmac, 'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7');
  const derived = hkdfSync('sha256', Buffer.alloc(22, 0x0b),
    Buffer.from('000102030405060708090a0b0c', 'hex'), Buffer.from('f0f1f2f3f4f5f6f7f8f9', 'hex'), 42);
  assert.equal(Buffer.from(derived).toString('hex'),
    '3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865');
});

test('Web Crypto matches NIST AES-GCM example 1', async () => {
  const { subtle } = webcrypto;
  const key = await subtle.importKey('raw', Buffer.from('feffe9928665731c6d6a8f9467308308', 'hex'), 'AES-GCM', false, ['encrypt']);
  const params = { name: 'AES-GCM', iv: Buffer.from('cafebabefacedbaddecaf888', 'hex'), tagLength: 128 };
  const output = await subtle.encrypt(params, key, new Uint8Array());
  assert.equal(Buffer.from(output).toString('hex'), '3247184b3c4f69a44dbcd22887bbb418');
});

test('message fixture releases plaintext only after successful authentication', async () => {
  assert.deepEqual(await authenticateMessage(stationAad), {
    accepted: true, reading: '294 K', ivBytes: 12, sealedBytes: 21, releasedBytes: 5,
  });
  for (const wrongAad of [stationAad.replace('station=A', 'station=B'), stationAad + '\n', '']) {
    assert.deepEqual(await authenticateMessage(wrongAad), {
      accepted: false, reading: null, ivBytes: 12, sealedBytes: 21, releasedBytes: 0,
    });
  }
});

test('published capstone example verifies the three promised signature outcomes', () => {
  const example = definition.capstone.task.match(/\x60{3}js\n([\s\S]+?)\n\x60{3}/)?.[1];
  assert.ok(example);
  const result = execFileSync(process.execPath, ['--input-type=module'], { input: example, encoding: 'utf8' });
  assert.match(result, /intact: true, altered: false, wrongKey: false/);
});
