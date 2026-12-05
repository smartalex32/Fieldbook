// Bounded integer arithmetic for public teaching inputs only.
const mod = (value, modulus) => ((value % modulus) + modulus) % modulus;

export function modularPower(base, exponent, modulus) {
  let result = mod(1, modulus);
  let factor = mod(base, modulus);
  let remaining = exponent;
  while (remaining > 0) {
    if (remaining % 2 === 1) result = mod(result * factor, modulus);
    factor = mod(factor * factor, modulus);
    remaining = Math.floor(remaining / 2);
  }
  return result;
}

export function modularTrace(dividend, modulus, exponent) {
  let a = modulus;
  let b = mod(dividend, modulus);
  let aCoefficient = 0;
  let bCoefficient = 1;
  let aModulusCoefficient = 1;
  let bModulusCoefficient = -Math.floor(dividend / modulus);
  const divisions = [];

  while (b !== 0) {
    const quotient = Math.floor(a / b);
    const remainder = a - quotient * b;
    divisions.push({ a, b, quotient, remainder });
    [a, b] = [b, remainder];
    [aCoefficient, bCoefficient] = [bCoefficient, aCoefficient - quotient * bCoefficient];
    [aModulusCoefficient, bModulusCoefficient] = [
      bModulusCoefficient, aModulusCoefficient - quotient * bModulusCoefficient,
    ];
  }

  return {
    residue: mod(dividend, modulus),
    gcd: a,
    coefficients: [aCoefficient, aModulusCoefficient],
    inverse: a === 1 ? mod(aCoefficient, modulus) : null,
    power: modularPower(dividend, exponent, modulus),
    divisions,
  };
}

// Historical transformation of uppercase ASCII teaching text.
export function caesarShift(text, shift) {
  return text.replace(/[A-Z]/g, letter =>
    String.fromCharCode(65 + mod(letter.charCodeAt(0) - 65 + shift, 26)));
}

export function toyAgreement(aliceExponent, bobExponent) {
  const modulus = 23;
  const generator = 5;
  const alicePublic = modularPower(generator, aliceExponent, modulus);
  const bobPublic = modularPower(generator, bobExponent, modulus);
  return {
    alicePublic,
    bobPublic,
    aliceShared: modularPower(bobPublic, aliceExponent, modulus),
    bobShared: modularPower(alicePublic, bobExponent, modulus),
  };
}

export const certificateTime = Date.UTC(2026, 11, 5, 12);
export const expectedDnsName = 'collector.example.test';

const currentCertificate = {
  trustedPath: true,
  dnsNames: [expectedDnsName],
  validFrom: Date.UTC(2026, 10, 1),
  validUntil: Date.UTC(2027, 0, 1),
  status: 'good',
};

export const certificateCases = [
  { id: 'accepted', label: 'Approved certificate', ...currentCertificate },
  { id: 'wrong-name', label: 'Wrong DNS name', ...currentCertificate, dnsNames: ['dashboard.example.test'] },
  { id: 'expired', label: 'Expired leaf', ...currentCertificate, validUntil: Date.UTC(2026, 11, 1) },
  { id: 'early', label: 'Leaf validity has not started', ...currentCertificate, validFrom: Date.UTC(2026, 11, 10) },
  { id: 'untrusted', label: 'Untrusted issuer path', ...currentCertificate, trustedPath: false },
  { id: 'revoked', label: 'Revoked leaf', ...currentCertificate, status: 'revoked' },
  { id: 'unknown', label: 'Status unavailable', ...currentCertificate, status: 'unknown' },
];

// The path and status are verifier facts supplied by the fixture.
// This shortlist is intentionally smaller than PKI and TLS validation.
export function evaluateCertificate(certificate, expectedName, time) {
  const gates = {
    path: certificate.trustedPath,
    name: certificate.dnsNames.some(name => name.toLowerCase() === expectedName.toLowerCase()),
    validity: time >= certificate.validFrom && time <= certificate.validUntil,
    status: certificate.status === 'good',
  };
  return { gates, accepted: Object.values(gates).every(Boolean) };
}

export function bitDifferences(first, second) {
  if (first.length !== second.length) throw new RangeError('Compare equal-width digests.');
  let count = 0;
  for (let index = 0; index < first.length; index += 1) {
    let changedBits = first[index] ^ second[index];
    while (changedBits !== 0) {
      changedBits &= changedBits - 1;
      count += 1;
    }
  }
  return count;
}
