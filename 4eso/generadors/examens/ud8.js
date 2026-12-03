#!/usr/bin/env node
/*
  4eso/generadors/examens/ud8.js · examen de la Unitat 8 (Mesura indirecta)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. El model és ud3.js.

      node 4eso/generadors/examens/ud8.js                →  4eso/docx/examen-ud8-alumnat.docx
                                                            4eso/docx/examen-ud8-solucionari.docx
      LLAVOR=1234 node 4eso/generadors/examens/ud8.js    →  el mateix, amb una llavor

  D'on surt cada cosa (examen sense llavor = l'original):
  · L'ordre i els apartats a), b), c) i d) són els dels exercicis de u8/fitxa.html i del seu
    solucionari: 1 el producte en creu, 2 amb la calculadora, 3 la doble recta, 4 les ombres no
    es resten (la regla trencada), 5 la vida de cada dia (l'escombra), 6 Pitàgores amb la taula,
    7 els tres casos, 8 ombra o triangle i 9 la drecera del pati (a la fitxa, el 10). On la fitxa
    no en tenia prou, n'hi ha un de nou, que al solucionari porta la marca «nou».
  · Sense els dibuixos (la doble recta de l'exercici 3 es fa de memòria, de 2 en 2: les mides són
    al text), sense la pregunta oberta ni «Com ho dic», i sense l'exercici 9 de la fitxa (les
    basses), que és el mateix que el 6 amb una excusa.
  · Cap exercici demana un catet: sempre es busca el costat llarg, com a la fitxa.
  Amb llavor, les xifres surten d'un generador i el programa en comprova els invariants (les
  divisions són exactes, l'ombra del pal i la seva alçada no coincideixen perquè l'error d'en Marc
  es noti, les terns de Pitàgores són enteres…), però cap persona no les ha revisades.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud8.js: " + msg); };
const f = (x, d = 2) => String(Math.round(x * 10 ** d) / 10 ** d).replace(".", ",");
const NB = " ";
const nb = s => s.replace(/(\d) (?=cm|m\b)/g, "$1" + NB);
const txt = s => dada(nb(s), undefined, { esq: true });
const mst = s => ms(nb(s), undefined, { esq: true });
const m = x => `${f(x)} m`;
const LET = ["a)", "b)", "c)", "d)"];
const L4 = ["b)", "c)", "d)"];

/* ------------------------------------------------------------ les dades -- */
const OBJECTES = ["Arbre", "Fanal", "Edifici", "Campanar", "Torre", "Grua", "Antena", "Xemeneia", "Cartell", "Palmera", "Mur", "Pi"];
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const OMBRA = ["L'alçada d'un arbre, un dia de sol", "L'alçada d'un fanal, amb una escombra al costat", "L'alçada d'un edifici, amb una escombra al costat",
               "L'alçada d'un campanar, un dia de sol", "L'alçada d'una torre, amb un pal clavat al costat"];
const triangle = (a, b) => [`El cable d'una tirolina, des d'una torre de ${a} m fins a ${b} m`, `La diagonal d'un camp de ${b} m per ${a} m`,
  `La diagonal d'una pantalla de ${b} cm per ${a} cm`, `La llargada d'una escala, amb el peu a ${a} m de la paret i l'alçada a ${b} m`,
  `El cable d'una antena de ${a} m, clavat a ${b} m del peu`];

