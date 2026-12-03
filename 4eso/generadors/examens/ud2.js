#!/usr/bin/env node
/*
  4eso/generadors/examens/ud2.js · examen de la Unitat 2 (Percentatges i matemàtica financera)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. El model és ud1.js.

      node 4eso/generadors/examens/ud2.js                →  4eso/docx/examen-ud2-alumnat.docx
                                                            4eso/docx/examen-ud2-solucionari.docx
      LLAVOR=1234 node 4eso/generadors/examens/ud2.js    →  el mateix, amb una llavor (xifres diferents)

  Sense llavor, l'examen original, validat pel docent. Amb llavor (també des del web, 4eso/examen.html?u=2),
  les xifres les tria un generador i el programa en comprova els invariants; cap persona no les ha revisades.

  D'on surt cada cosa:
  · Els apartats a), b), c) i d), dels exercicis de u2/fitxa.html i del seu solucionari.
    On la fitxa no en tenia prou, n'hi ha un de nou, i al solucionari porta la marca «nou».
  · Sense les preguntes de justificació oberta de la fitxa (6e i 7c).
  · La regla trencada de la fitxa (5c, el portàtil que surt més barat a terminis) hi és,
    com a apartat c) de l'exercici 5.
  · Cada xifra, calculada aquí i comprovada abans d'escriure-la (cal()).
  Fet el 30/9/2026. Els apartats «nou», revisats el mateix dia per encàrrec del docent.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud2.js: " + msg); };
const e2 = x => x.toFixed(2).replace(".", ",") + " €";
const f = x => String(Math.round(x * 100) / 100).replace(".", ",");
const eur = v => (Math.abs(v - Math.round(v)) < 1e-9 ? `${Math.round(v)} €` : e2(v));   // «99 €», «100,80 €»
const quasi = (a, b) => Math.abs(a - b) < 1e-9;
/* Espais que no es parteixen: «− 5 %» i «30 €» no poden quedar a dues línies. */
const nb = s => s.replace(/(\d) (?=€|%)/g, "$1 ").replace(/− (?=\d)/g, "− ").replace(/(\d) × (?=\d)/g, "$1 × ");
const txt = (s, o) => dada(nb(s), undefined, { esq: true, ...o });
const pct = p => nb(p < 0 ? `− ${-p} %` : `+ ${p} %`);                     // percentatge amb signe → «− 20 %»
const fa = p => 1 + p / 100;                                                  // factor
const sencer = x => Math.abs(x - Math.round(x)) < 1e-9;                        // el valor cau en euros sencers
const cents = x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;            // …o com a mínim en cèntims

/* ------------------------------------------------------------ les dades -- */
/* Percentatge signe: negatiu = baixa, positiu = puja. Preus en euros. */
function dadesFixes() {
  return {
    c1: [-20, 21, -50, -5],
    c2: [[300, -20], [80, 21], [45, -10], [120, 10]],
    c3: [[300, -20, 21], [200, -30, 21], [50, 21, -10], [100, -10, -10]],
    c4: [[100, 10], [200, 20], [50, -50], [80, 25]],                                          // el d és nou
    c5: [{ item: "Un mòbil", p: 300, d: 15, q: 12, u: 24 }, { item: "Una bici", p: 240, d: 10, q: 6, u: 42 },
         { item: "Un portàtil", p: 500, d: 5, q: 10, u: 46 }, { item: "Una tele", p: 600, d: 10, q: 12, u: 50 }],   // el d és nou
    c6: [[40, 21], [25, 21], [60, 21], [12, 10]],
    c7: [{ t: "internet", item: "Bambes", P1: 80, d1: 20, P2: 70, d2: 10 }, { t: "abonament", P: 40, d: 25, n: 12, e: 3 },
         { t: "llibre", P1: 20, d1: 5, P2: 18, s: 2 }, { t: "mercat", item: "Unes sabatilles", P1: 60, d: 30, P2: 45 }],  // c i d són nous
    nous: true,
  };
}

const PCTS = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75];
const PREUS = [20, 25, 40, 45, 50, 60, 80, 100, 120, 150, 200, 300];

