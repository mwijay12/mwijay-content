];

export const noellyneAt = (f, ls) => {
 let beat = POSE_BEATS[0];
 for (const b of POSE_BEATS) if (f >= b.f) beat = b;
 const dt = f - beat.f;

 const k = clamp(dt / 12, 0, 1);
 const env = Math.exp(-dt * 0.26) * Math.sin(dt * 0.72);
 const sy = 1.0 + env * 0.075 + (ls.e || 0) * 0.018;
 const sx = 1.0 - env * 0.048 - (ls.e || 0) * 0.008;
 const jumpY = Math.max(0, Math.sin(k * Math.PI)) * 0.065;

 const breathe = Math.sin(f * 0.09) * 0.018 + (ls.e || 0) * 0.022;
 const swayX = Math.sin(f * 0.055) * 0.032;
 const roll = Math.sin(f * 0.062) * 0.026 + (ls.e || 0) * Math.sin(f * 0.22) * 0.012;

 let armDeg = 0;
 if (beat.style === 'wave') {
  armDeg = Math.sin(dt * 0.26) * 15 * Math.exp(-Math.max(0, dt - 36) * 0.05);
 } else if (beat.style === 'point') {
  armDeg = -6 + Math.sin(dt * 0.09) * 7 + (ls.e || 0) * 6;
 } else if (beat.style === 'aim') {
  armDeg = -4 + Math.sin(dt * 0.22) * 9;
 }

 const blink = (f % 78) >= 71 && (f % 78) <= 74;

 return {
  visible: true,
  pose: beat.pose,
  mouth: ls.m || 'closed',
  blink,
  armDeg,
  x: beat.x + swayX,
  y: beat.y + breathe + jumpY,
  z: -0.32,
  s: beat.s,
  sx,
  sy,
  roll,
 };
};