/* L'examen original, tal com surt de la fitxa. */
function dadesFixes() {
  return {
    llavor: null,
    creu: [["Arbre", 3, 2, 12], ["Fanal", 2, 1, 10], ["Edifici", 4, 3, 12], ["Campanar", 5, 2, 20]],             // [objecte, ombra pal, alçada pal, ombra objecte]
    calc: [["Torre", 4, 3, 36], ["Porteria", 2, 1.5, 3.2], ["Cartell", 3, 2, 4.5], ["Xemeneia", 1.5, 1, 24]],
    doble: { s: 3, p: 2, k: [2, 3, 4, 5] },                                                                         // el d és nou
    resten: { P: 2, S: 3, O: 12 },
    vida: [["A", "L'escombra", 2, 1.5, "l'edifici", 20], ["B", "Un fanal", 9, 6, "la teva amiga", 1.6],
           ["A", "Un pal", 2, 3, "un campanar", 18], ["B", "Un arbre", 6, 9, "un nen", 1.5]],                      // [tipus, pal, ombra pal, alçada pal, objecte, dada]; el c i el d són nous
    pitagores: [[3, 4], [6, 8], [5, 12], [9, 12]],
    casos: [["Cable d'una tirolina", 8, 15, "m"], ["Cable d'una antena", 15, 20, "m"], ["Diagonal d'una pantalla", 30, 40, "cm"],
            ["Escala recolzada a la paret", 5, 12, "m"]],                                                           // el d és nou
    camins: [[OMBRA[0], "Ombra"], [triangle(12, 35)[0], "Triangle"], [OMBRA[1], "Ombra"], [triangle(30, 40)[1], "Triangle"]],
    pati: [12, 16],
    nous: true,
  };
}

/* Les xifres d'una llavor. Cada bloc té els seus invariants, comprovats a cal(). */
function dadesAleatories(r) {
  const D = { nous: false };

  // 1. el producte en creu: x = p · o ÷ s, entera
  const creu = () => { for (let k = 0; k < 500; k++) {
    const s = r.int(2, 5), p = r.int(1, 4), o = r.int(s + 1, 40);
    if ((p * o) % s === 0 && p * o / s <= 60 && p * o / s !== o) return [s, p, o]; } throw new Error("ud8.js: cap producte en creu"); };
  const nomsCreu = r.mostra(OBJECTES, 4);
  D.creu = nomsCreu.map(n => [n, ...creu()]);

  // 2. amb decimals: el primer enter, els altres amb almenys un decimal; x amb com a màxim dos decimals
  const decimal = (enter) => { for (let k = 0; k < 2000; k++) {
    const s10 = enter ? 10 * r.int(2, 5) : r.tria([10, 15, 20, 25, 30, 40, 50]), p10 = enter ? 10 * r.int(1, 4) : r.tria([10, 12, 15, 20, 25, 30]),
      o10 = enter ? 10 * r.int(6, 40) : r.int(15, 400);
    if (o10 <= s10 || (p10 * o10 * 10) % s10 !== 0) continue;
    if (!enter && [s10, p10, o10].every(v => v % 10 === 0)) continue;
    return [s10 / 10, p10 / 10, o10 / 10]; } throw new Error("ud8.js: cap producte amb decimals"); };
  const nomsCalc = r.mostra(OBJECTES.concat(["Porteria", "Cistella", "Edifici"]), 4);
  D.calc = nomsCalc.map((n, i) => [n, ...decimal(i === 0)]);

  // 3. la doble recta: un pal (ombra s, alçada p) i quatre ombres que són múltiples de s
  const [s3, p3] = r.tria([[3, 2], [2, 1], [4, 3], [5, 2], [2, 3], [4, 1]]);
  D.doble = { s: s3, p: p3, k: [2, ...r.mostra([3, 4, 5, 6], 3).sort((a, b) => a - b)] };

  // 4. les ombres no es resten: P ≠ S perquè l'error d'en Marc es noti
  const S = r.int(2, 5), k4 = r.int(3, 6);
  let P = r.int(1, 4); while (P === S) P = r.int(1, 4);
  D.resten = { P, S, O: S * k4 };
  cal(D.resten.P !== D.resten.S, "l'alçada i l'ombra del pal no poden coincidir");

  // 5. la vida de cada dia: tipus A (alçada d'un objecte) i B (ombra d'una persona), en l'ordre A, B, A, B
  const tipusA = nom => { for (let k = 0; k < 2000; k++) {
    const s10 = r.tria([10, 15, 20, 30, 40]), p10 = r.tria([10, 12, 15, 20, 30]), o = r.int(5, 40);
    if (s10 !== p10 && (10 * p10 * o) % s10 === 0 && o * 10 > s10) return ["A", nom, s10 / 10, p10 / 10, r.tria(["l'edifici", "un campanar", "una torre", "un arbre", "una porteria"]), o]; }
    throw new Error("ud8.js: cap tipus A"); };
  const tipusB = nom => { for (let k = 0; k < 2000; k++) {
    const h = r.int(4, 12), s = r.int(3, 12), a10 = r.int(12, 18);
    if (s > h && (s * a10) % h === 0 && s * a10 / h >= 5) return ["B", nom, s, h, r.tria(["la teva amiga", "un nen", "en Pau", "la Mar", "un veí"]), a10 / 10]; }
    throw new Error("ud8.js: cap tipus B"); };
  const [n1, n2, n3, n4] = r.mostra(["L'escombra", "Un pal", "Una canya", "Un bastó"], 4);
  D.vida = [tipusA(n1), tipusB(r.tria(["Un fanal", "Un arbre", "Una torre"])), tipusA(n3), tipusB(r.tria(["Un arbre", "Un pi", "Un fanal"]))];

  // 6. Pitàgores amb la taula: el primer, fàcil
  const fac = r.tria([[3, 4, 5], [6, 8, 10]]);
  D.pitagores = [fac, ...r.mostra(TRIPLES.filter(t => t !== fac), 3)].map(([b, c]) => [b, c]);

  // 7. els casos: quatre de la llista (cm o m)
  const CASOS = [["Cable d'una tirolina", 8, 15, "m"], ["Cable d'una antena", 15, 20, "m"], ["Diagonal d'una pantalla", 30, 40, "cm"], ["Escala recolzada a la paret", 5, 12, "m"],
                 ["Rampa d'un pàrquing", 7, 24, "m"], ["Diagonal d'una taula", 60, 80, "cm"], ["Cable d'un pal", 9, 12, "m"], ["Diagonal d'una pista", 15, 20, "m"],
                 ["Cable d'un fanal", 12, 16, "m"], ["Diagonal d'un cartell", 50, 120, "cm"]];
  D.casos = r.mostra(CASOS, 4);

  // 8. ombra o triangle: dues de cada, barrejades
  const [ta, tb] = r.tria([[12, 35], [8, 15], [15, 20], [9, 12], [30, 40], [20, 21]]);
  const trs = triangle(ta, tb);
  D.camins = r.mescla([...r.mostra(OMBRA, 2).map(t => [t, "Ombra"]), ...r.mostra(trs, 2).map(t => [t, "Triangle"])]);

  // 9. la drecera: b i c d'una terna, amb l'estalvi positiu
  const [pb, pc] = r.tria(TRIPLES.filter(t => t[2] <= 26));
  D.pati = r.tria([true, false]) ? [pb, pc] : [pc, pb];
  return D;
}

