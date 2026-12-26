function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Pure-JS 3-beat scroll math shared by HomePage and OverlandHeroScene
 * so HomePage never statically imports Three.js.
 * - Beat 1 (0.00 -> 0.22): Opening scene clears text, car starts rolling (carT: 0.00 -> 0.14)
 * - Beat 2 (0.22 -> 0.88): Unobstructed drive across winding road & bridge to Big Ben (carT: 0.14 -> 1.00)
 * - Beat 3 (0.88 -> 1.00): Arrival breath parked touching Big Ben as golden clock & beacon bloom
 */
export function computeBeatValues(p) {
  const clamped = Math.max(0, Math.min(1, p));
  let carT = 0;
  if (clamped <= 0.22) {
    carT = (clamped / 0.22) * 0.14;
  } else if (clamped <= 0.88) {
    carT = 0.14 + ((clamped - 0.22) / (0.88 - 0.22)) * 0.86;
  } else {
    carT = 1.0;
  }
  const arrivalBloom = smoothstep(0.80, 0.99, clamped);
  return { carT, arrivalBloom };
}
