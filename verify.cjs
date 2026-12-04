#!/usr/bin/env node
/* verify.cjs – Kotten och minnesraden.
   Kontrollerar innehållet, inte appen: att varje rad är lösbar på exakt ett sätt,
   att lådan innehåller rätt saker, att varje mening har en mp3-fil och att
   Lgr22-citatet är ordagrant. Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rot = __dirname;
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(rot, 'public/data.js'), 'utf8'), ctx);
const D = ctx.window.KM;

let fel = 0, koll = 0;
function ok(villkor, text) {
  koll += 1;
  if (!villkor) { fel += 1; console.log('FEL:', text); }
}

/* 1. datamodellen */
ok(Array.isArray(D.typer) && D.typer.length === 8, 'åtta sorters saker');
ok(D.nivaer.length === 3, 'tre nivåer');
ok(D.rundor.length === 15, '15 rundor');

/* 2. varje nivå har fem rundor och rätt antal saker */
[1, 2, 3].forEach(function (n) {
  const r = D.rundor.filter(function (x) { return x.niva === n; });
  ok(r.length === 5, 'nivå ' + n + ' har fem rundor');
  const nv = D.nivaer[n - 1];
  r.forEach(function (x, i) {
    ok(x.rad.length === nv.antal, 'nivå ' + n + ' runda ' + (i + 1) + ' har ' + nv.antal + ' saker');
    const unika = new Set(x.rad);
    ok(unika.size === x.rad.length, 'nivå ' + n + ' runda ' + (i + 1) + ' har bara olika saker');
    x.rad.forEach(function (t) {
      ok(D.typer.indexOf(t) >= 0, 'okänd sak: ' + t);
    });
  });
});

/* 3. svårigheten stiger: fler saker och kortare visning per nivå */
ok(D.nivaer[0].antal < D.nivaer[1].antal && D.nivaer[1].antal < D.nivaer[2].antal,
   'antalet saker stiger 3 → 4 → 5');
ok(D.nivaer[0].intervall > D.nivaer[1].intervall && D.nivaer[1].intervall > D.nivaer[2].intervall,
   'visningstiden per sak blir kortare');
ok(D.nivaer[2].extra === 2 && D.nivaer[0].extra === 0, 'bara nivå 3 har lockbeten');

/* 4. lådan: radens saker plus lockbeten som inte finns i raden, aldrig dubbletter */
D.rundor.forEach(function (x, i) {
  const nv = D.nivaer[x.niva - 1];
  const lediga = D.typer.filter(function (t) { return x.rad.indexOf(t) < 0; });
  ok(lediga.length >= nv.extra, 'runda ' + (i + 1) + ' har lockbeten att ta av');
  /* en låda byggd av radens saker + nv.extra andra saker har alltid exakt en lösning,
     eftersom radens saker är olika och bara de hör till raden */
  const låda = x.rad.concat(lediga.slice(0, nv.extra));
  ok(new Set(låda).size === låda.length, 'runda ' + (i + 1) + ': inga dubbletter i lådan');
  ok(x.rad.every(function (t) { return låda.indexOf(t) >= 0; }), 'runda ' + (i + 1) + ': radens saker finns i lådan');
});

/* 5. varje mening appen säger har en mp3-fil */
const lines = fs.readFileSync(path.join(rot, 'public/ljud/lines.js'), 'utf8');
const karta = {};
lines.replace(/"([^"]+)":\s*"([^"]+)"/g, function (_, t, id) { karta[t] = id; });
const meningar = [D.fraser.start, D.fraser.titta, D.fraser.dinTur, D.fraser.ratt,
  D.fraser.nästan, D.fraser.klar1, D.fraser.klar2, D.fraser.klar3, D.fraser.slut, D.fraser.ordning]
  .concat(D.nivaer.map(function (n) { return n.intro; }));
meningar.forEach(function (m) {
  ok(!!karta[m], 'mening saknar mp3: ' + m);
  if (karta[m]) {
    const p = path.join(rot, 'public/ljud', karta[m] + '.mp3');
    ok(fs.existsSync(p) && fs.statSync(p).size > 4000, 'mp3-filen är för liten: ' + karta[m]);
  }
});
ok(Object.keys(karta).length === new Set(meningar).size, 'inga onödiga nycklar i lines.js');

/* 6. ingen talsyntes någonstans i koden */
['public/app.js', 'public/index.html', 'public/ljud/rosten.js'].forEach(function (f) {
  const s = fs.readFileSync(path.join(rot, f), 'utf8');
  ok(s.indexOf('speechSynthesis') < 0, 'talsyntes i ' + f);
});

/* 7. ordagrant Lgr22-citat och kodsnutten */
const html = fs.readFileSync(path.join(rot, 'public/index.html'), 'utf8');
const citat = 'Naturliga tal och deras egenskaper samt hur talen delas upp och används för att ange antal och ordning.';
ok(html.indexOf(citat) >= 0, 'Lgr22-citatet är inte ordagrant');
ok(html.indexOf('https://www.skolappar.org/kotten.js') >= 0, 'kodsnutten saknas');
ok(html.indexOf('lang="sv"') >= 0, 'sidan är inte märkt som svenska');

/* 8. scriptordningen: lines.js före rosten.js, data.js före app.js */
ok(html.indexOf('ljud/lines.js') < html.indexOf('ljud/rosten.js'), 'lines.js måste laddas före rosten.js');
ok(html.indexOf('data.js') < html.indexOf('app.js'), 'data.js måste laddas före app.js');

console.log((fel ? 'FEL' : '0 fel') + ' – ' + D.rundor.length + ' rundor, ' + koll + ' kontroller');
process.exit(fel ? 1 : 0);
