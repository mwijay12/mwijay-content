from pathlib import Path
js = r'''
// Altraware data panel - crisp DOM overlay driven by story beats (no baked text).
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const pct = (x) => Math.max(0, Math.min(100, x * 100)).toFixed(1) + '%';

function counter(cfg) {
  return {
    accent: cfg.accent,
    html:
      '<div class="ph"><span class="t">' + cfg.title + '</span><span class="r">' + cfg.right + '</span></div>' +
      '<div class="bl">' + cfg.label + '</div>' +
      '<div class="big" id="v" style="color:' + cfg.accent + ';margin:10px 0 6px">TZS 0</div>' +
      '<div class="track" style="height:26px"><i class="fill" id="b" style="background:' + cfg.accent + ';width:0%"></i></div>' +
      '<div class="sub" style="margin-top:12px">' + cfg.sub + '</div>' +
      '<div class="foot">' + cfg.foot + '</div>',
    update(p) {
      const el = document.getElementById('v');
      if (el) el.textContent = 'TZS ' + fmt(cfg.value * p);
      const b = document.getElementById('b');
      if (b) b.style.width = pct(p);
    },
  };
}

const defs = {
  split: {
    accent: '#38bdf8',
    html:
      '<div class="ph"><span class="t">MTU A vs MTU B</span><span class="r">MTAJI 10,000,000 kila mmoja</span></div>' +
      '<div class="cols">' +
      '<div class="col" style="border-color:rgba(248,113,113,.55)">' +
      '<div class="n" style="color:#f87171">MTU A</div><div class="m">FLOAT 100% - BIDHAA 0%</div>' +
      '<div class="bl">Float</div><div class="track" style="margin:7px 0 12px"><i class="fill" id="aF" style="background:#38bdf8;width:0%"></i></div>' +
      '<div class="bl">Bidhaa za haraka</div><div class="track" style="margin-top:7px"><i class="fill" id="aS" style="background:#fbbf24;width:0%"></i></div>' +
      '</div>' +
      '<div class="col" style="border-color:rgba(16,185,129,.55)">' +
      '<div class="n" style="color:#10b981">MTU B</div><div class="m">FLOAT 40% - BIDHAA 60%</div>' +
      '<div class="bl">Float</div><div class="track" style="margin:7px 0 12px"><i class="fill" id="bF" style="background:#38bdf8;width:0%"></i></div>' +
      '<div class="bl">Bidhaa za haraka</div><div class="track" style="margin-top:7px"><i class="fill" id="bS" style="background:#34d399;width:0%"></i></div>' +
      '</div></div>' +
      '<div class="sub" style="margin-top:16px">Mtaji mmoja. Mgawanyo tofauti. Matokeo tofauti.</div>',
    update(p) {
      const aF = document.getElementById('aF');
      if (aF) aF.style.width = pct(p);
    },
  },

  mixbar: {
    accent: '#10b981',
    html:
      '<div class="ph"><span class="t">MTAJI 10,000,000</span><span class="r">Mgawanyo wa MTU B</span></div>' +
      '<div class="row"><span class="k" style="color:#38bdf8">FLOAT</span>' +
      '<span class="b"><i id="fB" style="background:#38bdf8;width:0%"></i></span>' +
      '<span class="v" id="fV" style="color:#38bdf8">0</span></div>' +
      '<div class="row"><span class="k" style="color:#34d399">BIDHAA</span>' +
      '<span class="b"><i id="sB" style="background:#34d399;width:0%"></i></span>' +
      '<span class="v" id="sV" style="color:#34d399">0</span></div>' +
      '<div class="chips"><span class="chip" style="background:#fbbf24">SODA</span>' +
      '<span class="chip" style="background:#a78bfa">VOCHA</span>' +
      '<span class="chip" style="background:#34d399">UMEME</span>' +
      '<span class="chip" style="background:#f472b6">TV + PS</span></div>' +
      '<div class="foot" style="color:#fbbf24">Uwakala ni chambo. Bidhaa ndizo zinavuta wateja.</div>',
    update(p) {
      const f4 = 4000000 * p, s6 = 6000000 * p;
      const fB = document.getElementById('fB'), sB = document.getElementById('sB');
      if (fB) fB.style.width = pct(0.4 * p);
      if (sB) sB.style.width = pct(0.6 * p);
      const fV = document.getElementById('fV'), sV = document.getElementById('sV');
      if (fV) fV.textContent = fmt(f4);
      if (sV) sV.textContent = fmt(s6);
    },
  },

  loop: {
    accent: '#a78bfa',
    html:
      '<div class="ph"><span class="t">MZUNGUKO WA PESA</span><span class="r">Cashflow loop</span></div>' +
      '<div id="ring">' +
      '<div class="node" style="left:50%;top:6%"><b style="background:#38bdf8">WATEJA</b><span>wananunua</span></div>' +
      '<div class="node" style="left:88%;top:50%"><b style="background:#fbbf24">WAKALA</b><span>anapokea</span></div>' +
      '<div class="node" style="left:50%;top:94%"><b style="background:#34d399">BIDHAA</b><span>anatoa</span></div>' +
      '<div class="node" style="left:12%;top:50%"><b style="background:#a78bfa">FAIDA</b><span>anabaki</span></div>' +
      '<div class="dot" id="dot" style="left:50%;top:6%"></div>' +
      '</div>' +
      '<div class="foot" style="color:#a78bfa">Pesa haigandi. Inazunguka ndani ya biashara.</div>',
    update(p) {
      const dot = document.getElementById('dot');
      if (!dot) return;
      const a = -Math.PI / 2 + p * Math.PI * 2;
      const R = 36;
      dot.style.left = (50 + Math.cos(a) * R) + '%';
      dot.style.top = (50 + Math.sin(a) * R * 1.28) + '%';
    },
  },

  race: {
    accent: '#fbbf24',
    html:
      '<div class="ph"><span class="t">MWAKA 1: 9.1M vs 40.1M</span><span class="r">365 siku</span></div>' +
      '<div class="row"><span class="k" style="color:#f87171">MTU A</span>' +
      '<span class="b"><i id="rA" style="background:#f87171;width:0%"></i></span>' +
      '<span class="v" id="vA" style="color:#f87171">0</span></div>' +
      '<div class="row"><span class="k" style="color:#10b981">MTU B</span>' +
      '<span class="b"><i id="rB" style="background:#10b981;width:0%"></i></span>' +
      '<span class="v" id="vB" style="color:#10b981">0</span></div>' +
      '<div class="sub" style="margin-top:10px">Mtaji wa MTU B umezidi mara 4.4</div>' +
      '<div class="foot" style="color:#fbbf24">95,000 x 365 = 34.7M + vocha na luninga = 40.1M</div>',
    update(p) {
      const vA = 9125000 * p, vB = 40150000 * p;
      const rA = document.getElementById('rA'), rB = document.getElementById('rB');
      if (rA) rA.style.width = pct((vA / 40150000));
      if (rB) rB.style.width = pct((vB / 40150000));
      const eA = document.getElementById('vA'), eB = document.getElementById('vB');
      if (eA) eA.textContent = fmt(vA);
      if (eB) eB.textContent = fmt(vB);
    },
  },
};

defs.floatA = counter({ title: 'MTU A - MTAJI', right: 'FLOAT 100%', label: 'Mtaji uliowekwa float',
  value: 10000000, accent: '#f87171', sub: 'Bidhaa: 0   |   Mzunguko: 0',
  foot: 'Hela yote imefungwa kwenye float. Hakuna mtaji unaozunguka.' });
defs.dayA = counter({ title: 'MTU A - SIKU MOJA', right: 'FLOAT 100%', label: 'Faida ya siku',
  value: 25000, accent: '#f87171', sub: '25,000 kwa siku   |   10M zote hazijazunguka',
  foot: 'Akitaka mzigo mpya, anakwenda benki. Akibiwa, ameumia.' });
defs.yearA = counter({ title: 'MTU A - MWAKA 1', right: '365 siku', label: 'Jumla ya faida mwaka mmoja',
  value: 9125000, accent: '#f87171', sub: '25,000 x 365 = 9,125,000',
  foot: 'Mtaji bado ule ule wa milioni 10. Haujazidi.' });
defs.dayB = counter({ title: 'MTU B - SIKU MOJA', right: 'FLOAT + STOO', label: 'Faida ya siku',
  value: 95000, accent: '#10b981', sub: 'float 4M + bidhaa 6M   |   mzunguko wa haraka',
  foot: 'Pesa za wateja zinarejea kwa bidhaa, bila kwenda benki.' });

export function createPanel(el) {
  let kind = '';
  return {
    show(k, p) {
      const d = defs[k];
      if (!d) { el.classList.remove('on'); kind = ''; return; }
      if (k !== kind) { kind = k; el.style.borderColor = d.accent; el.innerHTML = d.html; }
      d.update(p);
      el.classList.add('on');
    },
    hide() { if (kind) { el.classList.remove('on'); kind = ''; } },
  };
}
'''
Path("web/panel.js").write_text(js.strip() + "\n", encoding="utf-8")
print("panel.js ok")
