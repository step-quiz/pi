#!/usr/bin/env node
/*
  4eso/generadors/examens/ud6.js · examen de la Unitat 6 (Estadística amb dades reals)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. El model és ud1.js.

      LLAVOR=1234 node 4eso/generadors/examens/ud6.js   →  el mateix, amb una llavor
      node 4eso/generadors/examens/ud6.js   →  4eso/docx/examen-ud6-alumnat.docx
                                                4eso/docx/examen-ud6-solucionari.docx

  D'on surt cada cosa:
  · Els apartats a), b), c) i d), dels exercicis de u6/fitxa.html i del seu solucionari.
    On la fitxa no en tenia prou, n'hi ha un de nou, i al solucionari porta la marca «nou».
  · Els gràfics són els de la fitxa, dibuixats aquí amb la mateixa funció que generadors/gen_grafics2.py
    (punts() i barres(), portades a JavaScript): amb les dades de la fitxa donen el mateix dibuix, i amb
    una llavor, el dibuix de les dades de l'examen.
  · Sense les preguntes obertes de la fitxa (3e, 4e, 6f i 7e).
  · La regla trencada de la fitxa (6, el gràfic que comença a 90) hi és, com a exercici 6.
  Fet el 30/9/2026. Els apartats «nou», revisats el mateix dia per encàrrec del docent.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;
const { AlignmentType, TableRow } = X.docx;

const cal = (cond, msg) => { if (!cond) throw new Error("ud6.js: " + msg); };
const f = (x, d = 2) => String(Math.round(x * 10 ** d) / 10 ** d).replace(".", ",");
const txt = s => dada(s, undefined, { esq: true });
const llista = v => v.length < 2 ? v.join("") : v.slice(0, -1).join(", ") + " i " + v[v.length - 1];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------------------------------------- els gràfics -- */
/* Portats de generadors/gen_grafics2.py (punts() i barres()): el mateix dibuix, ara fet
   amb les dades de l'examen. Amb les dades de la fitxa donen, byte a byte, els gràfics de
   u6/fitxa.html (es va comprovar en fer-ho). */