function dadesAleatories(r) {
  const D = { nous: false };
  const signe = () => (r.int(0, 1) ? 1 : -1);
  // 1. factors: baixa, puja (de vegades l'IVA), baixa, baixa petita
  D.c1 = [-r.tria([10, 15, 20, 25, 30]), r.tria([...PCTS, 21]), -r.tria([40, 50, 60, 75]), -r.tria([5, 8, 10, 12])];
  // 2. un sol canvi: baixa, puja, baixa, puja
  D.c2 = [[r.tria(PREUS), -r.tria(PCTS)], [r.tria(PREUS), r.tria([...PCTS, 21])], [r.tria(PREUS), -r.tria(PCTS)], [r.tria(PREUS), r.tria(PCTS)]];
  // 3. dos canvis: el preu final ha de caure en cèntims exactes; el d són dos descomptes iguals
  D.c3 = [0, 1, 2, 3].map(i => { for (let k = 0; k < 500; k++) {
    const p = r.tria(PREUS), a = i === 2 ? r.tria([21, 10, 20, 25]) : -r.tria([10, 20, 25, 30]), b = i === 3 ? a : (i === 0 || i === 1 ? r.tria([21, 10, 20]) : -r.tria([10, 20, 25]));
    if (cents(p * fa(a) * fa(b))) return [p, a, b]; } throw new Error("ud2.js: dos canvis"); });
  D.c3[3][0] = r.tria([100, 200, 300, 400]);
  D.c3[3][1] = D.c3[3][2] = -r.tria([10, 20]);
  // 4. pujar i baixar el mateix: tres amb pujada primer, un amb baixada primer
  D.c4 = [0, 1, 2, 3].map(i => { for (let k = 0; k < 500; k++) { const x = r.tria([10, 20, 25, 30, 40, 50]), p = r.tria([40, 50, 80, 100, 120, 200, 400]), s = i === 2 ? -x : x;
    if (cents(p * fa(s)) && cents(p * fa(s) * fa(-s))) return [p, s]; } throw new Error("ud2.js: pujar i baixar"); });
  D.c4.forEach(([p, x]) => cal(cents(p * fa(x)) && cents(p * fa(x) * fa(-x)) && p * fa(x) * fa(-x) < p, "pujar i baixar ha de quedar per sota"));
  // 5. pagar: al comptat, al comptat, a terminis (la regla trencada, apartat c), al comptat
  const items = r.mostra([["Un mòbil", [200, 240, 300, 360, 400]], ["Una bici", [180, 240, 300]], ["Un portàtil", [400, 500, 600]], ["Una tele", [300, 400, 500, 600]],
                          ["Una tauleta", [200, 250, 300]], ["Una consola", [240, 300, 360]]], 4);
  D.c5 = items.map(([item, preus], i) => { for (let k = 0; k < 500; k++) {
    const p = r.tria(preus), d = r.tria([5, 10, 15, 20]), q = r.tria([6, 10, 12]), cash = p * (100 - d) / 100;
    if (!sencer(cash)) continue;
    const u = i === 2 ? Math.floor(cash / q) - r.int(1, 3) : Math.ceil(cash / q) + r.int(1, 5);
    if (u > 5 && ((i === 2) === (q * u < cash)) && Math.abs(q * u - cash) >= 4) return { item, p, d, q, u }; } throw new Error("ud2.js: pagar"); });
  D.c5.forEach((o, i) => cal((o.p * (100 - o.d) / 100 < o.q * o.u) === (i !== 2), "l'apartat c ha de trencar la regla"));
  // 6. IVA: tres al 21 % i un al reduït
  D.c6 = [[r.tria(PREUS), 21], [r.tria(PREUS), 21], [r.tria(PREUS), 21], [r.tria([12, 15, 25, 30, 40, 60]), r.tria([10, 4])]];
  // 7. dues maneres: internet (més descompte a la botiga, però guanya internet), abonament, llibreria, botiga
  const a7 = (() => { for (;;) { const P1 = r.int(4, 15) * 10, d1 = r.tria([20, 25, 30]), P2 = P1 - 10 * r.int(1, 2), d2 = r.tria([5, 10, 15]);
    const F1 = P1 * (100 - d1) / 100, F2 = P2 * (100 - d2) / 100; if (sencer(F1) && sencer(F2) && F2 < F1 - 0.5 && P2 > 0) return { t: "internet", item: r.tria(["Bambes", "Unes vambes", "Una jaqueta", "Uns texans"]), P1, d1, P2, d2 }; } })();
  const b7 = (() => { for (;;) { const P = r.tria([40, 60, 80]), d = r.tria([10, 20, 25]), n = r.tria([8, 10, 12, 15]), e = r.tria([3, 4, 5]); const F = P * (100 - d) / 100;
    if (sencer(F) && n * e >= F + 2) return { t: "abonament", P, d, n, e }; } })();
  const c7 = (() => { for (;;) { const P1 = r.tria([20, 30, 40, 50, 60]), d1 = r.tria([5, 10]), F = P1 * (100 - d1) / 100, s = r.int(2, 4), g = r.int(1, 3), P2 = F + g - s;
    if (sencer(F) && P2 > 0 && P2 < P1) return { t: "llibre", P1, d1, P2, s }; } })();
  const d7 = (() => { for (;;) { const P1 = r.tria([60, 80, 100, 120]), d = r.tria([25, 30, 40]), F = P1 * (100 - d) / 100, P2 = F + r.int(2, 6);
    if (sencer(F) && P2 < P1) return { t: "mercat", item: r.tria(["Unes sabatilles", "Un abric", "Uns pantalons"]), P1, d, P2 }; } })();
  D.c7 = [a7, b7, c7, d7];
  return D;
}

