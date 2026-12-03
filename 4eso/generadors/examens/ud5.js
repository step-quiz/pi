#!/usr/bin/env node
/*
  4eso/generadors/examens/ud5.js · examen de la Unitat 5 (La paràbola)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. El model és ud1.js.

      LLAVOR=1234 node 4eso/generadors/examens/ud5.js   →  el mateix, amb una llavor (gràfiques i xifres diferents)
      node 4eso/generadors/examens/ud5.js   →  4eso/docx/examen-ud5-alumnat.docx
                                                4eso/docx/examen-ud5-solucionari.docx

  D'on surt cada cosa:
  · Els apartats a), b), c) i d), dels exercicis de u5/fitxa.html i del seu solucionari.
    On la fitxa no en tenia prou, n'hi ha un de nou, i al solucionari porta la marca «nou».
  · Les gràfiques es dibuixen aquí amb la mateixa funció que generadors/gen_grafics.py
    (graf(), portada a JavaScript) i els mateixos paràmetres: són les de la fitxa. Les que
    van de dues en dues porten la lletra a 28, com les de costat de la fitxa, perquè al
    paper no baixi de 12 pt. Les noves (l'arc d'un pont, l'arc d'una porta i dues
    funcions de l'exercici 7) segueixen el mateix patró.
  · Sense les preguntes obertes de la fitxa (6f, 7c i 8e).
  · La regla trencada de la fitxa (ex. 2, el vèrtex que és un mínim i sense talls) hi és.
  Fet el 30/9/2026. Els apartats «nou», revisats el mateix dia per encàrrec del docent.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;
const { AlignmentType, TableRow } = X.docx;

const cal = (cond, msg) => { if (!cond) throw new Error("ud5.js: " + msg); };
const f = (x, d = 2) => String(Math.round(x * 10 ** d) / 10 ** d).replace(".", ",").replace("-", "−");
const nb = s => s.replace(/ = /g, " = ").replace(/([+−]) (?=\d)/g, "$1 ");
const txt = s => dada(nb(s), undefined, { esq: true });
const LL = ["b)", "c)", "d)"];

/* ------------------------------------------------ les gràfiques (graf) -- */
/* La mateixa geometria de generadors/gen_grafics.py: 560 × 300, marges 54 i 20,
   graella a les marques, halo blanc sota els rètols. */
