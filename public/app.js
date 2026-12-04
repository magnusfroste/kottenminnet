/* app.js – Kotten och minnesraden.
   Minnesrad för förskoleklass och åk 1–3 (Lgr22 MA.1-3.1.1, ordning och antal).
   Allt ritas i kod, ingen bildfil, ingen talsyntes – bara förinspelade mp3 via __rost. */
(function () {
'use strict';
const D = window.KM;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 0, i: 0, stjarnor: [0, 0, 0], fas: 'vila', t: 0, visade: 0,
  forsok: 0, slot: [], tray: [], ljud: true, klart: false, puls: 0, senTryck: 0
};

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}
function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- Kotten (samma figur som i hela familjen) ---------- */
function kotten(uttryck) {
  const mun = {
    glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2',
    hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0',
    nyfiken: 'M46 64 a10 10 0 0 0 20 0'
  }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- ljud (WebAudio, skapas vid första tryck) ---------- */
let AC = null;
function pip(frek, dur, typ) {
  if (!S.ljud) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = typ || 'sine';
    o.frequency.value = frek;
    g.gain.value = 0.06;
    o.connect(g); g.connect(AC.destination);
    const n = AC.currentTime;
    o.start(n);
    g.gain.exponentialRampToValueAtTime(0.0008, n + dur);
    o.stop(n + dur + 0.02);
  } catch (e) {}
}

/* ---------- canvas och layout ---------- */
let duk, ctx, scen;
const L = { w: 0, h: 0, slotR: [], trayR: [], slotS: 0, trayS: 0 };

function layout() {
  if (!scen) return;
  const r = scen.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  L.w = r.width; L.h = r.height;
  const w = L.w, h = L.h;

  const n = D.nivaer[S.niva].antal;
  const m = S.tray.length || n;

  /* raden högst upp */
  const gap = Math.max(8, w * 0.015);
  let slotS = Math.min((w * 0.94 - (n - 1) * gap) / n, h * 0.32);
  slotS = Math.max(44, slotS);
  L.slotS = slotS;
  L.slotR = [];
  const x0 = (w - (n * slotS + (n - 1) * gap)) / 2;
  const rowY = Math.max(4, h * 0.05);
  for (let k = 0; k < n; k += 1) {
    L.slotR.push({ x: x0 + k * (slotS + gap), y: rowY, w: slotS, h: slotS });
  }

  /* lådan under */
  const gap2 = Math.max(6, w * 0.012);
  const minTile = Math.max(56, Math.min(96, w / 8));
  const maxCols = Math.max(1, Math.floor((w * 0.96 + gap2) / (minTile + gap2)));
  const cols = Math.min(m, maxCols);
  const rows = Math.ceil(m / cols);
  const topp = rowY + slotS + h * 0.06;
  const availH = h - topp - h * 0.03;
  let trayS = Math.min((w * 0.96 - (cols - 1) * gap2) / cols,
                       (availH - (rows - 1) * gap2) / rows, 150);
  trayS = Math.max(40, trayS);
  L.trayS = trayS;
  L.trayR = [];
  const totW = cols * trayS + (cols - 1) * gap2;
  const totH = rows * trayS + (rows - 1) * gap2;
  const tx = (w - totW) / 2;
  const ty = topp + Math.max(0, (availH - totH) / 2);
  for (let k = 0; k < m; k += 1) {
    const c = k % cols, rI = Math.floor(k / cols);
    L.trayR.push({ x: tx + c * (trayS + gap2), y: ty + rI * (trayS + gap2), w: trayS, h: trayS });
  }
}

