#!/usr/bin/env node
/*
  1eso/generadors/examens/ud1.js · examen de la Unitat 1 (Nombres naturals)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md, les mateixes que a l'altre curs.

      LLAVOR=1234 node 1eso/generadors/examens/ud1.js   →  el mateix, amb una llavor
      node 1eso/generadors/examens/ud1.js   →  1eso/docx/examen-ud1-alumnat.docx
                                                1eso/docx/examen-ud1-solucionari.docx

  D'on surt cada cosa:
  · L'ordre dels exercicis, de l'examen de la unitat 1 del grup. Els seus
    exercicis 7 i 8 (propietats de les potències i potències de 10) queden
    fora, com a docs/MAPA-ADAPTACIO.md.
  · Els apartats a), b), c) i d), de les quatre fitxes de la unitat
    (u1/fitxa.html, u1/nombres.html, u1/ordre.html i u1/repas.html) i dels
    seus solucionaris, que estan validats. Els dos que no hi són (exercici 7,
    c i d) porten la marca «nou» al solucionari.
  · Sense calculadora: l'avís és el de la targeta de les taules. Totes les
    multiplicacions són de la targeta, les sumes es fan sense portar-ne i cap
    nombre passa de 999.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol, MIDA } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud1.js: " + msg); };

/* ------------------------------------------ la clau dels noms (exercici 9) --
   La mateixa de la fitxa 2: res no es demana de memòria. Una sola taula de deu
   files, perquè les quatre columnes quedin alineades, amb la vora per fora. */
const NOMS = [
  [[1, "u"], [2, "dos"], [3, "tres"], [4, "quatre"], [5, "cinc"], [6, "sis"], [7, "set"], [8, "vuit"], [9, "nou"]],
  [[10, "deu"], [11, "onze"], [12, "dotze"], [13, "tretze"], [14, "catorze"], [15, "quinze"], [16, "setze"],
   [17, "disset"], [18, "divuit"], [19, "dinou"]],
  [[20, "vint"], [30, "trenta"], [40, "quaranta"], [50, "cinquanta"], [60, "seixanta"], [70, "setanta"],
   [80, "vuitanta"], [90, "noranta"]],
  [[100, "cent"], [200, "dos-cents"], [300, "tres-cents"], [400, "quatre-cents"], [500, "cinc-cents"],
   [600, "sis-cents"], [700, "set-cents"], [800, "vuit-cents"], [900, "nou-cents"]],
];
const MIDA_CLAU = 13;
function clauNoms() {
  return () => {
    const par = X.AMPLE / 4;
    const col = [];
    for (let i = 0; i < 4; i++) col.push(Math.round(par * 0.3), Math.round(par * 0.7));
    col[col.length - 1] += X.AMPLE - col.reduce((a, b) => a + b, 0);
    const b = X.vora(2, X.G.tinta);
    const files = [];
    for (let r = 0; r < 10; r++) {
      const celes = [];
      NOMS.forEach((llista, k) => {
        const [n, nom] = llista[r] || ["", ""];
        const pad = { top: r === 0 ? X.tw(0.5 * X.REM) : 20, bottom: r === 9 ? X.tw(0.5 * X.REM) : 20, left: 0, right: 0 };
        celes.push(X.cela(X.par(X.run(String(n), { bold: true, size: X.mig(MIDA_CLAU) }),
                                { alignment: X.docx.AlignmentType.RIGHT }), { w: col[2 * k], margins: { ...pad, right: X.tw(0.4 * X.REM) } }));
        celes.push(X.cela(X.par(X.run(nom, { size: X.mig(MIDA_CLAU) })), { w: col[2 * k + 1], margins: pad }));
      });
      files.push(new X.docx.TableRow({ cantSplit: true, children: celes }));
    }
    return X.taula(col, files, { borders: { top: b, bottom: b, left: b, right: b, insideHorizontal: X.CAP, insideVertical: X.CAP } });
  };
}