const W = 560, H = 300, ML = 54, MR = 20;
function marques(vmin, vmax, pas) {
  let k = Math.ceil(vmin / pas - 1e-9); const out = [];
  while (k * pas <= vmax + 1e-9) { out.push(Math.round(k * pas * 1e10) / 1e10); k++; }
  return out;
}
function rotul(x, y, text, fs, ancora = "middle", gruix = 400, color = "#5E5E5E") {
  const comu = `x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${ancora}" font-size="${fs}" font-weight="${gruix}" font-family="Verdana"`;
  return `<text ${comu} fill="#fff" stroke="#fff" stroke-width="${(fs * 0.28).toFixed(1)}" stroke-linejoin="round">${text}</text>` +
         `<text ${comu} fill="${color}">${text}</text>`;
}
function graf(a, b, c, xmin, xmax, ymin, ymax, xstep, ystep, etiqx, etiqy, { decX = 0, decY = 0, fs = 20 } = {}) {
  const MT = fs + 14, MB = 2 * fs + 16;
  const px = x => ML + (x - xmin) / (xmax - xmin) * (W - ML - MR);
  const py = y => H - MB - (y - ymin) / (ymax - ymin) * (H - MB - MT);
  const n = (v, d) => { let s = v.toFixed(d); if (d) s = s.replace(/0+$/, "").replace(/\.$/, "");
                        return (s === "-0" ? "0" : s).replace(".", ",").replace("-", "−"); };
  const xs = marques(xmin, xmax, xstep), ys = marques(ymin, ymax, ystep);
  const o = [];
  xs.forEach(x => o.push(`<line x1="${px(x).toFixed(1)}" y1="${py(ymin).toFixed(1)}" x2="${px(x).toFixed(1)}" y2="${py(ymax).toFixed(1)}" stroke="#D4D4D4" stroke-width="1"/>`));
  ys.forEach(y => o.push(`<line x1="${px(xmin).toFixed(1)}" y1="${py(y).toFixed(1)}" x2="${px(xmax).toFixed(1)}" y2="${py(y).toFixed(1)}" stroke="#D4D4D4" stroke-width="1"/>`));
  const y0 = ymin <= 0 && 0 <= ymax ? 0 : ymin, x0 = xmin <= 0 && 0 <= xmax ? 0 : xmin;
  o.push(`<line x1="${px(xmin).toFixed(1)}" y1="${py(y0).toFixed(1)}" x2="${px(xmax).toFixed(1)}" y2="${py(y0).toFixed(1)}" stroke="#000" stroke-width="2.5"/>`);
  o.push(`<line x1="${px(x0).toFixed(1)}" y1="${py(ymin).toFixed(1)}" x2="${px(x0).toFixed(1)}" y2="${py(ymax).toFixed(1)}" stroke="#000" stroke-width="2.5"/>`);
  const r = [];
  const ampleX = Math.max(...xs.map(x => n(x, decX).length)) * fs * 0.62 + fs * 0.6;
  const cadaX = px(xs[1]) - px(xs[0]) >= ampleX ? 1 : 2;
  const cadaY = py(ys[0]) - py(ys[1]) >= fs * 1.25 ? 1 : 2;
  xs.forEach(x => { if (Math.abs(x - x0) > 1e-9 && Math.round(x / xstep) % cadaX === 0) r.push(rotul(px(x), py(y0) + fs + 6, n(x, decX), fs)); });
  ys.forEach(y => { if (Math.abs(y - y0) > 1e-9 && Math.round(y / ystep) % cadaY === 0) r.push(rotul(px(x0) - 8, py(y) + fs * 0.35, n(y, decY), fs, "end")); });
  if (etiqx) r.push(rotul(W - MR, H - 8, etiqx, fs, "end"));
  if (etiqy) r.push(rotul(px(x0) + 8, MT - 10, etiqy, fs, "start"));
  const trams = []; let ara = [];
  for (let i = 0; i <= 800; i++) {
    const xv = xmin + (xmax - xmin) * i / 800, yv = a * xv * xv + b * xv + c;
    if (yv >= ymin - 1e-9 && yv <= ymax + 1e-9) ara.push(`${px(xv).toFixed(1)},${py(yv).toFixed(1)}`);
    else if (ara.length) { trams.push(ara); ara = []; }
  }
  if (ara.length) trams.push(ara);
  trams.forEach(t => o.push(`<polyline points="${t.join(" ")}" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`));
  return X.SVG(`0 0 ${W} ${H}`, W, H, `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>` + o.join("") + r.join(""));
}

const vertex = (a, b, c) => [-b / (2 * a), c - b * b / (4 * a)];
const talls = (a, b, c) => { const d = b * b - 4 * a * c; if (d < 0) return [];
  return [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)].sort((p, q) => p - q); };

/* Dues gràfiques de costat, cadascuna amb el seu rètol a sobre. */
const COSTAT = 8.9;
function duo(parells) {
  return () => {
    const w = Math.floor(X.AMPLE / 2);
    const cel = ([nom, rot, alt]) => X.cela([
      X.par(X.run(rot, { size: X.mig(X.MIDA.context), color: X.G.gris2 }), { keepNext: true, spacing: { after: X.tw(3) } }),
      X.par(X.imatge(nom, COSTAT, COSTAT * H / W, alt), { alignment: AlignmentType.CENTER, keepNext: true }),
    ], { w, va: X.docx.VerticalAlign.TOP });
    const files = [];
    for (let i = 0; i < parells.length; i += 2)
      files.push(new TableRow({ cantSplit: true, children: [cel(parells[i]), cel(parells[i + 1])] }));
    return X.taula([w, X.AMPLE - w], files);
  };
}
const una = (nom, cm, alt) => () => X.par(X.imatge(nom, cm, cm * H / W, alt), { alignment: AlignmentType.CENTER, keepNext: true });

/* Les gràfiques es registren amb un nom que surt dels paràmetres: la mateixa gràfica, el mateix nom. */
const DOS = { fs: 28 };
function reg(g, fix) {
  const clau = JSON.stringify(g); let h = 5381;
  for (let i = 0; i < clau.length; i++) h = ((h * 33) ^ clau.charCodeAt(i)) >>> 0;
  const nom = fix || "u5_" + h.toString(36);
  X.registra(nom, graf(...g));
  return nom;
}
// Una paràbola que s'obre cap avall, de 0 a 2h, amb el vèrtex a (h, k).
const avall = (h, k, ex, ey) => [-k / (h * h), 2 * k / h, 0, 0, 2 * h + (h >= 2 ? 0.6 : 0.4), 0, k + 1, h < 2 ? 0.5 : 1,
  k + 1 <= 7 ? 1 : 2, ex, ey, { decX: h < 2 ? 1 : 0, ...DOS }];
