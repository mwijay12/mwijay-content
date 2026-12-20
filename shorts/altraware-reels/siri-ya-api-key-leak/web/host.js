// host.js — Noellyne presenter layer (rig poses, hand layer, AI mouth layer, blink, measured lip-sync) + studio desk apron.
export function createHost(ctx, RIG, LIPSYNC, IMGS, POSE_BEATS) {
  const W = 1080, H = 1920, SURFACE_Y = 1546;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };

  const hostCanvas = document.createElement('canvas');
  hostCanvas.width = 939; hostCanvas.height = 1136;
  const hostCtx = hostCanvas.getContext('2d');

  const FPS = (LIPSYNC && LIPSYNC.fps) || 60;
  const BLINK_PERIOD = Math.round(FPS * 2.6);
  const BLINK_AT = BLINK_PERIOD - Math.round(FPS * 0.2);
  const BLINK_LEN = Math.max(4, Math.round(FPS * 0.1));

  function renderSinglePoseToHostCanvas(poseName, mouth, blink, armDeg) {
    const pd = RIG.poses[poseName] || RIG.poses.desk;
    hostCtx.clearRect(0, 0, 939, 1136);
    hostCtx.drawImage(IMGS[pd.base.file], 0, 0);

    if (pd.hand && pd.hand.file && IMGS[pd.hand.file]) {
      const h = pd.hand;
      const px = h.x + h.pivot[0], py = h.y + h.pivot[1];
      hostCtx.save();
      hostCtx.translate(px, py);
      hostCtx.rotate((armDeg * Math.PI) / 180);
      hostCtx.drawImage(IMGS[h.file], -h.pivot[0], -h.pivot[1]);
      hostCtx.restore();
    }

    const mp = pd.ai[mouth || 'closed'];
    if (mp && IMGS[mp.file]) {
      hostCtx.save();
      hostCtx.globalCompositeOperation = 'source-atop';
      hostCtx.drawImage(IMGS[mp.file], mp.cx - mp.w / 2, mp.cy - mp.h / 2, mp.w, mp.h);
      hostCtx.restore();
    }

    if (blink && IMGS[pd.lids.file]) {
      hostCtx.save();
      hostCtx.globalCompositeOperation = 'source-atop';
      hostCtx.drawImage(IMGS[pd.lids.file], pd.lids.x, pd.lids.y);
      hostCtx.restore();
    }
  }

  // dtE is in 30fps-equivalent frames so gesture timing matches the approved Ep21 rhythm at 60fps.
  function armAngleFor(style, dtE) {
    if (style === 'accent') {
      return -6 + Math.sin(smooth(0, 28, dtE) * Math.PI) * 11;
    }
    if (style === 'point') {
      return lerp(-10, -2, smooth(0, 18, dtE)) + Math.sin(dtE * 0.08) * 3.0;
    }
    return 0;
  }

  function drawDeskBack(beat) {
    ctx.save();
    const kl = ctx.createRadialGradient(540, 1150, 30, 540, 1150, 380);
    kl.addColorStop(0, beat.accent + '20');
    kl.addColorStop(0.55, beat.accent + '08');
    kl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = kl; ctx.fillRect(100, 760, 880, 720);
    ctx.restore();

    ctx.save();
    const topGrad = ctx.createLinearGradient(0, SURFACE_Y - 56, 0, SURFACE_Y + 6);
    topGrad.addColorStop(0, beat.deskTop); topGrad.addColorStop(1, beat.deskFront);
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, SURFACE_Y - 38, W, 44);
    ctx.restore();
  }

  function drawNoellyne(f) {
    let idx = 0;
    for (let i = 0; i < POSE_BEATS.length; i++) if (f >= POSE_BEATS[i].f) idx = i;
    const cur = POSE_BEATS[idx];
    const prev = idx > 0 ? POSE_BEATS[idx - 1] : null;
    const dt = f - cur.f;

    const ls = (LIPSYNC && LIPSYNC.frames && LIPSYNC.frames[Math.min(f, LIPSYNC.frames.length - 1)]) || { m: 'closed', e: 0 };
    const bf = f % BLINK_PERIOD;
    const blink = bf >= BLINK_AT && bf < BLINK_AT + BLINK_LEN;

    // ROCK-STEADY BROADCAST PRESENTER POISE — only the mouth moves with speech
    const calmBreathY = Math.sin(f * 0.016) * 1.8;
    const drawW = cur.w;
    const drawH = drawW * (1136 / 939);
    const baseX = cur.cx;
    const baseY = 896 + calmBreathY;

    // Buttery ~0.2s opacity crossfade between poses
    const xfade = prev ? smooth(0, 12, dt) : 1.0;

    ctx.save();
    if (prev && xfade < 1.0) {
      const prevW = prev.w, prevH = prevW * (1136 / 939);
      renderSinglePoseToHostCanvas(prev.pose, ls.m, blink, armAngleFor(prev.style, (f - prev.f) * 0.5));
      ctx.save();
      ctx.globalAlpha = 1.0 - xfade;
      ctx.drawImage(hostCanvas, prev.cx - prevW / 2, baseY, prevW, prevH);
      ctx.restore();
    }

    renderSinglePoseToHostCanvas(cur.pose, ls.m, blink, armAngleFor(cur.style, dt * 0.5));
    ctx.save();
    ctx.globalAlpha = xfade;
    ctx.drawImage(hostCanvas, baseX - drawW / 2, baseY, drawW, drawH);
    ctx.restore();
    ctx.restore();
  }

  function drawDeskFront(beat, f) {
    const lf = f - beat.a;
    const p = clamp(lf / Math.max(1, beat.b - beat.a));

    ctx.save();
    const sh = ctx.createLinearGradient(0, SURFACE_Y - 22, 0, SURFACE_Y + 6);
    sh.addColorStop(0, 'rgba(15,23,42,0)'); sh.addColorStop(1, 'rgba(15,23,42,0.18)');
    ctx.fillStyle = sh; ctx.fillRect(0, SURFACE_Y - 22, W, 28);

    const apron = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
    apron.addColorStop(0, beat.deskTop); apron.addColorStop(0.22, beat.deskFront); apron.addColorStop(1, beat.deskBot || '#cbd5e1');
    ctx.fillStyle = apron; ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(0, SURFACE_Y, W, 3);

    const pulseX = lerp(-160, W + 160, (p * 1.15) % 1);
    const pulse = ctx.createLinearGradient(pulseX - 180, 0, pulseX + 180, 0);
    pulse.addColorStop(0, beat.deskLip + '00'); pulse.addColorStop(0.5, beat.deskLip + 'ee'); pulse.addColorStop(1, beat.deskLip + '00');
    ctx.fillStyle = pulse; ctx.fillRect(0, SURFACE_Y - 1, W, 5);

    // Pinned paper-cutout note on far-left desk corner (clear of caption pill)
    ctx.save();
    ctx.translate(92, SURFACE_Y + 24); ctx.rotate(-0.09); ctx.scale(0.76, 0.76);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(-62, -32); ctx.lineTo(62, -32); ctx.lineTo(62, 34);
    for (let x = 62; x >= -62; x -= 12) ctx.lineTo(x, 34 + (Math.abs(x) % 24 === 0 ? 5 : -2));
    ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(100,116,139,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-42, -8); ctx.lineTo(38, -8); ctx.moveTo(-42, 8); ctx.lineTo(26, 8); ctx.stroke();
    ctx.fillStyle = beat.accent; ctx.beginPath(); ctx.arc(0, -22, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  return { SURFACE_Y, drawDeskBack, drawNoellyne, drawDeskFront };
}
