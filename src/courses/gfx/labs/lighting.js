export const lightingDefaults = { roughness: 0.3, metalness: 0, azimuth: 0, elevation: 65 };
export const baseColour = [0.65, 0.43, 0.23];

export const decodeSrgb = value => value <= 0.04045
  ? value / 12.92
  : ((value + 0.055) / 1.055) ** 2.4;
export const encodeSrgb = value => value <= 0.0031308
  ? 12.92 * value
  : 1.055 * value ** (1 / 2.4) - 0.055;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const toRad = angle => angle * Math.PI / 180;
const unit = ([x, y, z]) => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

export function lightDirection(azimuth, elevation) {
  const a = toRad(azimuth);
  const e = toRad(elevation);
  return [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)];
}

// Unit vectors in one frame, linear base reflectance, one isotropic reflection lobe.
// Smith's height-correlated masking-shadowing is represented as visibility G/(4 NoL NoV).
export function evaluateBrdf({ normal, light, view, base, roughness, metalness, model }) {
  const noL = dot(normal, light);
  const noV = dot(normal, view);
  if (noL <= 0 || noV <= 0) return { diffuse: [0, 0, 0], specular: [0, 0, 0] };
  const half = unit(view.map((value, i) => value + light[i]));
  const noH = Math.min(1, dot(normal, half));
  if (model === 'blinn-phong') {
    const shininess = Math.max(2, 2 / roughness ** 2 - 2);
    const lobe = 0.4 * noH ** shininess;
    return { diffuse: base.map(value => value / Math.PI), specular: [lobe, lobe, lobe] };
  }
  const a2 = roughness ** 4;
  const denominator = 1 - noH ** 2 + a2 * noH ** 2;
  const distribution = a2 / (Math.PI * denominator ** 2);
  const visibility = 0.5 / (
    noL * Math.sqrt(noV ** 2 * (1 - a2) + a2)
    + noV * Math.sqrt(noL ** 2 * (1 - a2) + a2)
  );
  const grazing = (1 - Math.min(1, dot(view, half))) ** 5;
  const fresnel = base.map(value => {
    const f0 = 0.04 * (1 - metalness) + metalness * value;
    return f0 + (1 - f0) * grazing;
  });
  return {
    diffuse: base.map((value, i) => value * (1 - fresnel[i]) * (1 - metalness) / Math.PI),
    specular: fresnel.map(value => value * distribution * visibility),
  };
}

export function shadeSphere(normal, light, { model, roughness, metalness, encodedError, bands }) {
  const encoded = bands && Math.floor((normal[1] + 1) * 4) % 2 === 0
    ? baseColour.map(value => value * 0.7) : baseColour;
  const base = encodedError ? encoded : encoded.map(decodeSrgb);
  const { diffuse, specular } = evaluateBrdf({ normal, light, view: [0, 0, 1], base, roughness, metalness, model });
  const cosine = Math.max(0, dot(normal, light));
  return base.map((value, i) => {
    const result = Math.min(1, 0.10 * value + 2.2 * cosine * (diffuse[i] + specular[i]));
    return 255 * (encodedError ? result : encodeSrgb(result));
  });
}

export function lobeSlice(settings, light) {
  // Use the incidence plane (normal + projected light), independent of azimuth.
  const inPlane = [Math.hypot(light[0], light[1]), 0, light[2]];
  return Array.from({ length: 181 }, (_, i) => {
    const angle = toRad(i - 90);
    const { specular } = evaluateBrdf({
      ...settings, normal: [0, 0, 1], light: inPlane, view: [Math.sin(angle), 0, Math.cos(angle)],
      base: settings.encodedError ? baseColour : baseColour.map(decodeSrgb),
    });
    return { angle, value: specular[0] };
  });
}