const llegeix = (h, k) => `(${h} , ${k})`;

/* ------------------------------------------------------------ les dades -- */
/* Les gràfiques fixes són les de generadors/gen_grafics.py i gen_grafics5.py. Les de costat, amb fs 28. */
function dadesFixes() {
  return {
    arcs: [{ nom: "pilota", h: 1, k: 5, g: [-5, 10, 0, 0, 2.4, 0, 6, 0.5, 1, "temps (s)", "altura (m)", { decX: 1, ...DOS }] },
           { nom: "sortidor", h: 2, k: 2, g: [-0.5, 2, 0, 0, 4.6, 0, 3, 1, 0.5, "distància (m)", "altura (m)", { decY: 1, ...DOS }] },
           { nom: "pont", h: 3, k: 9, g: [-1, 6, 0, 0, 6.6, 0, 10, 1, 2, "distància (m)", "altura (m)", DOS] },
           { nom: "porta", h: 1, k: 2, g: [-2, 4, 0, 0, 2.4, 0, 3, 0.5, 1, "distància (m)", "altura (m)", { decX: 1, ...DOS }] }],
    tarifa: { nom: "tarifa", h: 4, k: 4, g: [1, -8, 20, 0, 8, 0, 22, 1, 2, "peces", "cost (€)"] },
    signes: ["y = −5x² + 10x", "y = x² − 8x + 20", "y = −0,5x² + 2x", "y = 3x² − 12x"], aSigne: ["−5", "+1", "−0,5", "+3"],
    coet: { nom: "coet", h: 2, k: 20, y1: 15, g: [-5, 20, 0, 0, 4.4, 0, 22, 1, 2, "temps (s)", "altura (m)"] },
    eqs: [{ nom: "eq1", t: "x² − 5x + 6", r: [2, 3], g: [1, -5, 6, -0.4, 5.4, -2, 7, 1, 1, "x", "y", DOS] },
          { nom: "eq2", t: "x² − 4", r: [-2, 2], g: [1, 0, -4, -3.2, 3.2, -5, 6, 1, 1, "x", "y", DOS] },
          { nom: "eq3", t: "x² − 6x + 8", r: [2, 4], g: [1, -6, 8, -0.4, 6.4, -2, 9, 1, 1, "x", "y", DOS] },
          { nom: "eq4", t: "x² − 1", r: [-1, 1], g: [1, 0, -1, -2.4, 2.4, -2, 5, 1, 1, "x", "y", DOS] }],
    dofi: { nom: "dofi", h: 2, k: 3, g: [-0.75, 3, 0, 0, 4.4, 0, 3.6, 1, 1, "distància (m)", "altura (m)", DOS] },
    cable: { nom: "cable", h: 4, k: 2, g: [0.25, -2, 6, 0, 8.4, 0, 7.2, 1, 1, "distància (m)", "altura (m)", DOS] },
    nous: true,
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = { nous: false };
  // 1. quatre arcs que s'obren cap avall, de 0 a 2h
  const h1 = r.tria([1, 2]), k1 = r.tria([4, 5, 6, 7].filter(v => v !== h1 && v !== 2 * h1));
  const h2 = r.tria([2, 3]), k2 = r.tria([2, 3, 4]);
  const h3 = r.tria([3, 4]), k3 = r.tria([6, 8, 10]);
  const h4 = r.tria([1, 2]), k4 = r.tria([2, 3]);
  D.arcs = [{ h: h1, k: k1, g: avall(h1, k1, "temps (s)", "altura (m)") },
            { h: h2, k: k2, g: avall(h2, k2, "distància (m)", "altura (m)") },
            { h: h3, k: k3, g: avall(h3, k3, "distància (m)", "altura (m)") },
            { h: h4, k: k4, g: avall(h4, k4, "distància (m)", "altura (m)") }];
  // 2. la regla trencada: s'obre cap amunt, vèrtex (h, k) amb k > 0, cap tall
  const ht = r.tria([3, 4]), kt = r.tria([2, 4, 6]), ct = ht * ht + kt;
  D.tarifa = { h: ht, k: kt, g: [1, -2 * ht, ct, 0, 2 * ht, 0, ct + 2, 1, 2, "peces", "cost (€)"] };
  // 3. el signe del número de davant de x²
  const n1 = r.int(2, 9), b1 = 2 * r.int(1, 6), b2 = r.tria([4, 6, 8, 10]), c2 = r.int(5, 25);
  const n3 = r.tria(["0,5", "1,5", "2,5", "0,2", "0,4"]), b3 = r.int(1, 6), n4 = r.int(2, 5), b4 = r.tria([6, 8, 10, 12]);
  D.signes = [`y = −${n1}x² + ${b1}x`, `y = x² − ${b2}x + ${c2}`, `y = −${n3}x² + ${b3}x`, `y = ${n4}x² − ${b4}x`];
  D.aSigne = [`−${n1}`, "+1", `−${n3}`, `+${n4}`];
  // 6. el coet: l'altura al segon 1 ha de ser un nombre enter
  const [hc, kc] = r.tria([[2, 8], [2, 12], [2, 16], [2, 20], [3, 9], [3, 18]]);
  const yc = kc * (2 * hc - 1) / (hc * hc);
  cal(Number.isInteger(yc), "l'altura del coet al segon 1");
  D.coet = { h: hc, k: kc, y1: yc, g: [-kc / (hc * hc), 2 * kc / hc, 0, 0, 2 * hc + 0.4, 0, kc + 2, 1, kc + 2 <= 12 ? 1 : 2, "temps (s)", "altura (m)"] };
  // 7. els talls són les solucions: dues paràboles amb dues arrels positives i dues simètriques
  const [pa, qa] = r.tria([[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [2, 5], [3, 4]]);
  let [pb, qb] = r.tria([[1, 3], [1, 4], [2, 4], [2, 5], [3, 4], [1, 2]]);
  if (pb === pa && qb === qa) { [pb, qb] = (pa === 3 && qa === 4) ? [1, 2] : [3, 4]; }
  const m2 = r.tria([2, 3]);
  const pos = (p, q) => ({ t: `x² − ${p + q}x + ${p * q}`, r: [p, q], g: [1, -(p + q), p * q, -0.4, q + 2.4, -3, p * q + 1, 1, p * q > 5 ? 2 : 1, "x", "y", DOS] });
  const sim = m => ({ t: `x² − ${m * m}`, r: [-m, m], g: [1, 0, -m * m, -(m === 1 ? 2.4 : m + 1.2), m === 1 ? 2.4 : m + 1.2, -m * m - 1, m === 1 ? 5 : 6, 1, m === 3 ? 2 : 1, "x", "y", DOS] });
  D.eqs = [pos(pa, qa), sim(m2), pos(pb, qb), sim(1)];
  // 8. el dofí (cap avall) i el cable (cap amunt, sense talls)
  const hd = r.tria([2, 3]), kd = r.tria([2, 3, 4]);
  const hk = r.tria([2, 4]), kk = r.tria([1, 2, 3]), ck = hk * hk / 4 + kk;
  D.dofi = { h: hd, k: kd, g: [-kd / (hd * hd), 2 * kd / hd, 0, 0, 2 * hd + 0.4, 0, kd + 0.6, 1, 1, "distància (m)", "altura (m)", DOS] };
  D.cable = { h: hk, k: kk, g: [0.25, -hk / 2, ck, 0, 2 * hk + 0.4, 0, Math.round((ck + 1.2) * 10) / 10, 1, 1, "distància (m)", "altura (m)", DOS] };
  return D;
}

/* ------------------------------------------------------------- l'alumnat -- */
const LET4 = ["a", "b", "c", "d"];
const alumnatDe = D => {
  const A = D.arcs, nomsA = A.map(a => reg(a.g, a.nom)), tar = D.tarifa, coet = D.coet, E = D.eqs, S = D.signes;
  const nTar = reg(tar.g, tar.nom), nCoet = reg(coet.g, coet.nom), nE = E.map(e => reg(e.g, e.nom)), nDofi = reg(D.dofi.g, D.dofi.nom), nCable = reg(D.cable.g, D.cable.nom);
  const [p0, p1] = [A[0].h, A[0].k];
  return [
  ...X.exercici(1, "Llegeix el vèrtex i els punts de tall de cada gràfica.", {}, [
    duo([[nomsA[0], "a) Una pilota xutada.", `Paràbola de la pilota: puja de 0 a ${A[0].k} metres i torna a terra al segon ${2 * A[0].h}`],
         [nomsA[1], "b) Un sortidor d'aigua.", `Paràbola del sortidor, de 0 a ${2 * A[1].h} metres de distància`],
         [nomsA[2], "c) L'arc d'un pont.", `Paràbola de l'arc d'un pont, de 0 a ${2 * A[2].h} metres`],
         [nomsA[3], "d) L'arc d'una porta.", `Paràbola de l'arc d'una porta, de 0 a ${2 * A[3].h} metres`]]),
    () => X.espai(12, { keepNext: true }),
    X.taulaResposta([10, 30, 30, 30], ["", "Vèrtex", "Primer tall", "Segon tall"], [
      ["a)", ms(llegeix(p0, p1)), ms("0"), ms(String(2 * p0))],
      ["b)", "", "", ""], ["c)", "", "", ""], ["d)", "", "", ""],
    ]),
  ]),

  ...X.exercici(2, "Llegeix aquesta gràfica. Compte, que aquesta s'obre cap amunt.", {}, [
    X.context("El cost de fabricar peces en un taller."),
    una(nTar, 12.5, "Paràbola del cost, que s'obre cap amunt i no toca la línia de baix"),
    () => X.espai(10, { keepNext: true }),
    X.taulaResposta([10, 55, 35], ["", "Pregunta", "Resposta"], [
      ["a)", ms("Cap on s'obre?", undefined, { esq: true }), ms("Cap amunt")],
      ["b)", txt("Quin és el vèrtex?"), ""],
      ["c)", txt("És el punt més alt o el més baix?"), ""],
      ["d)", txt("Quants punts de tall té?"), ""],
    ]),
  ]),

  ...X.exercici(3, "Mira el número de davant de x² i digues cap on s'obre.", {}, [
    X.taulaResposta([10, 55, 35], ["", "L'expressió", "S'obre cap…"], [
      ["a)", ms(nb(S[0])), ms("avall")],
      ["b)", dada(nb(S[1])), ""],
      ["c)", dada(nb(S[2])), ""],
      ["d)", dada(nb(S[3])), ""],
    ]),
  ]),

  ...X.exercici(4, "Escriu el número del significat que correspon a cada element.", {}, [
    X.context("Torna a mirar la pilota de l'exercici 1."),
    X.context("1. La pilota surt de terra.   2. La pilota arriba al punt més alt."),
    X.context("3. La pilota torna a tocar terra.   4. Triga el mateix a pujar que a baixar."),
    X.taulaResposta([10, 60, 30], ["", "Element", "Número"], [
      ["a)", ms("El vèrtex", undefined, { esq: true }), ms("2")],
      ["b)", txt("El tall de l'esquerra"), ""],
      ["c)", txt("El tall de la dreta"), ""],
      ["d)", txt("L'eix de simetria"), ""],
    ]),
  ]),

  ...X.exercici(5, "Escriu si la lectura és correcta.", {}, [
    X.context("Sobre la gràfica de la pilota de l'exercici 1."),
    X.taulaResposta([10, 60, 30], ["", "Algú diu…", "Bé o malament?"], [
      ["a)", ms(nb(`El vèrtex és (${p1} , ${p0}).`), undefined, { esq: true }), ms("Malament")],
      ["b)", txt(`La pilota puja fins a ${p1} metres.`), ""],
      ["c)", txt(`La pilota toca terra al segon ${p1}.`), ""],
      ["d)", txt(`L'eix de simetria passa pel segon ${p0}.`), ""],
    ]),
  ]),

  ...X.exercici(6, "Llegeix la gràfica del coet i contesta.", {}, [
    X.context("Un coet d'aigua llançat des de terra."),
    una(nCoet, 12.5, `Paràbola del coet: puja fins a ${coet.k} metres i torna a terra al segon ${2 * coet.h}`),
    () => X.espai(10, { keepNext: true }),
    X.taulaResposta([10, 55, 35], ["", "Pregunta", "Resposta"], [
      ["a)", ms("Quina altura màxima arriba?", undefined, { esq: true }), ms(`${coet.k} m`)],
      ["b)", txt("En quin segon hi arriba?"), ""],
      ["c)", txt("Quan torna a terra?"), ""],
      ["d)", txt("Quina altura té al segon 1?"), ""],
    ]),
  ]),

  ...X.exercici(7, "Els punts de tall són les solucions de l'equació.", {}, [
    duo(E.map((e, i) => [nE[i], nb(`${LET4[i]}) y = ${e.t}`),
        i === 0 ? `Paràbola que talla la línia de baix al ${e.r[0]} i al ${e.r[1]}` : "Paràbola que talla la línia de baix a dos punts"])),
    () => X.espai(12, { keepNext: true }),
    X.taulaResposta([10, 45, 45], ["", "Talla al… i al…", "Les solucions de … = 0"], [
      ["a)", ms(`${E[0].r[0]} i ${E[0].r[1]}`), ms(nb(`x = ${E[0].r[0]} i x = ${E[0].r[1]}`))],
      ["b)", "", ""], ["c)", "", ""], ["d)", "", ""],
    ]),
  ]),

  ...X.exercici(8, "Llegeix les dues gràfiques i completa la taula.", {}, [
    duo([[nDofi, "Un dofí que salta fora de l'aigua.", "Paràbola del salt del dofí, que s'obre cap avall"],
         [nCable, "El cable d'un pont, sobre el riu.", "Paràbola del cable, que s'obre cap amunt i no toca el riu"]]),
    () => X.espai(12, { keepNext: true }),
    X.taulaResposta([8, 44, 24, 24], ["", "Pregunta", "El dofí", "El cable"], [
      ["a)", ms("On és el vèrtex?", undefined, { esq: true }), ms(llegeix(D.dofi.h, D.dofi.k)), ms(llegeix(D.cable.h, D.cable.k))],
      ["b)", txt("És el punt més alt o el més baix?"), "", ""],
      ["c)", txt("Quants punts de tall té?"), "", ""],
      ["d)", txt("On talla la línia de baix?"), "", ""],
    ]),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const solucionariDe = D => privat => {
  const A = D.arcs, tar = D.tarifa, coet = D.coet, E = D.eqs, S = D.signes, sg = D.aSigne;
  const nou = D.nous ? " nou" : "";
  return [
  ...sol.titol(5),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Fita d'assoliment esperada: *AN*, i AE possible al criteri 5.1. És la unitat on més pot lluir.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* a cada exercici, l'apartat a) resolt com a model i tres apartats per fer, amb els ítems i les gràfiques de la fitxa (_u5/fitxa.html_) i del seu solucionari. Sense les preguntes obertes de la fitxa (6f, 7c i 8e). Els apartats marcats «nou» no són a la fitxa; es van revisar el 30/9/2026 (el mateix tipus d'ítem que la fitxa, amb les xifres comprovades).",
    "*No cal calcular res:* tot l'examen és lectura de gràfiques. Si fa servir la calculadora, és per comprovar, no per resoldre.",
  ]),

  sol.h3("1. Vèrtex i punts de tall — criteri 5.1"),
  ...sol.taula([19, 27, 27, 27], [
    ["", "Vèrtex", "Primer tall", "Segon tall"],
    ["a) resolt · pilota", llegeix(A[0].h, A[0].k), "0", String(2 * A[0].h)],
    ["b) sortidor", `*${llegeix(A[1].h, A[1].k)}*`, "*0*", `*${2 * A[1].h}*`],
    [`c)${nou} · pont`, `*${llegeix(A[2].h, A[2].k)}*`, "*0*", `*${2 * A[2].h}*`],
    [`d)${nou} · porta`, `*${llegeix(A[3].h, A[3].k)}*`, "*0*", `*${2 * A[3].h}*`],
  ]),
  sol.p(`*Error típic:* escriure les coordenades del vèrtex a l'inrevés, (${A[0].k} , ${A[0].h}). És l'apartat a) de l'exercici 5.`),

  sol.h3("2. La gràfica que s'obre cap amunt — criteri 5.1"),
  ...sol.taula([19, 51, 30], [
    ["", "Pregunta", "Resposta"],
    ["a) resolt", "Cap on s'obre?", "Cap amunt"],
    ["b)", "Quin és el vèrtex?", `*${llegeix(tar.h, tar.k)}*`],
    ["c)", "És el més alt o el més baix?", "*El més baix* (el cost mínim)"],
    ["d)", "Quants punts de tall té?", "*Cap*"],
  ]),
  sol.p("*És la regla trencada de la unitat.* Si respon «el més alt» o s'inventa dos talls, és que aplica el que ha vist a les paràboles que s'obren cap avall. Els apartats c) i d) compten per als nivells alts (AN, AE)."),

  sol.h3("3. Cap on s'obre"),
  sol.p(`a) resolt: avall (${sg[0]})  ·  b) *amunt* (${sg[1]})  ·  c) *avall* (${sg[2]})  ·  d) *amunt* (${sg[3]})`,
        { spacing: { before: X.tw(5), after: X.tw(8) } }),
  sol.p("Només cal mirar el signe. A l'apartat b), el «+1» no s'escriu: si dubta, pregunteu-li quin número hi ha davant de x²."),

  sol.h3("4. Què vol dir cada element — criteri 5.1"),
  sol.p("a) resolt: 2  ·  b) *1*  ·  c) *3*  ·  d) *4*", { spacing: { before: X.tw(5), after: X.tw(8) } }),

  sol.h3("5. Lectures correctes i incorrectes"),
  ...sol.taula([19, 41, 16, 24], [
    ["", "Diu", "Veredicte", "Per què"],
    ["a) resolt", `El vèrtex és (${A[0].k} , ${A[0].h})`, "Malament", `Números canviats: és (${A[0].h} , ${A[0].k}).`],
    ["b)", `Puja fins a ${A[0].k} metres`, "*Bé*", ""],
    ["c)", `Toca terra al segon ${A[0].k}`, "*Malament*", `Toca terra al segon ${2 * A[0].h}. El ${A[0].k} són metres.`],
    ["d)", `L'eix passa pel segon ${A[0].h}`, "*Bé*", ""],
  ]),

  sol.h3("6. El coet"),
  ...sol.taula([19, 51, 30], [
    ["", "Pregunta", "Resposta"],
    ["a) resolt", "Altura màxima", `${coet.k} m`],
    ["b)", "Quan hi arriba", `*al segon ${coet.h}*`],
    ["c)", "Quan torna a terra", `*al segon ${2 * coet.h}*`],
    ["d)", "Altura al segon 1", `*${coet.y1} m*`],
  ]),
  sol.p(`L'apartat d) es llegeix a la gràfica. Si voleu estirar-lo de paraula: al segon ${2 * coet.h - 1} també fa ${coet.y1} m, perquè la corba és simètrica.`),

  sol.h3("7. Els talls són les solucions — criteri 5.1"),
  ...sol.taula([19, 33, 24, 24], [
    ["", "Funció", "Talla al… i al…", "Solucions"],
    ["a) resolt", `y = ${E[0].t}`, `${E[0].r[0]} i ${E[0].r[1]}`, `x = ${E[0].r[0]} i x = ${E[0].r[1]}`],
    ...[1, 2, 3].map(i => [i === 1 ? "b)" : `${LET4[i]})${nou}`, `y = ${E[i].t}`,
      `*${f(E[i].r[0], 0)} i ${f(E[i].r[1], 0)}*`, `*x = ${f(E[i].r[0], 0)} i x = ${f(E[i].r[1], 0)}*`]),
  ]),
  sol.p("L'apartat a) és l'equació que va comprovar a la Unitat 4 (exercici 6). Ara ho veu a la gràfica."),

  sol.h3("8. El dofí i el cable"),
  ...sol.taula([19, 37, 22, 22], [
    ["", "Pregunta", "El dofí", "El cable"],
    ["a) resolt", "Vèrtex", llegeix(D.dofi.h, D.dofi.k), llegeix(D.cable.h, D.cable.k)],
    ["b)", "Més alt o més baix", "*el més alt*", "*el més baix*"],
    ["c)", "Quants punts de tall", "*2*", "*cap*"],
    ["d)", "On talla", `*al 0 i al ${2 * D.dofi.h}*`, "*enlloc: no toca el riu*"],
  ]),
  sol.p("És la regla trencada de l'exercici 2 en una situació nova i sense avís: el cable s'obre cap amunt i no té cap tall."),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Tot l'examen → criteri *5.1*, llegir la gràfica i dir què vol dir cada element en el fenomen.",
    "El mínim (AS) és l'exercici 1 i l'exercici 3. Els exercicis 2 i 8 (el vèrtex que és un mínim, sense talls) compten per a AN i AE.",
  ]),
  ];
};

X.unitat({ unitat: 5, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }) });
})();