/* El preu final de cada manera d'una situació de l'exercici 7, i la frase que l'explica. */
function manera7(s) {
  if (s.t === "internet") return { text: `${s.item}. A la botiga, ${s.P1} € amb − ${s.d1} %. Per internet, ${s.P2} € amb − ${s.d2} %.`,
    A: s.P1 * (100 - s.d1) / 100, B: s.P2 * (100 - s.d2) / 100, sa: `${s.P1} × ${f(1 - s.d1 / 100)} = ${f(s.P1 * (100 - s.d1) / 100)} €`, sb: `${s.P2} × ${f(1 - s.d2 / 100)} = ${f(s.P2 * (100 - s.d2) / 100)} €`, nom: s.item.replace(/^(Una?|Unes|Uns) /, "").replace(/^./, c => c.toUpperCase()), guanya: "Per internet", guanyaSol: "*Per internet*" };
  if (s.t === "abonament") return { text: `Gimnàs, un mes. Abonament de ${s.P} € amb − ${s.d} %. O ${s.n} entrades de ${s.e} €.`,
    A: s.P * (100 - s.d) / 100, B: s.n * s.e, sa: `${s.P} × ${f(1 - s.d / 100)} = ${f(s.P * (100 - s.d) / 100)} €`, sb: `${s.n} × ${s.e} = ${s.n * s.e} €`, nom: "Gimnàs", guanya: "L'abonament", guanyaSol: "*L'abonament*" };
  if (s.t === "llibre") return { text: `Un llibre. A la llibreria, ${s.P1} € amb − ${s.d1} %. Per internet, ${s.P2} € i ${s.s} € d'enviament.`,
    A: s.P1 * (100 - s.d1) / 100, B: s.P2 + s.s, sa: `${s.P1} × ${f(1 - s.d1 / 100)} = ${f(s.P1 * (100 - s.d1) / 100)} €`, sb: `${s.P2} + ${s.s} = ${s.P2 + s.s} €`, nom: "Llibre", guanya: "La llibreria", guanyaSol: "*La llibreria*" };
  return { text: `${s.item}. A la botiga, ${s.P1} € amb − ${s.d} %. Al mercat, ${s.P2} € sense descompte.`,
    A: s.P1 * (100 - s.d) / 100, B: s.P2, sa: `${s.P1} × ${f(1 - s.d / 100)} = ${f(s.P1 * (100 - s.d) / 100)} €`, sb: `${s.P2} €`, nom: s.item.replace(/^(Una?|Unes|Uns) /, "").replace(/^./, c => c.toUpperCase()), guanya: "La botiga", guanyaSol: "*La botiga*" };
}
const preuC5 = o => ({ cash: o.p * (100 - o.d) / 100, term: o.q * o.u });
const fraseC5 = o => `${o.item} de ${o.p} €. Al comptat, − ${o.d} %. O ${o.q} quotes de ${o.u} €.`;
const guanyaC5 = o => (preuC5(o).cash < preuC5(o).term ? "Al comptat" : "A terminis");