const NEG = "#000", GRIS = "#5E5E5E", CLAR = "#D4D4D4", FONS = "#F2F2F2", TIP = 'font-family="system-ui"';
const gg = v => String(Math.round(v * 1e9) / 1e9);                        // el «:g» de Python
// Com el «:.1f» de Python: els empats exactes (91,25) s'arrodoneixen al parell, no cap amunt.
const d1 = v => { const t = v * 10, z = Math.floor(t); return ((t - z === 0.5 ? (z % 2 === 0 ? z : z + 1) : Math.round(t)) / 10).toFixed(1); };
function punts(dades, titol) {
  const w = 560, h = 190, xmin = 0, xmax = 10, ml = 40, mr = 24, mb = 46;
  const px = x => ml + (x - xmin) / (xmax - xmin) * (w - ml - mr);
  const o = [`<text x="${ml}" y="20" font-size="20" font-weight="700" fill="${NEG}" ${TIP}>${titol}</text>`];
  o.push(`<line x1="${d1(px(xmin))}" y1="${h - mb}" x2="${d1(px(xmax))}" y2="${h - mb}" stroke="${NEG}" stroke-width="2.5"/>`);
  for (let x = xmin; x <= xmax; x++) {
    o.push(`<line x1="${d1(px(x))}" y1="${h - mb}" x2="${d1(px(x))}" y2="${h - mb + 7}" stroke="${NEG}" stroke-width="2"/>`);
    o.push(`<text x="${d1(px(x))}" y="${h - mb + 28}" text-anchor="middle" font-size="20" fill="${GRIS}" ${TIP}>${x}</text>`);
  }
  const compte = {};
  [...dades].sort((a, b) => a - b).forEach(d => {
    compte[d] = (compte[d] || 0) + 1;
    o.push(`<circle cx="${d1(px(d))}" cy="${d1(h - mb - 13 - (compte[d] - 1) * 24)}" r="9" fill="${NEG}"/>`);
  });
  const mitjana = dades.reduce((a, b) => a + b, 0) / dades.length;
  o.push(`<line x1="${d1(px(mitjana))}" y1="${h - mb + 2}" x2="${d1(px(mitjana))}" y2="30" stroke="${NEG}" stroke-width="2" stroke-dasharray="7 5"/>`);
  o.push(`<text x="${d1(px(mitjana))}" y="26" text-anchor="middle" font-size="20" fill="${GRIS}" ${TIP}>mitjana ${gg(mitjana)}</text>`);
  return [w, h, o.join("")];
}
function barres(etiquetes, valors, ymin, ymax, ystep, titol, w = 560, h = 300, ample = 54, fs = 20) {
  const ml = 58, mr = 20, mt = 34, mb = 54;
  const py = v => h - mb - (v - ymin) / (ymax - ymin) * (h - mb - mt);
  const pas = (w - ml - mr) / valors.length;
  const o = [`<text x="${ml}" y="22" font-size="${fs + 2}" font-weight="700" fill="${NEG}" ${TIP}>${titol}</text>`];
  for (let v = ymin; v <= ymax + 1e-9; v += ystep) {
    o.push(`<line x1="${ml}" y1="${d1(py(v))}" x2="${w - mr}" y2="${d1(py(v))}" stroke="${CLAR}" stroke-width="1"/>`);
    o.push(`<text x="${ml - 10}" y="${d1(py(v) + 5)}" text-anchor="end" font-size="${fs}" fill="${GRIS}" ${TIP}>${gg(v)}</text>`);
  }
  o.push(`<line x1="${ml}" y1="${d1(py(ymin))}" x2="${w - mr}" y2="${d1(py(ymin))}" stroke="${NEG}" stroke-width="2.5"/>`);
  o.push(`<line x1="${ml}" y1="${d1(py(ymin))}" x2="${ml}" y2="${mt - 6}" stroke="${NEG}" stroke-width="2.5"/>`);
  etiquetes.forEach((e, i) => {
    const val = valors[i], cx = ml + pas * (i + 0.5), alt = py(ymin) - py(val);
    o.push(`<rect x="${d1(cx - ample / 2)}" y="${d1(py(val))}" width="${ample}" height="${d1(alt)}" fill="${FONS}" stroke="${NEG}" stroke-width="2.5"/>`);
    o.push(`<text x="${d1(cx)}" y="${d1(py(val) - 10)}" text-anchor="middle" font-size="${fs + 2}" font-weight="700" fill="${NEG}" ${TIP}>${gg(val)}</text>`);
    o.push(`<text x="${d1(cx)}" y="${(h - mb + 26).toFixed(0)}" text-anchor="middle" font-size="${fs}" fill="${GRIS}" ${TIP}>${e}</text>`);
  });
  return [w, h, o.join("")];
}
/* Un gràfic de les dades: { nom?, tipus: "punts"|"barres", args }. Torna [nom, amplada, alçada]. */
function dibuixa(c) {
  const [w, h, cos] = c.tipus === "punts" ? punts(...c.args) : barres(...c.args);
  let nom = c.nom;
  if (!nom) { let k = 5381; for (let i = 0; i < cos.length; i++) k = ((k * 33) ^ cos.charCodeAt(i)) >>> 0; nom = "u6_" + k.toString(36); }
  X.registra(nom, X.SVG(`0 0 ${w} ${h}`, w, h, `<rect x="0" y="0" width="${w}" height="${h}" fill="#fff"/>${cos}`));
  return [nom, w, h];
}
const una = (c, cm, alt) => { const [nom, w, h] = dibuixa(c);
  return () => X.par(X.imatge(nom, cm, cm * h / w, alt), { alignment: AlignmentType.CENTER, keepNext: true }); };
function duo(a, b, cm, alts) {
  const dib = [dibuixa(a), dibuixa(b)];
  return () => {
    const w = Math.floor(X.AMPLE / 2);
    const cel = ([nom, ww, hh], alt) => X.cela(X.par(X.imatge(nom, cm, cm * hh / ww, alt),
                                                     { alignment: AlignmentType.CENTER, keepNext: true }), { w });
    return X.taula([w, X.AMPLE - w], [new TableRow({ cantSplit: true, children: [cel(dib[0], alts[0]), cel(dib[1], alts[1])] })]);
  };
}

/* ------------------------------------------------------------ les dades -- */
const mediana = l => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const suma = l => l.reduce((a, b) => a + b, 0);