/* ---------- rita en sak ---------- */
function ritaSak(x, y, s, typ) {
  const r = s * 0.5;
  ctx.save();
  ctx.translate(x, y);
  if (typ === 'ekollon') {
    ctx.fillStyle = '#A97245';
    ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 0.52, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6E4A2A';
    ctx.beginPath(); ctx.ellipse(0, -r * 0.24, r * 0.6, r * 0.38, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-r * 0.07, -r * 0.72, r * 0.14, r * 0.2);
  } else if (typ === 'lingon') {
    ctx.fillStyle = '#C9453D';
    ctx.beginPath(); ctx.arc(0, r * 0.06, r * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.18, r * 0.14, 0, Math.PI * 2); ctx.fill();
  } else if (typ === 'blabar') {
    ctx.fillStyle = '#44549B';
    const pts = [[-r * 0.3, r * 0.2], [r * 0.28, r * 0.16], [0, -r * 0.34]];
    pts.forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.3, 0, Math.PI * 2); ctx.fill();
    });
  } else if (typ === 'svamp') {
    ctx.fillStyle = '#F3E7D3';
    ctx.beginPath(); ctx.roundRect(-r * 0.2, -r * 0.05, r * 0.4, r * 0.66, r * 0.1); ctx.fill();
    ctx.fillStyle = '#C9453D';
    ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 0.66, r * 0.5, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.3, r * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.22, -r * 0.24, r * 0.08, 0, Math.PI * 2); ctx.fill();
  } else if (typ === 'lov') {
    ctx.fillStyle = '#5C8F4E';
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.5);
    ctx.quadraticCurveTo(-r * 0.7, -r * 0.5, r * 0.2, -r * 0.62);
    ctx.quadraticCurveTo(r * 0.75, r * 0.05, -r * 0.55, r * 0.5);
    ctx.fill();
    ctx.strokeStyle = '#3C6634'; ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.44); ctx.lineTo(r * 0.18, -r * 0.34); ctx.stroke();
  } else if (typ === 'kotte') {
    ctx.fillStyle = '#8A5A33';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.68);
    ctx.quadraticCurveTo(r * 0.55, -r * 0.1, r * 0.28, r * 0.55);
    ctx.quadraticCurveTo(0, r * 0.74, -r * 0.28, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.55, -r * 0.1, 0, -r * 0.68);
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,44,24,.55)'; ctx.lineWidth = Math.max(1.5, r * 0.055);
    for (let k = 1; k <= 3; k += 1) {
      ctx.beginPath();
      ctx.moveTo(-r * (0.34 - k * 0.05), -r * 0.3 + k * r * 0.24);
      ctx.quadraticCurveTo(0, -r * 0.16 + k * r * 0.24, r * (0.34 - k * 0.05), -r * 0.3 + k * r * 0.24);
      ctx.stroke();
    }
  } else if (typ === 'blomma') {
    ctx.fillStyle = '#E8B94A';
    for (let k = 0; k < 5; k += 1) {
      const a = -Math.PI / 2 + k * (Math.PI * 2 / 5);
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.27, r * 0.27, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFF8E8';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
  } else { /* sten */
    ctx.fillStyle = '#8C8A84';
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, r * 0.3);
    ctx.quadraticCurveTo(-r * 0.6, -r * 0.36, -r * 0.08, -r * 0.56);
    ctx.quadraticCurveTo(r * 0.56, -r * 0.42, r * 0.62, r * 0.12);
    ctx.quadraticCurveTo(r * 0.5, r * 0.58, -r * 0.1, r * 0.56);
    ctx.quadraticCurveTo(-r * 0.55, r * 0.5, -r * 0.62, r * 0.3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath(); ctx.ellipse(-r * 0.18, -r * 0.22, r * 0.18, r * 0.1, -0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function ruta(x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

function rita() {
  const w = L.w, h = L.h;
  ctx.clearRect(0, 0, w, h);
  const n = D.nivaer[S.niva].antal;
  const rad = D.rundor[S.iGlobal].rad;
  const visaRad = S.fas === 'visa' || S.fas === 'visaigen';

  /* --- raden --- */
  L.slotR.forEach(function (b, k) {
    const syns = S.slot[k] || (visaRad && k < S.visade);
    const typ = S.slot[k] || (syns ? rad[k] : null);
    ctx.save();
    ruta(b.x, b.y, b.w, b.h, Math.max(8, b.w * 0.16));
    ctx.fillStyle = typ ? '#FFFFFF' : 'rgba(227,217,199,.35)';
    ctx.fill();
    ctx.lineWidth = 3;
    if (typ) {
      ctx.strokeStyle = S.fas === 'ratt' ? '#4F8F52' : (S.fas === 'fel' || S.fas === 'visaigen') ? '#E8B94A' : '#E3D9C7';
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = '#D8CCB6';
      ctx.setLineDash([7, 6]);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    if (typ) ritaSak(b.x + b.w / 2, b.y + b.h / 2, b.w * 0.78, typ);
    ctx.restore();
  });

  /* pulserande ring på nästa tomma ruta när barnet ska trycka */
  if (S.fas === 'spela') {
    const tom = S.slot.indexOf(null);
    if (tom >= 0) {
      const b = L.slotR[tom];
      const a = 0.35 + 0.35 * Math.sin(S.puls / 320);
      ctx.save();
      ctx.strokeStyle = 'rgba(42,111,127,' + a.toFixed(3) + ')';
      ctx.lineWidth = 5;
      ruta(b.x - 5, b.y - 5, b.w + 10, b.h + 10, Math.max(10, b.w * 0.18));
      ctx.stroke();
      ctx.restore();
    }
  }

  /* --- lådan --- */
  L.trayR.forEach(function (b, k) {
    const sak = S.tray[k];
    if (!sak || !sak.kvar) return;
    ctx.save();
    ruta(b.x, b.y, b.w, b.h, Math.max(8, b.w * 0.16));
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(44,42,38,.10)';
    ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#E3D9C7'; ctx.lineWidth = 2; ctx.stroke();
    ritaSak(b.x + b.w / 2, b.y + b.h / 2, b.w * 0.72, sak.typ);
    /* ledtråd: pulsa rätt bricka efter två fel, och i allra första rundan
       om barnet tvekar – då visas var man trycker utan ett ord */
    if (S.fas === 'spela' && S.slot.indexOf(null) >= 0 &&
        (S.forsok >= 2 || (S.niva === 0 && S.i === 0 && S.senTryck > 2500))) {
      const behov = rad[S.slot.indexOf(null)];
      if (sak.typ === behov) {
        const a = 0.4 + 0.4 * Math.sin(S.puls / 260);
        ctx.strokeStyle = 'rgba(232,185,74,' + a.toFixed(3) + ')';
        ctx.lineWidth = 5;
        ruta(b.x - 4, b.y - 4, b.w + 8, b.h + 8, Math.max(10, b.w * 0.18));
        ctx.stroke();
      }
    }
    ctx.restore();
  });
}

/* ---------- spel ---------- */
S.iGlobal = 0;

function rundorFor(niva) {
  return D.rundor.map(function (r, k) { return { r: r, k: k }; })
    .filter(function (o) { return o.r.niva === niva + 1; })
    .map(function (o) { return o.k; });
}

function blanda(a) {
  const b = a.slice();
  for (let k = b.length - 1; k > 0; k -= 1) {
    const j = Math.floor(Math.random() * (k + 1));
    const t = b[k]; b[k] = b[j]; b[j] = t;
  }
  return b;
}

function startaNiva(nr) {
  S.niva = nr;
  S.stjarnor[nr] = 0;
  S.klart = false;
  $('#nivaKnapp').textContent = String(nr + 1);
  $('#ruta').hidden = true;
  $('#spel').hidden = false;
  $('#hud').hidden = false;
  startaRunda(0);
}

function startaRunda(idx) {
  const lista = rundorFor(S.niva);
  S.i = idx;
  S.iGlobal = lista[idx];
  const rad = D.rundor[S.iGlobal].rad;
  const nv = D.nivaer[S.niva];
  S.slot = rad.map(function () { return null; });
  S.forsok = 0;

  /* lådan: radens saker + lockbeten som inte finns i raden */
  const egna = rad.slice();
  const lediga = D.typer.filter(function (t) { return rad.indexOf(t) < 0; });
  const extra = blanda(lediga).slice(0, nv.extra);
  S.tray = blanda(egna.concat(extra)).map(function (t) { return { typ: t, kvar: true }; });

  S.fas = 'visa';
  S.t = 0;
  S.visade = 0;
  S.senTryck = 0;
  layout();
  rita();
  uppdateraHud();
  skicka('round_start');
  tala(idx === 0 ? nv.intro : D.fraser.titta);
}

function uppdateraHud() {
  const lista = rundorFor(S.niva);
  let sum = 0;
  S.stjarnor.forEach(function (v) { sum += v; });
  $('#stjarnText').textContent = String(sum);
  const p = $('#prickar');
  p.innerHTML = '';
  for (let k = 0; k < lista.length; k += 1) {
    const i = document.createElement('i');
    if (k < S.i) i.className = 'fylld';
    p.appendChild(i);
  }
}

function laggTill(k) {
  const tom = S.slot.indexOf(null);
  if (tom < 0) return;
  const sak = S.tray[k];
  if (!sak || !sak.kvar) return;
  sak.kvar = false;
  S.slot[tom] = sak.typ;
  pip(520 + tom * 90, 0.12, 'triangle');
  S.senTryck = 0;
  if (S.slot.indexOf(null) < 0) {
    setTimeout(kontrollera, 260);
  } else {
    rita();
  }
}

function taBort(k) {
  const typ = S.slot[k];
  if (!typ) return;
  const t = S.tray.filter(function (s) { return s.typ === typ && !s.kvar; })[0];
  if (t) t.kvar = true;
  S.slot[k] = null;
  pip(320, 0.1, 'sine');
  rita();
}

function kontrollera() {
  const rad = D.rundor[S.iGlobal].rad;
  const ratt = S.slot.every(function (t, k) { return t === rad[k]; });
  S.t = 0;
  if (ratt) {
    S.fas = 'ratt';
    if (S.forsok === 0) S.stjarnor[S.niva] += 1;
    pip(660, 0.16, 'triangle');
    setTimeout(function () { pip(880, 0.22, 'triangle'); }, 150);
    tala(D.fraser.ratt);
    skicka('round_done', 100);
    uppdateraHud();
  } else {
    S.fas = 'fel';
    S.forsok += 1;
    pip(210, 0.22, 'sine');
    tala(D.fraser.nästan);
  }
  rita();
}

function nasta() {
  const lista = rundorFor(S.niva);
  if (S.i + 1 < lista.length) {
    startaRunda(S.i + 1);
  } else {
    nivaKlar();
  }
}

function nivaKlar() {
  const sista = S.niva === 2;
  tala(sista ? D.fraser.slut : D.fraser['klar' + (S.niva + 1)]);
  skicka('level', S.niva + 1);
  S.fas = 'vila';
  let sum = 0;
  S.stjarnor.forEach(function (v) { sum += v; });
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? '' : '';
  $('#rutaSiffra').textContent = '★ ' + sum + (sista ? '/15' : '/' + (S.niva + 1) * 5);
  $('#ruta').hidden = false;
  $('#rutaKnapp').focus();
  if (sista) { S.klart = true; skicka('round_done', 100); }
}

/* ---------- klocka ---------- */
let sistaTid = 0;
function step(ms) {
  S.puls += ms;
  if (S.fas === 'visa') {
    const nv = D.nivaer[S.niva];
    S.t += ms;
    const ny = Math.min(nv.antal, Math.floor(S.t / nv.intervall) + 1);
    if (ny !== S.visade) { S.visade = ny; pip(700, 0.1, 'sine'); rita(); }
    if (S.t >= (nv.antal - 1) * nv.intervall + nv.hall) {
      S.fas = 'spela';
      S.t = 0;
      tala(D.fraser.dinTur);
      rita();
    }
  } else if (S.fas === 'spela') {
    S.t += ms;
    S.senTryck += ms;
    /* första rundan: visa var man trycker om barnet tvekar */
    rita();
  } else if (S.fas === 'ratt') {
    S.t += ms;
    if (S.t > 1000) { S.t = 0; nasta(); }
  } else if (S.fas === 'fel') {
    S.t += ms;
    if (S.t > 1500) {
      S.t = 0;
      S.fas = 'visaigen';
      S.visade = D.rundor[S.iGlobal].rad.length;
      S.slot = S.slot.map(function () { return null; });
      S.tray.forEach(function (s) { s.kvar = true; });
      rita();
    }
  } else if (S.fas === 'visaigen') {
    S.t += ms;
    if (S.t > 1800) {
      S.t = 0;
      S.fas = 'spela';
      S.visade = 0;
      tala(D.fraser.dinTur);
      rita();
    }
  }
}

function loop(ts) {
  const dt = sistaTid ? Math.min(120, ts - sistaTid) : 16;
  sistaTid = ts;
  sistaFrame = Date.now();
  if (S.fas !== 'vila') step(dt);
  requestAnimationFrame(loop);
}

/* vakt: i en flik i bakgrunden stannar rAF, då driver intervallet klockan */
let sistaFrame = Date.now();
setInterval(function () {
  if (document.hidden) return;
  if (Date.now() - sistaFrame > 320 && S.fas !== 'vila') step(100);
}, 120);

/* ---------- inmatning ---------- */
function punkt(ev) {
  const r = duk.getBoundingClientRect();
  return { x: ev.clientX - r.left, y: ev.clientY - r.top };
}
function inne(b, p) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

function tryck(p) {
  if (S.fas === 'spela') {
    for (let k = 0; k < L.trayR.length; k += 1) {
      if (S.tray[k] && S.tray[k].kvar && inne(L.trayR[k], p)) { laggTill(k); return true; }
    }
    for (let k = 0; k < L.slotR.length; k += 1) {
      if (S.slot[k] && inne(L.slotR[k], p)) { taBort(k); return true; }
    }
  }
  return false;
}

function koppla() {
  scen = $('#duk');
  duk = $('#duk');
  ctx = duk.getContext('2d');

  duk.addEventListener('pointerdown', function (ev) {
    ev.preventDefault();
    if (!AC && S.ljud) pip(1, 0.01, 'sine');
    tryck(punkt(ev));
  }, { passive: false });

  window.addEventListener('resize', function () { layout(); if (S.fas !== 'vila') rita(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { layout(); if (S.fas !== 'vila') rita(); }, 250); });

  $('#spela').addEventListener('click', function () {
    $('#startskarm').hidden = true;
    $('#hud').hidden = false;
    $('#spel').hidden = false;
    layout();
    startaNiva(0);
  });

  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % 3);
  });

  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', S.ljud ? 'true' : 'false');
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) { if (window.__rostStopp) window.__rostStopp(); skicka('sound_off'); }
  });

  $('#rutaKnapp').addEventListener('click', function () {
    if (S.niva < 2) startaNiva(S.niva + 1);
    else startaNiva(0);
  });

  requestAnimationFrame(loop);
}

document.addEventListener('DOMContentLoaded', function () {
  $('#startkotte').innerHTML = kotten('glad');
  koppla();
  layout();
});

/* för test: window.__km */
window.__km = {
  S: S, L: L, startaNiva: startaNiva, startaRunda: startaRunda, step: step,
  tryck: tryck, kontrollera: kontrollera, rita: rita, layout: layout,
  runda: function () { return D.rundor[S.iGlobal]; },
  facit: function () { return D.rundor[S.iGlobal].rad.slice(); }
};
})();
