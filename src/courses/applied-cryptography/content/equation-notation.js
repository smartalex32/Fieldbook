export default {
  "modular-arithmetic": {
    "m": "Positive modulus.",
    "a": "Integer being divided or reduced modulo m.",
    "q": "Integer quotient.",
    "r": "Canonical remainder in the interval from zero to m exclusive.",
    "x": "Bézout coefficient multiplying a.",
    "y": "Bézout coefficient multiplying the modulus m.",
    "gcd": "Greatest common divisor of the arguments."
  },
  "finite-fields-and-hardness": {
    "p": "Prime modulus of the finite field.",
    "F_p": "Finite field of residues modulo p.",
    "m": "Modulus in the composite residue-ring example.",
    "g": "Group element raised to a power.",
    "a": "Exponent applied to g.",
    "y": "Resulting element of the finite group."
  },
  "classical-ciphers": {
    "A": "First symbol of the letter-to-index mapping.",
    "Z": "Last symbol of the letter-to-index mapping.",
    "x": "Index of the original letter.",
    "k": "Number of positions in the shift."
  },
  "randomness-and-entropy": {
    "H": "Entropy of the source, in bits.",
    "H_min": "Min-entropy in bits, determined by the probability of the most likely outcome.",
    "P": "Probability of the event in brackets.",
    "X": "Random outcome.",
    "x": "One possible value of the random outcome.",
    "n": "Length of the uniformly random bit string."
  },
  "modes-and-nonces": {
    "P": "Probability of the indicated event. Here the event is a repeated nonce.",
    "q": "Number of independent draws.",
    "n": "Number of bits in each drawn value."
  },
  "public-key-cryptography": {
    "n": "RSA modulus, the product of the two distinct primes.",
    "p": "First prime factor of the modulus.",
    "q": "Second prime factor of the modulus.",
    "e": "Public exponent.",
    "d": "Private exponent.",
    "lcm": "Least common multiple of the arguments."
  },
  "key-agreement": {
    "p": "Public modulus of the example group.",
    "g": "Generator of the example group.",
    "a": "Alice’s secret exponent.",
    "b": "Bob’s secret exponent.",
    "A": "Public group element computed by Alice.",
    "B": "Public group element computed by Bob."
  },
  "hash-functions": {
    "n": "Digest width in bits.",
    "q": "Number of independently sampled hash outputs in the collision comparison.",
  },
  "message-authentication": {
    "K_0": "Shared key normalized to the hash block width.",
    "H": "Underlying hash function used for the two HMAC hashes.",
    "opad": "Fixed outer padding byte pattern, extended to the hash block width.",
    "ipad": "Fixed inner padding byte pattern, extended to the hash block width.",
    "M": "Message bytes being authenticated.",
  },
  "key-derivation": {
    "L": "Number of output bytes requested from a single HKDF Expand operation.",
  },
};