/* ------------------------------------------------------------- l'alumnat -- */
const alumnatDe = D => {
  const m = D.c7.map(manera7), c2 = D.c2, c3 = D.c3, c4 = D.c4, c5 = D.c5, c6 = D.c6, c1 = D.c1;
  const compte = p => nb(`1 ${p < 0 ? "−" : "+"} 0,${String(Math.abs(p)).padStart(2, "0")}`);
  const L = ["bcd"];
  return [
  ...X.exercici(1, "Escriu el factor que correspon a cada canvi de preu.", { calc: true }, [
    X.taulaResposta([12, 24, 32, 32], ["", "Canvi", "Compte", "Factor"], [
      ["a)", ms(pct(c1[0])), ms(compte(c1[0])), ms(`× ${f(fa(c1[0]))}`)],
      ...c1.slice(1).map((p, i) => ["bcd"[i] + ")", dada(pct(p)), "", ""]),
    ]),
  ]),

  ...X.exercici(2, "Calcula el preu final quan hi ha un sol canvi.", { calc: true }, [
    X.taulaResposta([10, 20, 20, 22, 28], ["", "Preu", "Canvi", "Factor", "Preu final"], [
      ["a)", ms(nb(`${c2[0][0]} €`)), ms(pct(c2[0][1])), ms(`× ${f(fa(c2[0][1]))}`), ms(nb(e2(c2[0][0] * fa(c2[0][1]))))],
      ...c2.slice(1).map(([p, x], i) => ["bcd"[i] + ")", dada(nb(`${p} €`)), dada(pct(x)), "", ""]),
    ]),
  ]),

  ...X.exercici(3, "Calcula el preu final quan hi ha dos canvis seguits.", { calc: true }, [
    X.context("Multiplica pel primer factor i, al resultat, multiplica pel segon."),
    X.taulaResposta([8, 15, 15, 15, 25, 22], ["", "Preu", "1r canvi", "2n canvi", "Els dos factors", "Preu final"], [
      ["a)", ms(nb(`${c3[0][0]} €`)), ms(pct(c3[0][1])), ms(pct(c3[0][2])), ms(`× ${f(fa(c3[0][1]))}  × ${f(fa(c3[0][2]))}`), ms(nb(e2(c3[0][0] * fa(c3[0][1]) * fa(c3[0][2]))))],
      ...c3.slice(1).map(([p, a, b], i) => ["bcd"[i] + ")", dada(nb(`${p} €`)), dada(pct(a)), dada(pct(b)), "", ""]),
    ]),
  ]),

  ...X.exercici(4, "Comprova si pujar i baixar el mateix percentatge torna al preu de sortida.", { calc: true }, [
    X.taulaResposta([8, 14, 14, 16, 14, 16, 18], ["", "Preu", "Primer", "Queda", "Després", "Final", "Torna?"], [
      ["a)", ms(nb(`${c4[0][0]} €`)), ms(`× ${f(fa(c4[0][1]))}`), ms(nb(eur(c4[0][0] * fa(c4[0][1])))), ms(`× ${f(fa(-c4[0][1]))}`),
             ms(nb(eur(c4[0][0] * fa(c4[0][1]) * fa(-c4[0][1])))), ms("No")],
      ...c4.slice(1).map(([p, x], i) => ["bcd"[i] + ")", dada(nb(`${p} €`)), dada(`× ${f(fa(x))}`), "", dada(`× ${f(fa(-x))}`), "", ""]),
    ]),
  ]),

  ...X.exercici(5, "Escriu quina manera de pagar surt més a compte.", { calc: true }, [
    X.context("Al comptat hi ha un descompte. A terminis pagues en quotes."),
    X.taulaResposta([8, 38, 18, 18, 18], ["", "Compra", "Al comptat", "A terminis", "Guanya"], [
      ["a)", ms(nb(fraseC5(c5[0])), undefined, { esq: true }), ms(nb(`${preuC5(c5[0]).cash} €`)), ms(nb(`${preuC5(c5[0]).term} €`)), ms(guanyaC5(c5[0]))],
      ...c5.slice(1).map((o, i) => ["bcd"[i] + ")", txt(fraseC5(o)), "", "", ""]),
    ]),
  ]),

  ...X.exercici(6, "Calcula el preu amb IVA.", { calc: true }, [
    X.taulaResposta([10, 24, 18, 22, 26], ["", "Sense IVA", "IVA", "Factor", "Amb IVA"], [
      ["a)", ms(nb(`${c6[0][0]} €`)), ms(nb(`${c6[0][1]} %`)), ms(`× ${f(fa(c6[0][1]))}`), ms(nb(e2(c6[0][0] * fa(c6[0][1]))))],
      ...c6.slice(1).map(([p, x], i) => ["bcd"[i] + ")", dada(nb(`${p} €`)), dada(nb(`${x} %`)), "", ""]),
    ]),
  ]),

  ...X.exercici(7, "Calcula què pagues de cada manera i marca la més barata.", { calc: true }, [
    X.taulaResposta([8, 38, 18, 18, 18], ["", "Situació", "Una manera", "L'altra", "Més barata"], [
      ["a)", ms(nb(m[0].text), undefined, { esq: true }), ms(nb(`${f(m[0].A)} €`)), ms(nb(`${f(m[0].B)} €`)), ms(m[0].guanya)],
      ...m.slice(1).map((s, i) => ["bcd"[i] + ")", txt(s.text), "", "", ""]),
    ]),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const TRAS_TITOL = { spacing: { before: X.tw(5), after: X.tw(8) } };
const LET = ["a) resolt", "b)", "c)", "d)"];

const solucionariDe = D => privat => {
  const ll = D.llavor, nou = i => (D.nous && i === 3 ? "d) nou" : LET[i]), nouC = i => (D.nous && i >= 2 ? `${"abcd"[i]}) nou` : LET[i]);
  const m = D.c7.map(manera7), c5 = D.c5;
  const compte = p => `1 ${p < 0 ? "−" : "+"} 0,${String(Math.abs(p)).padStart(2, "0")}`;
  const sencersTxt = x => (x < 0 ? `− ${-x} %` : `+ ${x} %`);
  const dd = D.c3[3], dosDes = (p, x) => ({ p, x, final: p * fa(-x) * fa(-x), ingenu: p * (1 - 2 * x / 100) });
  const t = dosDes(dd[0], -dd[1]);
  return [
  ...sol.titol(2),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Fita d'assoliment esperada: *AS* als criteris 1.1 i 5.1. Calculadora disponible a tot l'examen.`,
    ll === null
      ? "*Com s'ha construït:* a cada exercici, l'apartat a) resolt com a model i tres apartats per fer, amb els ítems de la fitxa (_u2/fitxa.html_) i del seu solucionari. Sense les dues preguntes de justificació oberta de la fitxa (6e i 7c). Els apartats marcats «nou» no són a la fitxa; es van revisar el 30/9/2026 (el mateix tipus d'ítem que la fitxa, amb les xifres comprovades)."
      : `*Llavor:* ${ll}. L'examen s'ha generat amb aquesta llavor: amb la mateixa llavor surt exactament el mateix examen, i amb una altra, el mateix tipus d'exercicis amb xifres diferents. Les xifres no són les de la fitxa: les ha triat el programa (preus en cèntims exactes; a 5c guanya el pagament a terminis) i cap persona no les ha revisades. Llegeix aquest solucionari abans d'imprimir.`,
    "*Dues valoracions separades:* puntua per separat si la *decisió* és correcta i si el *càlcul* és correcte. Un error aritmètic no hauria de fer baixar la valoració de la decisió.",
  ]),

  sol.h3("1. El factor de cada canvi — criteri 5.1"),
  ...sol.taula([19, 22, 30, 29], [
    ["", "Canvi", "Compte", "Factor"],
    ...D.c1.map((p, i) => [LET[i], sencersTxt(p), compte(p), `× ${f(fa(p))}`]),
  ]),
  sol.p("*Error típic:* escriure × 0,5 per a un − 5 % (confondre 0,05 amb 0,5). Si passa, feu-li llegir el percentatge en veu alta: «cinc centèsimes», no «cinc dècimes»."),

  sol.h3("2. Un sol canvi — criteri 5.1"),
  ...sol.taula([19, 18, 18, 20, 25],
    [["", "Preu", "Canvi", "Factor", "Preu final"]].concat(D.c2.map(([p, x], i) =>
      [LET[i], `${p} €`, sencersTxt(x), `× ${f(fa(x))}`, e2(p * fa(x))]))),
  sol.p("*Error típic:* multiplicar per 0,2 en comptes de 0,8, és a dir, calcular el descompte i quedar-s'hi. El factor ja dona el preu final."),

  sol.h3("3. Dos canvis seguits — criteri 5.1"),
  ...sol.taula([19, 15, 36, 30],
    [["", "Preu", "Els dos factors", "Preu final"]].concat(D.c3.map(([p, a, b], i) =>
      [LET[i], `${p} €`, `× ${f(fa(a))} × ${f(fa(b))}`, e2(p * fa(a) * fa(b))]))),
  sol.p(`L'apartat d) és el que val més: dos descomptes del ${t.x} % no fan un ${2 * t.x} %. Queden ${f(t.final)} €, no ${f(t.ingenu)} €.`),

  sol.h3("4. Pujar i baixar el mateix — criteri 1.1"),
  ...sol.taula([19, 15, 22, 18, 26],
    [["", "Preu", "Passos", "Final", "Torna?"]].concat(D.c4.map(([p, x], i) =>
      [nou(i), `${p} €`, `× ${f(fa(x))} → ${eur(p * fa(x))} × ${f(fa(-x))}`, e2(p * fa(x) * fa(-x)),
       `No, en falten ${e2(p - p * fa(x) * fa(-x))}`]))),
  sol.p("Sempre queda per sota, perquè el segon percentatge s'aplica sobre un preu diferent. No cal que ho justifiqui: n'hi ha prou que ho vegi en els quatre casos."),

  sol.h3("5. Quina manera de pagar surt més a compte — criteri 1.1"),
  ...sol.taula([13, 23, 22, 20, 22],
    [["", "Compra", "Al comptat", "A terminis", "Guanya"]].concat(c5.map((o, i) =>
      [nou(i), `${o.item.replace(/^Una? /, "").toLowerCase()} de ${o.p} €`, `${o.p} × ${f(1 - o.d / 100)} = ${f(preuC5(o).cash)} €`,
       `${o.q} × ${o.u} = ${o.q * o.u} €`, `*${guanyaC5(o)}*`]))),
  sol.p(ll === null
    ? "*L'apartat c) és el més important de l'examen.* Trenca la regla «al comptat sempre és millor» que l'alumnat s'haurà fabricat amb a) i b): el portàtil surt 15 € més barat a terminis. Si tria «al comptat» sense fer els números, és que recorda en lloc de calcular. Compta per als nivells alts (AN, AE), no per al mínim."
    : `*L'apartat c) és el més important de l'examen.* Trenca la regla «al comptat sempre és millor» que l'alumnat s'haurà fabricat amb a) i b): ${c5[2].item.startsWith("Una") ? "la" : "el"} ${c5[2].item.replace(/^Una? /, "")} surt ${f(preuC5(c5[2]).cash - preuC5(c5[2]).term)} € més barat a terminis. Si tria «al comptat» sense fer els números, és que recorda en lloc de calcular. Compta per als nivells alts (AN, AE), no per al mínim.`),

  sol.h3("6. El preu amb IVA — criteri 5.1"),
  ...sol.taula([19, 22, 16, 20, 23],
    [["", "Sense IVA", "IVA", "Factor", "Amb IVA"]].concat(D.c6.map(([p, x], i) =>
      [LET[i], `${p} €`, `${x} %`, `× ${f(fa(x))}`, e2(p * fa(x))]))),
  sol.p(`A l'apartat d), l'IVA és el reduït (${D.c6[3][1]} %): el factor és × ${f(fa(D.c6[3][1]))} i no × 1,21. Si hi posa 1,21, és que copia el factor de dalt sense mirar el percentatge.`),

  sol.h3("7. Què pagues de cada manera — criteri 1.1"),
  ...sol.taula([13, 27, 22, 20, 18], [
    ["", "Situació", "Una manera", "L'altra", "Més barata"],
    ...m.map((s, i) => [nouC(i), s.nom, s.sa, s.sb, s.guanyaSol]),
  ]),
  sol.p(ll === null
    ? "A l'apartat a), el descompte més gran (20 %) no guanya: és la mateixa idea de l'exercici 5c en una altra situació. Al c), el preu més baix per internet (18 €) tampoc: cal sumar-hi l'enviament. Al d), passa al revés: el preu de partida més alt (60 €) acaba sent el més barat."
    : "Compara sempre els dos preus finals: ni el descompte més gran ni el preu de partida més baix guanyen sempre. Fixa't en els apartats on l'enviament o el preu de partida canvien el resultat."),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1, 2, 3 i 6 → criteri *5.1*, fer servir el factor multiplicador amb la calculadora.",
    "Exercicis 4, 5 i 7 → criteri *1.1*, decidir en una situació real amb els números fets.",
    "El mínim (AS) és fer bé els apartats b) dels exercicis 1, 2, 5 i 6. Els apartats 5c i 7a compten per als nivells alts.",
  ]),
  sol.p("L'objectiu de l'examen *no és calcular bé*: és triar la manera de pagar amb els comptes fets. Els errors de càlcul no haurien de fer baixar la valoració de la decisió."),
  ];
};

X.unitat({ unitat: 2, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }) });
})();