function dadesFixes() {
  return {
    gols: [2, 0, 3, 2, 1, 0, 2, 3, 1, 2],
    pesos: [["Projecte", 9, 0.5], ["Prova", 4, 0.3], ["Feina diària", 6, 0.2]],
    jugA: [4, 5, 5, 5, 5, 6], jugB: [1, 3, 5, 5, 7, 9], escampada: "B", noms: ["DOT_A", "DOT_B"],
    transport: { etiq: ["a peu", "bus", "cotxe", "bici"], vals: [12, 9, 5, 4], nom: "TRANSPORT" },
    enganyL: 90, enganyA: 95, enganyB: 100, nomsEng: ["ENGANY_0", "ENGANY_90"],
    bus: [8, 9, 8, 10, 30], cami: [12, 13, 12, 14, 13],
    nous: true,
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = { nous: false, noms: [null, null], nomsEng: [null, null] };
  // 1 i 2. deu partits: tots els valors de 0 a 3 hi surten, una sola moda i les dues dades del mig iguals
  let gols = null;
  for (let t = 0; t < 2000 && !gols; t++) {
    const c = [r.int(1, 5), r.int(1, 5), r.int(1, 5), r.int(1, 5)];
    if (suma(c) !== 10) continue;
    const mx = Math.max(...c);
    if (c.filter(v => v === mx).length !== 1) continue;
    const ord = []; c.forEach((n, v) => { for (let i = 0; i < n; i++) ord.push(v); });
    if (ord[4] !== ord[5]) continue;
    gols = r.mescla(ord);
  }
  cal(gols, "no surt cap llista de gols");
  D.gols = gols;
  // 3. la nota amb pesos
  const w = r.tria([[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.3, 0.1], [0.4, 0.3, 0.3], [0.5, 0.4, 0.1]]);
  let n = null;
  for (let t = 0; t < 500 && !n; t++) {
    const c = [r.int(6, 10), r.int(3, 8), r.int(4, 9)];
    const fin = c.reduce((s, v, i) => s + v * w[i], 0), mit = suma(c) / 3;
    if (Math.abs(fin - mit) > 0.1) n = c;
  }
  cal(n, "una nota final que no es confongui amb la mitjana");
  D.pesos = [["Projecte", n[0], w[0]], ["Prova", n[1], w[1]], ["Feina diària", n[2], w[2]]];
  // 4. dues jugadores amb la mateixa mitjana: una de regular i una d'escampada
  const m = r.tria([4, 5, 6]);
  const reg = r.tria([[m - 1, m, m, m, m, m + 1], [m - 1, m - 1, m, m, m + 1, m + 1]]);
  const esc = r.tria([[m - 4, m - 2, m, m, m + 2, m + 4], [m - 3, m - 1, m, m, m + 1, m + 3]]);
  if (r.tria([true, false])) { D.jugA = reg; D.jugB = esc; D.escampada = "B"; } else { D.jugA = esc; D.jugB = reg; D.escampada = "A"; }
  // 5. el gràfic de barres: quatre mitjans, valors diferents, en ordre qualsevol
  const mitjans = r.mescla(["a peu", "bus", "cotxe", "bici"]);
  const vals = r.mostra([14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3], 4);
  D.transport = { etiq: mitjans, vals, nom: null };
  // 6. el gràfic enganyós: dues marques, la B ven més, i la base del segon gràfic és L
  const L = r.tria([80, 90, 100]), ea = L + r.int(4, 6), eb = ea + r.int(3, 5);
  D.enganyL = L; D.enganyA = ea; D.enganyB = eb;
  // 7. el bus té un dia molt llarg; el camí, no
  const b = r.int(6, 12), c = r.int(10, 16), out = r.tria([25, 30, 35, 40]);
  D.bus = r.mescla([b, b + 1, b, b + 2, out]); D.cami = r.mescla([c, c + 1, c, c + 2, c + 1]);
  return D;
}

/* ------------------------------------------------------------- l'alumnat -- */
const alumnatDe = D => {
  const GOLS = D.gols, ORD = [...GOLS].sort((a, b) => a - b), S = suma(GOLS);
  const P = D.pesos, T = D.transport, B = D.bus, C = D.cami;
  const pre = e => e === "a peu" ? e : "en " + e;
  const jugs = [["A", D.jugA], ["B", D.jugB]];
  return [
  ...X.exercici(1, "Completa la taula de vegades.", {}, [
    X.context("Gols d'un equip en 10 partits:  " + GOLS.join("   ")),
    X.taulaResposta([10, 20, 40, 30], ["", "Gols", "Compte", "Vegades"], [
      ["a)", ms("0"), ms("| |"), ms(String(GOLS.filter(g => g === 0).length))],
      ["b)", dada("1"), "", ""],
      ["c)", dada("2"), "", ""],
      ["d)", dada("3"), "", ""],
    ]),
  ]),

  ...X.exercici(2, "Amb les mateixes dades, calcula les mesures.", { calc: true }, [
    X.context("Ordenades:  " + ORD.join("   ")),
    X.taulaResposta([10, 30, 34, 26], ["", "Mesura", "Com es fa", "Val"], [
      ["a)", ms("Mitjana"), ms(`${S} ÷ 10`), ms(f(S / 10))],
      ["b)", dada("Mediana"), dada("la del mig"), ""],
      ["c)", dada("Moda"), dada("la que surt més"), ""],
      ["d)", dada("La més petita i la més gran"), dada("mira els extrems"), ""],     // nou
    ]),
  ]),

  ...X.exercici(3, "Calcula la nota final amb els pesos.", { calc: true }, [
    X.taulaResposta([10, 30, 18, 18, 24], ["", "Part", "Nota", "Pes", "Nota × pes"], [
      ["a)", ms("Projecte"), ms(String(P[0][1])), ms(f(P[0][2])), ms(f(P[0][1] * P[0][2]))],
      ["b)", dada("Prova"), dada(String(P[1][1])), dada(f(P[1][2])), ""],
      ["c)", dada("Feina diària"), dada(String(P[2][1])), dada(f(P[2][2])), ""],
      ["d)", dada("Nota final: suma"), "", "", ""],
    ]),
  ]),

  ...X.exercici(4, "Mira els dos gràfics i contesta.", {}, [
    X.context("Dues jugadores de bàsquet. Punts de cada partit."),
    ...jugs.map(([l, d], i) => una({ nom: D.noms[i], tipus: "punts", args: [d, "Jugadora " + l] }, 12, `Punts de la jugadora ${l}: ${llista(d)}`)),
    () => X.espai(10, { keepNext: true }),
    X.taulaResposta([10, 60, 30], ["", "Pregunta", "Resposta"], [
      ["a)", ms("Quina mitjana té la jugadora A?", undefined, { esq: true }), ms(gg(suma(D.jugA) / 6))],
      ["b)", txt("I la jugadora B?"), ""],
      ["c)", txt("Quina té les dades més escampades?"), ""],
      ["d)", txt("Quina fa sempre més o menys el mateix?"), ""],
    ]),
  ]),

  ...X.exercici(5, "Llegeix el gràfic i contesta.", {}, [
    una({ nom: T.nom, tipus: "barres", args: [T.etiq, T.vals, 0, 14, 2, "Com venen a l'institut"] }, 12.5,
        "Gràfic de barres: " + T.etiq.map((e, i) => `${e} ${T.vals[i]}`).join(", ")),
    () => X.espai(10, { keepNext: true }),
    X.taulaResposta([10, 60, 30], ["", "Pregunta", "Resposta"], [
      ["a)", ms(`Quants van ${pre(T.etiq[0])}?`, undefined, { esq: true }), ms(String(T.vals[0]))],
      ["b)", txt(`Quants van ${pre(T.etiq[3])}?`), ""],
      ["c)", txt("Quin és el mitjà més usat?"), ""],
      ["d)", txt("Quants alumnes hi ha en total?"), ""],
    ]),
  ]),

  ...X.exercici(6, "Els dos gràfics tenen les mateixes dades. Contesta.", {}, [
    X.context("Ampolles venudes de dues marques."),
    duo({ nom: D.nomsEng[0], tipus: "barres", args: [["Marca A", "Marca B"], [D.enganyA, D.enganyB], 0, D.enganyL + 20, 20, "Gràfic 1", 270, 250, 52, 15] },
        { nom: D.nomsEng[1], tipus: "barres", args: [["Marca A", "Marca B"], [D.enganyA, D.enganyB], D.enganyL, D.enganyL + 12, 2, "Gràfic 2", 270, 250, 52, 15] },
        7.5, ["Gràfic 1: les barres comencen al 0", `Gràfic 2: les barres comencen al ${D.enganyL}`]),
    () => X.espai(10, { keepNext: true }),
    X.taulaResposta([10, 60, 30], ["", "Pregunta", "Resposta"], [
      ["a)", ms("A quin gràfic sembla que B ven molt més?", undefined, { esq: true }), ms("al 2")],
      ["b)", txt("Quantes en ven la marca A?"), ""],
      ["c)", txt("Quantes en ven la marca B?"), ""],
      ["d)", txt("On comença la línia de baix del gràfic 2?"), ""],
    ]),
  ]),

  ...X.exercici(7, "Decideix quin número explica millor cada llista.", { calc: true }, [
    X.context("El bus: minuts d'espera, 5 dies:  " + B.join(" · ")),
    X.context("El camí: minuts fins a l'institut, 5 dies:  " + C.join(" · ")),
    X.taulaResposta([8, 44, 24, 24], ["", "Pregunta", "El bus", "El camí"], [
      ["a)", ms("Mitjana", undefined, { esq: true }), ms(`${suma(B)} ÷ 5 = ${f(suma(B) / 5)}`), ms(`${suma(C)} ÷ 5 = ${f(suma(C) / 5)}`)],
      ["b)", txt("Mediana"), "", ""],
      ["c)", txt("Les dades estan juntes o escampades?"), "", ""],
      ["d)", txt("Què ho explica millor: mitjana o mediana?"), "", ""],
    ]),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const LET = ["a) resolt", "b)", "c)", "d)"];
const solucionariDe = D => privat => {
  const GOLS = D.gols, ORD = [...GOLS].sort((a, b) => a - b), S = suma(GOLS);
  const vegades = v => GOLS.filter(g => g === v).length;
  const moda = [0, 1, 2, 3].reduce((p, v) => vegades(v) > vegades(p) ? v : p, 0), mig = ORD[4];
  const P = D.pesos, FINAL = Math.round(P.reduce((s, [, n, p]) => s + n * p, 0) * 100) / 100, sumaNotes = suma(P.map(p => p[1]));
  const T = D.transport, B = D.bus, C = D.cami;
  const imax = T.vals.indexOf(Math.max(...T.vals));
  const pre = e => e === "a peu" ? e : "en " + e;
  const A = D.jugA, Bj = D.jugB, esc = D.escampada === "B" ? Bj : A, reg = D.escampada === "B" ? A : Bj, regL = D.escampada === "B" ? "A" : "B";
  const mj = gg(suma(A) / 6);
  const pesProj = P[0][2] === 0.5 ? "la meitat" : `el ${Math.round(P[0][2] * 100)} %`;
  const ratio = (D.enganyB - D.enganyL) / (D.enganyA - D.enganyL);
  return [
  ...sol.titol(6),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Fita d'assoliment esperada: *AS* sòlid, amb *AN* a la representació (criteris 5.1 i 2.1). Calculadora disponible a tot l'examen.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* a cada exercici, l'apartat a) resolt com a model i tres apartats per fer, amb els ítems i els gràfics de la fitxa (_u6/fitxa.html_) i del seu solucionari. Sense les preguntes obertes de la fitxa (3e, 4e, 6f i 7e). Els apartats marcats «nou» no són a la fitxa; es van revisar el 30/9/2026 (el mateix tipus d'ítem que la fitxa, amb les xifres comprovades).",
    "*La dispersió, com a idea visual:* «juntes» o «escampades». No es demana cap fórmula de dispersió.",
  ]),

  sol.h3("1. La taula de vegades — criteri 2.1"),
  ...sol.taula([19, 20, 36, 25], [["", "Gols", "Compte", "Vegades"]].concat(
    [0, 1, 2, 3].map((v, i) => [LET[i], String(v), "| ".repeat(vegades(v)).trim(), `*${vegades(v)}*`]))),
  sol.p("Les vegades han de sumar 10, el nombre de partits. Si no, hi ha un error de recompte."),

  sol.h3("2. Les mesures — criteri 5.1"),
  ...sol.taula([19, 30, 31, 20], [
    ["", "Mesura", "Com es fa", "Val"],
    ["a) resolt", "Mitjana", `${S} ÷ 10`, f(S / 10)],
    ["b)", "Mediana", `10 dades: les dues del mig són ${mig} i ${mig}`, `*${mig}*`],
    ["c)", "Moda", `el ${moda} surt ${vegades(moda)} vegades`, `*${moda}*`],
    [D.nous ? "d) nou" : "d)", "La més petita i la més gran", "els extrems de la llista ordenada", `*${ORD[0]} i ${ORD[9]}*`],
  ]),
  sol.p(`*Atenció a la mediana:* amb 10 dades no n'hi ha una sola del mig. Aquí les dues centrals són ${mig}, i la resposta surt neta.`),

  sol.h3("3. La nota amb pesos — criteri 5.1"),
  ...sol.taula([19, 27, 16, 16, 22], [["", "Part", "Nota", "Pes", "Nota × pes"]].concat(
    P.map(([p, n, w], i) => [LET[i], p, String(n), f(w), `*${f(n * w)}*`]),
    [["d)", "Nota final", "", "", `*${f(FINAL)}*`]])),
  sol.p(`*Error típic:* sumar les tres notes i dividir entre 3 (${sumaNotes} ÷ 3 = ${f(sumaNotes / 3, 1)}). És el reflex de la mitjana normal. Si passa, torneu a la pàgina 4 de la fitxa: el rectangle del projecte ocupa ${pesProj} del total.`),

  sol.h3("4. Les dues jugadores — criteri 5.1"),
  ...sol.taula([19, 51, 30], [
    ["", "Pregunta", "Resposta"],
    ["a) resolt", "Mitjana de A", mj],
    ["b)", "Mitjana de B", `*${mj}, la mateixa*`],
    ["c)", "Més escampades", `*la ${D.escampada}* (va de ${Math.min(...esc)} a ${Math.max(...esc)})`],
    ["d)", "Sempre igual", `*la ${regL}* (va de ${Math.min(...reg)} a ${Math.max(...reg)})`],
  ]),

  sol.h3("5. El gràfic de barres — criteri 2.1"),
  ...sol.taula([19, 51, 30], [
    ["", "Pregunta", "Resposta"],
    ["a) resolt", cap(pre(T.etiq[0])), String(T.vals[0])],
    ["b)", cap(pre(T.etiq[3])), `*${T.vals[3]}*`],
    ["c)", "El més usat", `*${T.etiq[imax]}*`],
    ["d)", "Total", `*${T.vals.join(" + ")} = ${suma(T.vals)}*`],
  ]),

  sol.h3("6. El gràfic enganyós — criteri 2.1"),
  ...sol.taula([19, 51, 30], [
    ["", "Pregunta", "Resposta"],
    ["a) resolt", "On sembla que B ven molt més", "al gràfic 2"],
    ["b)", "Ven la marca A", `*${D.enganyA}*`],
    ["c)", "Ven la marca B", `*${D.enganyB}*`],
    ["d)", "On comença el gràfic 2", `*al ${D.enganyL}, no al 0*`],
  ]),
  sol.p(`*És la regla trencada de la unitat* i l'exercici més valuós fora de l'aula. La diferència real és de ${D.enganyB - D.enganyA} ampolles, però al gràfic 2 la barra de B sembla ${D.llavor === null ? "molt més del doble" : `${f(ratio, 1)} vegades la d'A`}. Si ho vol dir de paraula, assolit amb «no comença a zero». Compta per als nivells alts (AN, AE).`),

  sol.h3("7. Quin número ho explica millor — criteri 5.1"),
  ...sol.taula([19, 37, 22, 22], [
    ["", "Pregunta", "El bus", "El camí"],
    ["a) resolt", "Mitjana", `${suma(B)} ÷ 5 = ${f(suma(B) / 5)}`, `${suma(C)} ÷ 5 = ${f(suma(C) / 5)}`],
    ["b)", "Mediana", `*${[...B].sort((a, b) => a - b).join(" ")} → ${mediana(B)}*`, `*${[...C].sort((a, b) => a - b).join(" ")} → ${mediana(C)}*`],
    ["c)", "Juntes o escampades", "*escampades*", "*juntes*"],
    ["d)", "Què ho explica millor", "*la mediana*", "*la mitjana*"],
  ]),
  sol.p(`Això és el que mostra si ho ha entès: la resposta canvia d'una llista a l'altra. El dia dels ${Math.max(...B)} minuts s'endú la mitjana del bus cap amunt; la mediana (${mediana(B)}) diu el que sol passar.`),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1, 5 i 6 → criteri *2.1*, organitzar i llegir dades en taula i gràfic.",
    "Exercicis 2, 3, 4 i 7 → criteri *5.1*, resumir les dades i dir si estan juntes o escampades.",
    "El mínim (AS) és l'exercici 1, la mitjana i la moda de l'exercici 2 i l'exercici 5. L'exercici 6 i la columna del bus del 7 compten per als nivells alts.",
  ]),
  ];
};

X.unitat({ unitat: 6, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }) });
})();