/* ------------------------------------------------------------- càlculs -- */
function vidaX(v) { return v[0] === "A" ? v[3] * v[5] / v[2] : v[2] * v[5] / v[3]; }      // A: alçada; B: ombra

/* --------------------------------------------------------------- alumnat -- */
const alumnatDe = D => {
  const R = D.resten, arbre = R.P * R.O / R.S, hi = R.O / R.S, dif = R.O - R.S, [pb, pc] = D.pati, a = Math.sqrt(pb * pb + pc * pc);
  cal(Number.isInteger(a), "la diagonal del pati no és entera");
  D.pitagores.forEach(([b, c]) => cal(Number.isInteger(Math.sqrt(b * b + c * c)), `${b} i ${c} no fan una terna`));
  D.casos.forEach(([, b, c]) => cal(Number.isInteger(Math.sqrt(b * b + c * c)), `${b} i ${c} no fan una terna`));
  D.creu.forEach(([, s, p, o]) => cal(Number.isInteger(p * o / s), "x no és entera"));
  D.calc.forEach(([, s, p, o]) => cal(Math.abs(p * o / s * 100 - Math.round(p * o / s * 100)) < 1e-6, "x té massa decimals"));
  D.vida.forEach(v => cal(Math.abs(vidaX(v) * 10 - Math.round(vidaX(v) * 10)) < 1e-6, "x té massa decimals"));
  D.vida.forEach(v => cal(v[0] === "A" ? true : vidaX(v) >= 0.5, "una ombra massa petita"));
  const pal = (s, p) => `${m(s)} d'ombra i ${m(p)} d'alçada`;
  return [
  ...X.exercici(1, "Troba l'alçada x de cada objecte. Multiplica en creu.", {}, [
    X.context("Un pal i un objecte, a la mateixa hora. Posa la taula Ombra | Alçada."),
    X.taulaResposta([7, 17, 23, 19, 34], ["", "Objecte", "Pal (ombra · alçada)", "Ombra de l'objecte", "Alçada"],
      D.creu.map(([n, s, p, o], i) => [LET[i], i === 0 ? ms(n) : dada(n),
        dada(nb(`${m(s)} · ${m(p)}`)), dada(nb(m(o))), i === 0 ? ms(nb(`${s} · x = ${p} · ${o} = ${p * o}  →  ${m(p * o / s)}`)) : ""])),
  ]),

  ...X.exercici(2, "Troba l'alçada x de cada objecte amb la calculadora.", { calc: true }, [
    X.context("Igual que abans, ara amb decimals."),
    X.taulaResposta([7, 17, 23, 19, 34], ["", "Objecte", "Pal (ombra · alçada)", "Ombra de l'objecte", "Alçada"],
      D.calc.map(([n, s, p, o], i) => [LET[i], i === 0 ? ms(n) : dada(n),
        dada(nb(`${m(s)} · ${m(p)}`)), dada(nb(m(o))), i === 0 ? ms(nb(`${f(s)} · x = ${f(p)} · ${f(o)} = ${f(p * o)}  →  ${m(p * o / s)}`)) : ""])),
  ]),

  ...X.exercici(3, "Escriu l'alçada que va amb cada ombra.", {}, [
    X.context(`Un pal de ${m(D.doble.p)} fa una ombra de ${m(D.doble.s)}. Puja de ${D.doble.s} en ${D.doble.s} l'ombra i de ${D.doble.p} en ${D.doble.p} l'alçada.`),
    X.taulaResposta([10, 45, 45], ["", "Ombra", "Alçada"],
      D.doble.k.map((k, i) => [LET[i], i === 0 ? ms(nb(m(k * D.doble.s))) : dada(nb(m(k * D.doble.s))), i === 0 ? ms(nb(m(k * D.doble.p))) : ""])),
  ]),

  ...X.exercici(4, "En Marc diu: «L'arbre fa " + `${R.O} − ${R.S} = ${dif}` + " m més que el pal». Té raó?", { mateixaPagina: true }, [
    X.context(`Un pal de ${m(R.P)} fa una ombra de ${m(R.S)}. L'arbre fa una ombra de ${m(R.O)}.`),
    X.taulaResposta([10, 60, 30], ["", "Pregunta", "Resposta"], [
      ["a)", mst(`Quantes ombres del pal caben a l'ombra de l'arbre?`), ms(nb(`${R.O} ÷ ${R.S} = ${hi}`))],
      ["b)", txt(`L'alçada del pal també hi cap ${hi} vegades. Quant mesura l'arbre?`), ""],
      ["c)", txt("Té raó en Marc? Escriu Sí o No."), ""],
      ["d)", txt("Quants metres més alt que el pal és l'arbre?"), ""],
    ]),
  ]),

  ...X.exercici(5, "Calcula l'alçada o l'ombra.", { calc: true }, [
    X.context("Escriu la taula Ombra | Alçada. Compte: a vegades la x és l'ombra."),
    X.taulaResposta([8, 62, 30], ["", "Pregunta", "Resposta"],
      D.vida.map((v, i) => {
        const [t, nom, s, p, obj, dd] = v;
        const q = t === "A"
          ? `${nom} de ${m(p)} fa una ombra de ${m(s)}. ${obj[0].toUpperCase() + obj.slice(1)} fa una ombra de ${m(dd)}. Quina és l'alçada?`
          : `${nom} de ${m(p)} fa una ombra de ${m(s)}. ${obj[0].toUpperCase() + obj.slice(1)} fa ${m(dd)}. Quina ombra fa?`;
        const sup = t === "A" ? `${f(s)} · x = ${f(p)} · ${f(dd)} = ${f(p * dd)}  →  ${m(vidaX(v))}`
                              : `${f(p)} · x = ${f(s)} · ${f(dd)} = ${f(s * dd)}  →  ${m(vidaX(v))}`;
        return [LET[i], i === 0 ? mst(q) : txt(q), i === 0 ? mst(sup) : ""];
      })),
  ]),

  ...X.exercici(6, "Calcula el costat llarg a. Fes servir a² = b² + c².", { calc: true }, [
    X.context("Els dos costats curts, b i c, fan l'angle recte. El llarg és davant."),
    X.taulaResposta([10, 22, 26, 20, 22], ["", "b i c", "b² + c²", "a²", "a"],
      D.pitagores.map(([b, c], i) => [LET[i], i === 0 ? ms(`${b} i ${c}`) : dada(`${b} i ${c}`),
        i === 0 ? ms(`${b * b} + ${c * c}`) : "", i === 0 ? ms(String(b * b + c * c)) : "", i === 0 ? ms(String(Math.sqrt(b * b + c * c))) : ""])),
  ]),

  ...X.exercici(7, "Calcula a, el costat llarg.", { calc: true, mateixaPagina: true }, [
    X.context("Escriu les unitats: m o cm."),
    X.taulaResposta([8, 38, 26, 28], ["", "Cas", "b i c", "a"],
      D.casos.map(([n, b, c, u], i) => [LET[i], i === 0 ? mst(n) : txt(n), i === 0 ? ms(nb(`${b} ${u} i ${c} ${u}`)) : dada(nb(`${b} ${u} i ${c} ${u}`)),
        i === 0 ? ms(nb(`${b * b} + ${c * c} = ${b * b + c * c}  →  ${Math.sqrt(b * b + c * c)} ${u}`)) : ""])),
  ]),

  ...X.exercici(8, "Ombra o triangle? Escriu el camí per calcular-ho.", {}, [
    X.context("Ombra: una cosa dreta, el sol, un pal al costat. Triangle: un angle recte, dos costats que es mesuren."),
    X.taulaResposta([8, 62, 30], ["", "Què vull saber?", "Camí"],
      D.camins.map(([t, c], i) => [LET[i], i === 0 ? mst(t) : txt(t), i === 0 ? ms(c) : ""])),
  ]),

  ...X.exercici(9, "Quant s'estalvia anant per la diagonal del pati?", { calc: true }, [
    X.context(`Un pati fa ${pb} m per ${pc} m. Pots anar per les dues parets o en diagonal.`),
    X.taulaResposta([10, 60, 30], ["", "Pregunta", "Resposta"], [
      ["a)", mst("Per les dues parets"), ms(nb(`${pb} + ${pc} = ${pb + pc} m`))],
      ["b)", txt(`En diagonal: a² = ${pb}² + ${pc}². Quant val a?`), ""],
      ["c)", txt("Quants metres t'estalvies?"), ""],
      ["d)", txt("Vas per les parets i tornes en diagonal. Quants metres fas?"), ""],
    ]),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const TRAS = { spacing: { before: X.tw(5), after: X.tw(8) } };

const solucionariDe = D => privat => {
  const ll = D.llavor, nou = D.nous;
  const R = D.resten, arbre = R.P * R.O / R.S, hi = R.O / R.S, dif = R.O - R.S, [pb, pc] = D.pati, a = Math.sqrt(pb * pb + pc * pc);
  const marca = i => (nou && i === 3 ? "d) nou" : LET[i]);
  const marca2 = i => (nou && i >= 2 ? `${LET[i]} nou` : LET[i]);
  return [
  ...sol.titol(8),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Calculadora disponible a tot l'examen. Cap exercici demana un catet: sempre es busca el costat llarg.`,
    ...X.avisLlavor(ll),
    ...(ll === null ? ["*Com s'ha construït:* en l'ordre de la fitxa (_u8/fitxa.html_): el producte en creu (1, 2), la doble recta (3), la regla trencada (4), l'escombra (5), Pitàgores (6, 7), el camí (8) i la drecera del pati (9, el 10 de la fitxa). A cada exercici, l'apartat a) resolt com a model i tres per fer. Sense dibuixos ni preguntes obertes. Els apartats marcats «nou» no són a la fitxa: són del 3/12/2026, del mateix tipus d'ítem que la fitxa i amb les xifres comprovades pel programa, però el docent encara no els ha revisat."] : []),
    "*Dues valoracions separades:* l'objectiu és plantejar bé la taula. Puntua per separat el *plantejament* i el *càlcul*: un error aritmètic no hauria de fer baixar la valoració si el plantejament és correcte.",
  ]),

  sol.h3("1. El producte en creu — criteri 1.1"),
  ...sol.taula([9, 21, 22, 24, 24], [["", "Objecte", "Pal (ombra, alçada)", "Resolem", "x"]].concat(
    D.creu.map(([n, s, p, o], i) => [LET[i], n, `${m(s)}, ${m(p)}`, `${s} · x = ${p} · ${o} = ${p * o}`, `*${m(p * o / s)}*`]))),
  sol.p("*Error típic:* posar els nombres a la taula en l'ordre equivocat (l'ombra de l'objecte a la columna Alçada) o multiplicar els dos de la mateixa fila. Ombra del pal amb x, ombra de l'objecte amb l'alçada del pal.", TRAS),

  sol.h3("2. Amb la calculadora — criteri 1.1"),
  ...sol.taula([9, 21, 22, 30, 18], [["", "Objecte", "Pal", "Resolem", "x"]].concat(
    D.calc.map(([n, s, p, o], i) => [LET[i], n, `${m(s)}, ${m(p)}`, `${f(s)} · x = ${f(p)} · ${f(o)} = ${f(p * o)}`, `*${m(p * o / s)}*`]))),

  sol.h3(nou ? "3. La doble recta — criteri 5.1 · la d, nova" : "3. La doble recta — criteri 5.1"),
  sol.p(`Un pal de ${m(D.doble.p)} fa una ombra de ${m(D.doble.s)}: ` + D.doble.k.map((k, i) => `${LET[i]} ${m(k * D.doble.s)} → *${m(k * D.doble.p)}*`).join("; ") +
    `. Es troba seguint la recta de baix de ${D.doble.p} en ${D.doble.p}, mentre la de dalt puja de ${D.doble.s} en ${D.doble.s}: és la mateixa doble recta de la Unitat 3, ara amb ombra i alçada.` +
    (nou ? " La d) és nova (ombra de 15 m)." : ""), TRAS),

  sol.h3("4. La regla trencada · les ombres no es resten — criteri 5.1"),
  sol.p(`a) ${R.O} ÷ ${R.S} = *${hi}*  ·  b) ${R.P} · ${hi} = *${m(arbre)}*  ·  c) *No*: si en Marc tingués raó, l'arbre faria ${R.P} + ${dif} = ${R.P + dif} m.  ·  d) ${arbre} − ${R.P} = *${m(arbre - R.P)}*` +
    (nou ? " (la d) és nova: l'alçada que sobra, no pas la resta de les ombres)." : "."), TRAS),
  sol.p("És l'error principal de la unitat: tractar la relació ombra–alçada com una resta i no com «quantes vegades hi cap». Compta per als nivells alts (AN, AE), no per al mínim."),

  sol.h3(nou ? "5. A la vida de cada dia — criteri 6.1 · la c i la d, noves" : "5. A la vida de cada dia — criteri 6.1"),
  ...sol.taula([8, 66, 26], [["", "Pregunta", "Resolem"]].concat(
    D.vida.map((v, i) => {
      const [t, nom, s, p, obj, dd] = v;
      return [marca2(i), t === "A" ? `Alçada: ${nom.toLowerCase()} ${m(p)}/${m(s)}, ${obj} amb ${m(dd)} d'ombra` : `Ombra: ${nom.toLowerCase()} ${m(p)}/${m(s)}, ${obj} fa ${m(dd)}`,
        t === "A" ? `${f(s)} · x = ${f(p)} · ${f(dd)} = ${f(p * dd)} → *${m(vidaX(v))}*` : `${f(p)} · x = ${f(s)} · ${f(dd)} = ${f(s * dd)} → *${m(vidaX(v))}*`];
    }))),
  sol.p("Als apartats de tipus ombra la incògnita és a la columna de l'ombra, no a la de l'alçada. Qui ha memoritzat «la x va a l'alçada» s'hi encalla; qui omple la taula amb el que diu l'enunciat, no. *Error típic:* posar l'alçada de l'escombra o del pal a la columna de l'ombra."),

  sol.h3("6. Pitàgores amb la taula — criteri 1.1"),
  ...sol.taula([10, 22, 26, 20, 22], [["", "b i c", "b² + c²", "a²", "a"]].concat(
    D.pitagores.map(([b, c], i) => [LET[i], `${b} i ${c}`, `${b * b} + ${c * c}`, String(b * b + c * c), `*${Math.sqrt(b * b + c * c)}*`]))),
  sol.p("*Error típic:* parar a a² i dir que a = " + (D.pitagores[1][0] ** 2 + D.pitagores[1][1] ** 2) + ". Cal l'arrel (tecla √ de la calculadora).", TRAS),

  sol.h3(nou ? "7. Els casos — criteri 1.1 · la d, nova" : "7. Els casos — criteri 1.1"),
  ...sol.taula([10, 38, 20, 32], [["", "Cas", "b i c", "a"]].concat(
    D.casos.map(([n, b, c, u], i) => [marca(i), n, `${b} ${u} i ${c} ${u}`, `${b * b} + ${c * c} = ${b * b + c * c} → *${Math.sqrt(b * b + c * c)} ${u}*`]))),
  sol.p("Pitàgores només es fa servir quan *dos costats es coneixen de debò*: la distància a terra es mesura amb la cinta, i l'alçada del pal o de la torre ja se sap. No serveix per trobar una alçada que no es pot mesurar: per a les alçades, les ombres."),

  sol.h3("8. Ombra o triangle? — criteri 5.1"),
  sol.p(D.camins.map(([, c], i) => `${LET[i]} *${c}*`).join("  ·  ") + ". Només es tria, sense calcular. L'error que delata és fer servir Pitàgores per a una alçada.", TRAS),

  sol.h3(nou ? "9. La drecera del pati — criteri 6.1 · la d, nova" : "9. La drecera del pati — criteri 6.1"),
  sol.p(`a) ${pb} + ${pc} = ${pb + pc} m  ·  b) a² = ${pb * pb} + ${pc * pc} = ${pb * pb + pc * pc} → a = *${m(a)}*  ·  c) ${pb + pc} − ${a} = *${m(pb + pc - a)}*` +
    (nou ? `  ·  d) (nova) ${pb + pc} + ${a} = *${m(pb + pc + a)}*` : `  ·  d) ${pb + pc} + ${a} = *${m(pb + pc + a)}*`) + ".", TRAS),
  sol.p("Aquí la resposta no és la hipotenusa sola, sinó comparar-la amb el camí per les parets. Si fa b) bé però no sap què fer amb el resultat, el que falla és el context, no el compte."),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1, 2, 6 i 7 → criteri *1.1*, resoldre situacions reals de mesura.",
    "Exercicis 3, 4 i 8 → criteri *5.1*, reconèixer la relació proporcional entre ombra i alçada i triar el camí.",
    "Exercicis 5 i 9 → criteri *6.1*, aplicar la mesura indirecta a la vida de cada dia.",
    "El mínim (AS) és fer bé els apartats b) dels exercicis 1 i 6. L'apartat 4c compta per als nivells alts.",
  ]),
  ];
};

/* ------------------------------------------------------------------ API -- */
X.unitat({ unitat: 8, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }) });
})();