/* El nom d'un nombre de 100 a 999, amb la mateixa clau (u, dos… vint-i-u, trenta-dos…). */
const NOM_DE = Object.fromEntries(NOMS.flat());
function nomDe(n) {
  const h = Math.floor(n / 100), r = n % 100;
  const cent = h === 1 ? "cent" : NOM_DE[h] + "-cents";
  let resta;
  if (r === 0) resta = "";
  else if (r < 20 || r % 10 === 0) resta = NOM_DE[r];
  else if (r < 30) resta = "vint-i-" + NOM_DE[r % 10];
  else resta = NOM_DE[r - r % 10] + "-" + NOM_DE[r % 10];
  return resta ? cent + " " + resta : cent;
}

/* ------------------------------------------------------------ les dades -- */
function dadesFixes() {
  return {
    mul: [[7, 8], [9, 7], [8, 5], [8, 4]],
    falta: [[7, 8, "dre"], [6, 7, "dre"], [5, 4, "esq"], [4, 7, "esq"]],        // [a, b, on és el forat]; surt a · b
    girar: [[7, 8], [6, 9], [6, 8], [2, 5]],
    parteix: [[3, 2], [4, 3], [2, 4], [4, 2]],
    quad: [3, 2, 4, 5],
    arrel: [4, 3, 5, 6],
    entre: [[13, 3], [20, 4], [30, 5], [50, 7]],
    dig: [[2, 4, 3], [3, 0, 5], [1, 2, 4], [0, 3, 6]],
    noms: [243, 510, 222, 108],
    ordre: [[2, 3, 4], [1, 2, 5], [2, 3, 4], [1, 2, 4]],
    nous: true,
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = { nous: false };
  const dif = (gen, n, clau = JSON.stringify) => {              // n elements diferents
    const out = [], vistos = new Set();
    for (let t = 0; t < 500 && out.length < n; t++) { const x = gen(), k = clau(x); if (!vistos.has(k)) { vistos.add(k); out.push(x); } }
    cal(out.length === n, "no surten prou casos diferents");
    return out;
  };
  const par = () => { let a = r.int(2, 9), b = r.int(2, 9); while (a === b) b = r.int(2, 9); return [a, b]; };
  const sensePar = ([a, b]) => [Math.min(a, b), Math.max(a, b)].join();
  // 1. buscar a la targeta
  D.mul = dif(par, 4, sensePar);
  // 2. el número que falta: dos apartats amb el forat al darrere i dos amb el forat al davant
  D.falta = dif(par, 4, ([a, b]) => a * b).map(([a, b], i) => [a, b, i < 2 ? "dre" : "esq"]);
  // 3. girar el rectangle
  D.girar = dif(par, 4, sensePar);
  // 4. partir pel 10: a · (10 + u), sense portar-ne
  D.parteix = dif(() => [r.int(2, 4), r.int(1, 4)], 4);
  // 5. els quadrats i 6. les arrels
  D.quad = r.mostra([2, 3, 4, 5, 6, 7, 8, 9], 4);
  D.arrel = r.mostra([2, 3, 4, 5, 6, 7, 8, 9], 4);
  // 7. entre quins dos nombres: m és entre n² i (n+1)², els quadrats de la llista de l'enunciat (9 a 64)
  D.entre = r.mostra([3, 4, 5, 6, 7], 4).map(n => [r.int(n * n + 1, (n + 1) * (n + 1) - 1), n]);
  // 8. centenes, desenes i unitats: sense zeros, amb un zero a les desenes, sense zeros, amb un zero a les centenes
  const d9 = () => r.int(1, 9);
  D.dig = [[d9(), d9(), d9()], [d9(), 0, d9()], [d9(), d9(), d9()], [0, d9(), d9()]];
  // 9. el nom: compost, entre 10 i 19, vint-i-…, cent + unitat
  D.noms = [r.int(2, 9) * 100 + r.int(3, 9) * 10 + d9(), r.int(2, 9) * 100 + r.int(10, 19), r.int(2, 9) * 100 + 20 + d9(), 100 + d9()];
  // 10. l'ordre de les operacions: x + y · z, x + y · z, (x + y) · z, z · (x + y)
  const op = () => [r.int(1, 5), r.int(2, 5), r.int(2, 5)];
  D.ordre = [op(), op(), op(), op()];
  return D;
}

/* ------------------------------------------------------------ l'alumnat -- */
const alumnatDe = D => {
  const M = D.mul, F = D.falta, G = D.girar, P = D.parteix, Q = D.quad, A = D.arrel, E = D.entre, DG = D.dig, N = D.noms, O = D.ordre;
  const forat = ([a, b, on]) => on === "dre" ? `${a} · … = ${a * b}` : `… · ${b} = ${a * b}`;
  const enun = [`${O[0][0]} + ${O[0][1]} · ${O[0][2]}`, `${O[1][0]} + ${O[1][1]} · ${O[1][2]}`, `(${O[2][0]} + ${O[2][1]}) · ${O[2][2]}`, `${O[3][2]} · (${O[3][0]} + ${O[3][1]})`];
  return [
  ...X.exercici(1, "Busca a la targeta el resultat de cada multiplicació.", {}, [
    X.taulaResposta([16, 42, 42], ["", "Multiplicació", "Resultat"], [
      ["a)", dada(`${M[0][0]} · ${M[0][1]}`), ms(String(M[0][0] * M[0][1]))],
      ...M.slice(1).map(([a, b], i) => [LL[i], dada(`${a} · ${b}`), ""]),
    ]),
  ]),

  ...X.exercici(2, "Busca a la targeta el número que falta.", { mateixaPagina: true }, [
    X.context("Tria la taula del número que ja tens. Si el forat és al davant, gira el rectangle."),
    X.taulaResposta([16, 42, 42], ["", "Multiplicació", "El número que falta"], [
      ["a)", dada(forat(F[0])), ms(String(F[0][1]))],
      ...F.slice(1).map((f, i) => [LL[i], dada(forat(f)), ""]),
    ]),
  ]),

  ...X.exercici(3, "Escriu el resultat sense tornar a fer la multiplicació.", {}, [
    X.context("Si gires el rectangle, els quadrets no canvien."),
    X.taulaResposta([14, 36, 25, 25], ["", "Ja saps que", "Quant és?", "Resultat"], [
      ["a)", dada(`${G[0][0]} · ${G[0][1]} = ${G[0][0] * G[0][1]}`), dada(`${G[0][1]} · ${G[0][0]}`), ms(String(G[0][0] * G[0][1]))],
      ...G.slice(1).map(([a, b], i) => [LL[i], dada(`${a} · ${b} = ${a * b}`), dada(`${b} · ${a}`), ""]),
    ]),
  ]),

  ...X.exercici(4, "Parteix el rectangle pel 10. Després ajunta les dues parts.", { mateixaPagina: true }, [
    X.context("La targeta arriba fins al 10."),
    X.taulaResposta([9, 22, 23, 23, 23], ["", "Multiplicació", "La part de 10", "La part petita", "Ajunta-les"], [
      ["a)", dada(`${P[0][0]} · ${10 + P[0][1]}`), ms(`${P[0][0]} · 10 = ${P[0][0] * 10}`), ms(`${P[0][0]} · ${P[0][1]} = ${P[0][0] * P[0][1]}`),
       ms(`${P[0][0] * 10} + ${P[0][0] * P[0][1]} = ${P[0][0] * (10 + P[0][1])}`)],
      ...P.slice(1).map(([a, u], i) => [LL[i], dada(`${a} · ${10 + u}`), "", "", ""]),
    ]),
  ]),

  ...X.exercici(5, "Escriu com es llegeix cada quadrat, la multiplicació i el resultat.", {}, [
    X.context(`${Q[0]}² vol dir ${Q[0]} · ${Q[0]}: un quadrat de ${Q[0]} per ${Q[0]}.`),
    X.taulaResposta([10, 18, 30, 24, 18], ["", "Quadrat", "Es llegeix", "Multiplicació", "Resultat"], [
      ["a)", dada(`${Q[0]}²`), ms(`${Q[0]} al quadrat`), ms(`${Q[0]} · ${Q[0]}`), ms(String(Q[0] * Q[0]))],
      ...Q.slice(1).map((n, i) => [LL[i], dada(`${n}²`), "", "", ""]),
    ]),
  ]),

  ...X.exercici(6, "Escriu el resultat de cada arrel.", { mateixaPagina: true }, [
    X.context(`L'arrel és el costat del quadrat: amb ${A[0] * A[0]} quadrets, el costat en té ${A[0]}.`),
    X.taulaResposta([16, 42, 42], ["", "Arrel", "Resultat"], [
      ["a)", dada(`√${A[0] * A[0]}`, MIDA.arrel), ms(String(A[0]))],
      ...A.slice(1).map((n, i) => [LL[i], dada(`√${n * n}`, MIDA.arrel), ""]),
    ]),
  ]),

  ...X.exercici(7, "Escriu entre quins dos nombres és cada arrel.", {}, [
    X.context("Mira els quadrats: 9, 16, 25, 36, 49 i 64."),
    X.taulaResposta([16, 28, 28, 28], ["", "Arrel", "Entre", "i"], [
      ["a)", dada(`√${E[0][0]}`, MIDA.arrel), ms(String(E[0][1])), ms(String(E[0][1] + 1))],
      ...E.slice(1).map(([m], i) => [LL[i], dada(`√${m}`, MIDA.arrel), "", ""]),           // c i d, nous
    ]),
  ]),

  ...X.exercici(8, "Escriu el nombre que fan les centenes, les desenes i les unitats.", { mateixaPagina: true }, [
    X.taulaResposta([10, 22, 22, 22, 24], ["", "Centenes", "Desenes", "Unitats", "El nombre"], [
      ["a)", dada(String(DG[0][0])), dada(String(DG[0][1])), dada(String(DG[0][2])), ms(String(DG[0][0] * 100 + DG[0][1] * 10 + DG[0][2]))],
      ...DG.slice(1).map((d, i) => [LL[i], dada(String(d[0])), dada(String(d[1])), dada(String(d[2])), ""]),
    ]),
  ]),

  ...X.exercici(9, "Escriu com es diu cada nombre. Mira la clau.", {}, [
    clauNoms(),
    () => X.espai(8, { keepNext: true }),
    X.context("El guionet va entre les desenes i les unitats, i entre les unitats i les centenes. Del 21 al 29, amb una i."),
    X.taulaResposta([10, 18, 72], ["", "Nombre", "Es diu"], [
      ["a)", dada(String(N[0])), ms(nomDe(N[0]))],
      ...N.slice(1).map((n, i) => [LL[i], dada(String(n)), ""]),
    ]),
  ]),

  /* El 10 va sol: amb la clau dels noms, el 9 ja omple la pàgina. */
  ...X.exercici(10, "Fes primer el que toca. Després fes l'altra operació.", {}, [
    X.context("Sense parèntesis, primer es multiplica. Amb parèntesis, primer es fa el parèntesi."),
    X.taulaResposta([10, 30, 30, 30], ["", "Operació", "Primer", "Després"], [
      ["a)", dada(enun[0]), ms(`${O[0][1]} · ${O[0][2]} = ${O[0][1] * O[0][2]}`), ms(`${O[0][0]} + ${O[0][1] * O[0][2]} = ${O[0][0] + O[0][1] * O[0][2]}`)],
      ...enun.slice(1).map((e, i) => [LL[i], dada(e), "", ""]),
    ]),
  ]),
  ];
};
const LL = ["b)", "c)", "d)"];

/* ---------------------------------------------------------- solucionari -- */
const TRAS_TITOL = { spacing: { before: X.tw(5), after: X.tw(8) } };

const solucionariDe = D => privat => {
  const M = D.mul, F = D.falta, G = D.girar, P = D.parteix, Q = D.quad, A = D.arrel, E = D.entre, DG = D.dig, N = D.noms, O = D.ordre;
  const nou = D.nous ? " nou" : "";
  const num = d => d[0] * 100 + d[1] * 10 + d[2];
  const prod = ([a, b]) => `${a} · ${b} = ${a * b}`;
  const faltaTxt = ([a, b, on], i) => `${["a) resolt: ", "b) ", "c) ", "d) "][i]}*${a} · ${b} = ${a * b}*, ${i === 0 ? "falta el" : "el"} ${on === "dre" ? b : a}`;
  const [oa, ob, oc, od] = O;
  const enun = [`${oa[0]} + ${oa[1]} · ${oa[2]}`, `${ob[0]} + ${ob[1]} · ${ob[2]}`, `(${oc[0]} + ${oc[1]}) · ${oc[2]}`, `${od[2]} · (${od[0]} + ${od[1]})`];
  const pri = [`${oa[1]} · ${oa[2]} = ${oa[1] * oa[2]}`, `${ob[1]} · ${ob[2]} = ${ob[1] * ob[2]}`, `${oc[0]} + ${oc[1]} = ${oc[0] + oc[1]}`, `${od[0]} + ${od[1]} = ${od[0] + od[1]}`];
  const des = [`${oa[0]} + ${oa[1] * oa[2]} = ${oa[0] + oa[1] * oa[2]}`, `${ob[0]} + ${ob[1] * ob[2]} = ${ob[0] + ob[1] * ob[2]}`,
               `${oc[0] + oc[1]} · ${oc[2]} = ${(oc[0] + oc[1]) * oc[2]}`, `${od[2]} · ${od[0] + od[1]} = ${od[2] * (od[0] + od[1])}`];
  const fc = F[2];                                               // l'apartat c): el forat és al davant
  return [
  ...sol.titol(1),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Sense calculadora: la *targeta de les taules* és al davant tota l'estona, i a l'exercici 9 hi ha la clau dels noms.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* l'ordre dels exercicis és el de l'examen del grup, sense els exercicis de propietats de les potències i de potències de 10. A cada exercici, l'apartat a) resolt com a model i tres per fer, amb els ítems de les quatre fitxes de la unitat. Cap pregunta de justificació oberta. Els apartats marcats «nou» no són a les fitxes; es van revisar el 30/9/2026.",
    "*Si cal, en dues sessions:* els exercicis 1 a 5 (la multiplicació) i els 6 a 10 (quadrats, arrels, nombres i ordre).",
    "*Dues valoracions separades:* si falla un resultat, mira si ha triat bé què fer (la taula, la part de 10, l'operació que va primer) i si ha buscat bé a la targeta. Un error de targeta no hauria de fer baixar la valoració del que ha decidit.",
  ]),

  sol.h3("1. Buscar a la targeta"),
  sol.p(`a) resolt: *${prod(M[0])}*; b) *${prod(M[1])}*; c) *${prod(M[2])}*; d) *${prod(M[3])}*. Són les de la pàgina 3 de la fitxa de repàs.`, TRAS_TITOL),

  sol.h3("2. El número que falta"),
  sol.p(`${F.map(faltaTxt).join("; ")}.`, TRAS_TITOL),
  sol.p(`*Error típic:* escriure el resultat en lloc del número que falta. Als apartats c i d el forat és al davant: es busca a la taula del número que es té, i surt el rectangle girat (${fc[1]} · ${fc[0]} = ${fc[0] * fc[1]}).`),

  sol.h3("3. Girar el rectangle"),
  sol.p(`a) resolt: *${G[0][1]} · ${G[0][0]} = ${G[0][0] * G[0][1]}*; b) *${G[1][1]} · ${G[1][0]} = ${G[1][0] * G[1][1]}*; c) *${G[2][1]} · ${G[2][0]} = ${G[2][0] * G[2][1]}*; d) *${G[3][1]} · ${G[3][0]} = ${G[3][0] * G[3][1]}*. Si ho busca a la targeta en lloc de girar el rectangle, també està bé: surt el mateix.`, TRAS_TITOL),

  sol.h3("4. Partir el rectangle pel 10"),
  ...sol.taula([16, 21, 21, 22, 20], [
    ["", "Multiplicació", "La part de 10", "La part petita", "Ajunta-les"],
    ...P.map(([a, u], i) => [i === 0 ? "a) resolt" : ["", "b)", "c)", "d)"][i], `${a} · ${10 + u}`, `${a} · 10 = ${a * 10}`, `${a} · ${u} = ${a * u}`, `${a * 10} + ${a * u} = ${a * (10 + u)}`]),
  ]),
  sol.p("Les sumes es fan sense portar-ne. Si ho fa bé però s'equivoca en una part, que la busqui a la targeta."),

  sol.h3("5. El quadrat d'un nombre"),
  ...sol.taula([16, 16, 28, 20, 20], [
    ["", "Quadrat", "Es llegeix", "Multiplicació", "Resultat"],
    ...Q.map((n, i) => [i === 0 ? "a) resolt" : ["", "b)", "c)", "d)"][i], `${n}²`, `${n} al quadrat`, `${n} · ${n}`, String(n * n)]),
  ]),
  sol.p(`*Error típic:* dir que ${Q[0]}² és ${2 * Q[0]}, fent ${Q[0]} · 2. És la regla trencada de la fitxa 1. Es dona per bo «${Q[0]} elevat a 2» a la columna del mig.`),

  sol.h3("6. El costat del quadrat"),
  sol.p(`a) resolt: *√${A[0] * A[0]} = ${A[0]}*; b) *√${A[1] * A[1]} = ${A[1]}*; c) *√${A[2] * A[2]} = ${A[2]}*; d) *√${A[3] * A[3]} = ${A[3]}*. Si li costa, que busqui a la targeta la multiplicació amb els dos números iguals: ${A[3]} · ${A[3]} = ${A[3] * A[3]}.`, TRAS_TITOL),

  sol.h3("7. Entre quins dos nombres · nivells alts"),
  ...sol.taula([20, 20, 30, 30], [
    ["", "Arrel", "Entre", "i"],
    ...E.map(([m, n], i) => [i === 0 ? "a) resolt" : (i === 1 ? "b)" : (i === 2 ? "c)" : "d)") + nou), `√${m}`, `${n} (${n}² = ${n * n})`, `${n + 1} (${n + 1}² = ${(n + 1) * (n + 1)})`]),
  ]),
  sol.p("És l'exercici 9 de la fitxa 1, sense el dibuix. *Compta per als nivells alts, no per al mínim.*"),

  sol.h3("8. Centenes, desenes i unitats"),
  sol.p(`a) resolt: *${num(DG[0])}*; b) *${num(DG[1])}*; c) *${num(DG[2])}*; d) *${num(DG[3])}*. *Error típic:* a l'apartat b, escriure ${DG[1][0]}${DG[1][2]}, sense el zero de les desenes. A l'apartat d, el 0 de les centenes no s'escriu: és ${num(DG[3])}, no 0${num(DG[3])}.`, TRAS_TITOL),

  sol.h3("9. El nom del nombre"),
  sol.p(`a) resolt: *${nomDe(N[0])}*; b) *${nomDe(N[1])}*; c) *${nomDe(N[2])}*; d) *${nomDe(N[3])}*. *Error típic:* el guionet. Entre la centena i la resta no n'hi va: «${nomDe(N[3])}», i no «${nomDe(N[3]).replace(" ", "-")}».`, TRAS_TITOL),

  sol.h3("10. Què es fa primer"),
  ...sol.taula([22, 26, 26, 26], [
    ["", "Operació", "Primer", "Després"],
    ...enun.map((e, i) => [i === 0 ? "a) resolt" : ["", "b)", "c)", "d)"][i], e, pri[i], des[i]]),
  ]),
  sol.p(`*Error típic:* fer-ho d'esquerra a dreta, com es llegeix, i escriure ${(ob[0] + ob[1]) * ob[2]} a l'apartat b. És la regla trencada de la fitxa 3.`),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1 i 2 → busca a la targeta una multiplicació i el número que falta.",
    "Exercicis 3 i 4 → fa servir el rectangle: el gira i el parteix pel 10.",
    "Exercicis 5 i 6 → el quadrat d'un nombre i el seu costat.",
    "Exercici 7 → *nivells alts*: entre quins dos nombres és una arrel.",
    "Exercicis 8 i 9 → centenes, desenes i unitats fins al 999, i el nom del nombre, amb el zero.",
    "Exercici 10 → l'ordre de les operacions, amb parèntesi i sense.",
  ]),
  sol.p("Els criteris de la SA del grup (1.3, 2.1 i 8.1) són de referència: l'avaluació es fa amb els criteris del PI. Una explicació oral registrada en el moment, o el codi d'una tasca tancada de la caixa d'eines, valen igual que l'examen escrit."),
  ];
};

X.unitat({
  unitat: 1, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }),
  materia: "Matemàtiques",
  creador: "Matemàtiques",
  avis: { text: "Pots fer servir la targeta de les taules a tot l'examen.", icona: "targeta" },
});
})();
