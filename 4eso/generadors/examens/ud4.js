#!/usr/bin/env node
/*
  4eso/generadors/examens/ud4.js · examen de la Unitat 4 (Equacions de 2n grau)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. El model és ud1.js.

      node 4eso/generadors/examens/ud4.js                →  4eso/docx/examen-ud4-alumnat.docx
                                                            4eso/docx/examen-ud4-solucionari.docx
      LLAVOR=1234 node 4eso/generadors/examens/ud4.js    →  el mateix, amb una llavor (xifres diferents)

  Sense llavor, l'examen original, validat pel docent. Amb llavor (també des del web, 4eso/examen.html?u=4),
  les xifres les tria un generador i el programa en comprova els invariants; cap persona no les ha revisades.

  D'on surt cada cosa:
  · Els apartats a), b), c) i d), dels exercicis de u4/fitxa.html i del seu solucionari.
    On la fitxa no en tenia prou, n'hi ha un de nou, i al solucionari porta la marca «nou».
  · Com la fitxa, l'examen no demana mai aïllar la x ni la fórmula general: la balança,
    comprovar, x² = k amb l'arrel i decidir quina solució té sentit.
  · Sense les preguntes obertes de la fitxa (6e i 7d). La balança, sense dibuix: l'equació
    sola, amb la frase de la balança al context.
  · La regla trencada de la fitxa (5d, el congelador a −3) hi és, com a apartat d) de l'exercici 5.
  Fet el 30/9/2026. Els apartats «nou», revisats el mateix dia per encàrrec del docent.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud4.js: " + msg); };
const f = (x, d = 2) => String(Math.round(x * 10 ** d) / 10 ** d).replace(".", ",").replace("-", "−");
const nb = s => s.replace(/(\d) (?=m²|m\b|s\b|°C)/g, "$1 ").replace(/ = /g, " = ").replace(/([+−]) (?=\d)/g, "$1 ");
const txt = s => dada(nb(s), undefined, { esq: true });
const LL = ["b)", "c)", "d)"];
const QUAD = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169];
const NOQ = [2, 3, 5, 6, 7, 8, 10, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 24, 28, 30, 40, 50];
const P = (b, c) => x => x * x - b * x + c;

/* ------------------------------------------------------------ les dades -- */
function dadesFixes() {
  return {
    balanca: [["x + 2 = 6", 4], ["x + 3 = 8", 5], ["2x = 8", 4], ["x + 7 = 10", 3]],                // el d és nou
    notaBalanca: "A l'apartat c) hi ha dues bosses iguals i vuit daus: es reparteixen els daus entre les dues bosses. Si es bloqueja, que ho faci amb objectes damunt la taula. Si la balança no li diu res, la doble recta de la caixa d'eines té el cas «Equació x + 3 = 7».",
    prova: [{ eq: "x + 3 = 7", v: 4, esq: 7, dre: 7, a: 3 }, { eq: "x + 5 = 12", v: 6, esq: 11, dre: 12, a: 5 },
            { eq: "x + 5 = 12", v: 7, esq: 12, dre: 12, a: 5 }, { eq: "2x = 10", v: 4, esq: 8, dre: 10, a: 0 }],
    arrel: [36, 49, 100, 20],
    hort: [36, 49, 81, 30],
    sentit: [["x² = 36. La x és el costat d'un hort.", 36, "6", "−6"], ["x² = 25. La x és l'edat d'un gos.", 25, "5", "−5"],
             ["x² = 64. La x és l'altura d'un arbre.", 64, "8", "−8"], ["x² = 9. La x és la temperatura d'un congelador.", 9, "−3", "3"]],
    notaSentit: "*L'apartat d) és el més important de l'examen.* Als apartats a, b i c es descarta sempre el negatiu, i l'alumnat se'n fabrica la regla «el negatiu no val mai». Al d), un congelador és sota zero: la solució bona és −3 °C. Si ratlla el −3 sense pensar, és on cal aturar-se. Compta per als nivells alts (AN, AE), no per al mínim.",
    b: 5, c: 6, proves: [2, 3, 1, 4], arrels: [2, 3],
    vida: [["El terra quadrat d'una habitació fa 16 m². La x és el costat.", 16, "4 m"],
           ["Una pedra cau d'un pont. La x són els segons que triga.", 9, "3 s"],
           ["Un pàrquing a sota terra. La x és la planta on pares.", 4, "la planta −2"],
           ["Un submarí sota el mar. La x és on és, en metres, respecte del nivell del mar.", 100, "−10 m"]],   // el d és nou
    nous: true,
  };
}

function dadesAleatories(r) {
  const D = { nous: false };
  // 1. la balança: x + a = b, x + a = b, kx = n, x + a = b
  const suma = () => { const a = r.int(1, 9), x = r.int(2, 9); return [`x + ${a} = ${a + x}`, x]; };
  const k = r.tria([2, 3]), xk = r.int(2, 6);
  D.balanca = [suma(), suma(), [`${k}x = ${k * xk}`, xk], suma()];
  D.notaBalanca = `A l'apartat c) hi ha ${k === 2 ? "dues" : "tres"} bosses iguals i ${k * xk} daus: es reparteixen els daus entre les ${k === 2 ? "dues" : "tres"} bosses. Si es bloqueja, que ho faci amb objectes damunt la taula. Si la balança no li diu res, la doble recta de la caixa d'eines té el cas «Equació x + 3 = 7».`;
  // 2. comprovar: a sí, b no, c sí (la mateixa equació que b), d no (kx = n)
  const e1 = r.int(1, 9), s1 = r.int(2, 9), e2 = r.int(1, 9), s2 = r.int(2, 9), k3 = r.tria([2, 3]), s3 = r.int(2, 8);
  const mal = (s) => s + r.tria([-1, 1]);
  D.prova = [{ eq: `x + ${e1} = ${e1 + s1}`, v: s1, esq: e1 + s1, dre: e1 + s1, a: e1 },
             { eq: `x + ${e2} = ${e2 + s2}`, v: mal(s2), esq: mal(s2) + e2, dre: e2 + s2, a: e2 },
             { eq: `x + ${e2} = ${e2 + s2}`, v: s2, esq: e2 + s2, dre: e2 + s2, a: e2 },
             { eq: `${k3}x = ${k3 * s3}`, v: mal(s3), esq: k3 * mal(s3), dre: k3 * s3, a: 0 }];
  // 3. arrel quadrada: tres quadrats perfectes i un que no ho és (a l'apartat d)
  const q = r.mostra(QUAD, 3);
  D.arrel = [...q, r.tria(NOQ)];
  // 4. l'hort
  const h = r.mostra(QUAD, 3);
  D.hort = [...h, r.tria(NOQ)];
  // 5. sentit: tres amb la solució positiva i una que és sota zero
  const pos = r.mostra([["El costat d'un hort", "hort"], ["l'edat d'un gos", "gos"], ["l'altura d'un arbre", "arbre"], ["el costat d'una pista", "pista"], ["el temps d'una cursa, en segons", "cursa"],
                        ["el costat d'una taula quadrada", "taula"], ["l'edat d'una tortuga", "tortuga"]], 3);
  const neg = r.tria([["la temperatura d'un congelador", "°C"], ["la temperatura d'una cambra frigorífica", "°C"]]);
  const kk = r.mostra([4, 9, 16, 25, 36, 49, 64, 81], 4);
  D.sentit = [...pos.map(([t], i) => [`x² = ${kk[i]}. La x és ${t}.`.replace("La x és El", "La x és el"), kk[i], String(Math.sqrt(kk[i])), "−" + Math.sqrt(kk[i])]),
              [`x² = ${kk[3]}. La x és ${neg[0]}.`, kk[3], "−" + Math.sqrt(kk[3]), String(Math.sqrt(kk[3]))]];
  D.notaSentit = `*L'apartat d) és el més important de l'examen.* Als apartats a, b i c es descarta sempre el negatiu, i l'alumnat se'n fabrica la regla «el negatiu no val mai». Al d), ${neg[0]} és sota zero: la solució bona és −${Math.sqrt(kk[3])} ${neg[1]}. Si ratlla el −${Math.sqrt(kk[3])} sense pensar, és on cal aturar-se. Compta per als nivells alts (AN, AE), no per al mínim.`;
  // 6. x² − bx + c = 0 amb dues arrels enteres: dues solucions i dos que no ho són
  const p = r.int(1, 4), qq = p + r.int(1, 3);
  D.b = p + qq; D.c = p * qq; D.arrels = [p, qq];
  D.proves = [p, qq, ...r.mostra([1, 2, 3, 4, 5, 6, 7].filter(v => v !== p && v !== qq), 2)];
  cal(D.proves.slice(2).every(v => P(D.b, D.c)(v) !== 0), "una prova ha de no ser solució");
  // 7. a la vida: àrea, temps, planta (negatiu), profunditat (negatiu)
  const ra = r.int(2, 9), rb = r.int(2, 9), rc = r.int(2, 5), rd = r.tria([10, 20, 30]);
  D.vida = [[r.tria([`El terra quadrat d'una habitació fa ${ra * ra} m². La x és el costat.`, `Una pista quadrada fa ${ra * ra} m². La x és el costat.`]), ra * ra, `${ra} m`],
            [r.tria(["Una pedra cau d'un pont. La x són els segons que triga.", "Una pilota cau d'un edifici. La x són els segons que triga."]), rb * rb, `${rb} s`],
            ["Un pàrquing a sota terra. La x és la planta on pares.", rc * rc, `la planta −${rc}`],
            [r.tria(["Un submarí sota el mar. La x és on és, en metres, respecte del nivell del mar.", "Un bussejador a sota del mar. La x és on és, en metres, respecte del nivell del mar."]), rd * rd, `−${rd} m`]];
  return D;
}

/* ------------------------------------------------------------- l'alumnat -- */
const alumnatDe = D => {
  const B = D.balanca, PR = D.prova, A = D.arrel, H = D.hort, S = D.sentit, V = D.vida;
  const b = D.b, c = D.c, PV = D.proves, Pf = P(b, c);
  const lat = (p) => p.eq.startsWith("x +") ? `${p.v} + ${p.a} = ${p.esq}` : "";
  return [
  ...X.exercici(1, "Pensa en la balança i escriu quant val la x.", {}, [
    X.context("Una equació és una balança. El que treus d'una banda, ho treus de l'altra."),
    X.taulaResposta([10, 45, 45], ["", "Equació", "x val"], [
      ["a)", ms(nb(B[0][0])), ms(nb(`x = ${B[0][1]}`))],
      ...B.slice(1).map(([e], i) => [LL[i], dada(nb(e)), ""]),
    ]),
  ]),

  ...X.exercici(2, "Comprova si el número és la solució.", { calc: true }, [
    X.taulaResposta([8, 20, 14, 22, 16, 20], ["", "Equació", "Provo", "Banda esquerra", "Banda dreta", "Funciona?"], [
      ["a)", ms(nb(PR[0].eq)), ms(nb(`x = ${PR[0].v}`)), ms(nb(lat(PR[0]))), ms(String(PR[0].dre)), ms("sí")],
      ...PR.slice(1).map((p, i) => [LL[i], dada(nb(p.eq)), dada(nb(`x = ${p.v}`)), "", dada(String(p.dre)), ""]),
    ]),
  ]),

  ...X.exercici(3, "Resol amb l'arrel quadrada de la calculadora.", { calc: true }, [
    X.context("A l'apartat d), arrodoneix a 2 decimals."),
    X.taulaResposta([10, 30, 30, 30], ["", "Equació", "A la calculadora", "x val"], [
      ["a)", ms(nb(`x² = ${A[0]}`)), ms(`√${A[0]}`), ms(String(Math.sqrt(A[0])))],
      ...A.slice(1).map((k, i) => [LL[i], dada(nb(`x² = ${k}`)), "", ""]),
    ]),
  ]),

  ...X.exercici(4, "Un hort quadrat. Escriu l'equació i troba el costat.", { calc: true }, [
    X.context("A l'apartat d), arrodoneix a 2 decimals."),
    X.taulaResposta([10, 30, 30, 30], ["", "Àrea", "L'equació", "El costat"], [
      ["a)", ms(nb(`${H[0]} m²`)), ms(nb(`x² = ${H[0]}`)), ms(nb(`${Math.sqrt(H[0])} m`))],
      ...H.slice(1).map((k, i) => [LL[i], dada(nb(`${k} m²`)), "", ""]),
    ]),
  ]),

  ...X.exercici(5, "Escriu les dues solucions i la que té sentit.", {}, [
    X.taulaResposta([8, 52, 22, 18], ["", "Situació", "Solucions", "Té sentit"], [
      ["a)", ms(nb(S[0][0]), undefined, { esq: true }), ms(nb(`${S[0][2]} i −${S[0][2]}`)), ms(S[0][2])],
      ...S.slice(1).map(([s], i) => [LL[i], txt(s), "", ""]),
    ]),
  ]),

  ...X.exercici(6, "Comprova quins números són solució d'aquesta equació.", { calc: true }, [
    X.context(`x² − ${b}x + ${c} = 0. Omple una columna cada vegada. La calculadora fa la feina.`),
    X.taulaResposta([8, 14, 14, 14, 34, 16], ["", "Provo", "x²", `${b}x`, `x² − ${b}x + ${c}`, "És 0?"], [
      ["a)", ms(nb(`x = ${PV[0]}`)), ms(String(PV[0] ** 2)), ms(String(b * PV[0])), ms(nb(`${PV[0] ** 2} − ${b * PV[0]} + ${c} = ${Pf(PV[0])}`)), ms("sí")],
      ...PV.slice(1).map((v, i) => [LL[i], dada(nb(`x = ${v}`)), "", "", "", ""]),
    ]),
  ]),

  ...X.exercici(7, "Escriu l'equació, les dues solucions i la que té sentit.", {}, [
    X.taulaResposta([8, 40, 20, 16, 16], ["", "Situació", "Equació", "Solucions", "Té sentit"], [
      ["a)", ms(nb(V[0][0]), undefined, { esq: true }), ms(nb(`x² = ${V[0][1]}`)), ms(nb(`${Math.sqrt(V[0][1])} i −${Math.sqrt(V[0][1])}`)), ms(nb(V[0][2]))],
      ...V.slice(1).map(([s, k], i) => [LL[i], txt(s), dada(nb(`x² = ${k}`)), "", ""]),
    ]),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const LET = ["a) resolt", "b)", "c)", "d)"];
const solucionariDe = D => privat => {
  const ll = D.llavor, B = D.balanca, PR = D.prova, A = D.arrel, H = D.hort, S = D.sentit, V = D.vida;
  const b = D.b, c = D.c, PV = D.proves, Pf = P(b, c);
  return [
  ...sol.titol(4),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Fita d'assoliment esperada: *NA o AS*; el criteri on més pot lluir és l'1.1, interpretar les solucions. Calculadora disponible a tot l'examen.`,
    ll === null
      ? "*Com s'ha construït:* a cada exercici, l'apartat a) resolt com a model i tres apartats per fer, amb els ítems de la fitxa (_u4/fitxa.html_) i del seu solucionari. No es demana mai aïllar la incògnita ni la fórmula general, com a la fitxa. Sense les preguntes obertes de la fitxa (6e i 7d). Els apartats marcats «nou» no són a la fitxa; es van revisar el 30/9/2026 (el mateix tipus d'ítem que la fitxa, amb les xifres comprovades)."
      : `*Llavor:* ${ll}. L'examen s'ha generat amb aquesta llavor: amb la mateixa llavor surt exactament el mateix examen, i amb una altra, el mateix tipus d'exercicis amb xifres diferents. Les xifres no són les de la fitxa: les ha triat el programa (arrels enteres, un apartat sota zero a 5d i 7c-7d) i cap persona no les ha revisades. Llegeix aquest solucionari abans d'imprimir.`,
    "*Dues valoracions separades:* puntua per separat si la *decisió* és correcta i si el *càlcul* és correcte. Un error aritmètic no hauria de fer baixar la valoració de la decisió.",
  ]),

  sol.h3("1. La balança"),
  sol.p(B.map(([e, v], i) => `${"abcd"[i]}) ${e} → *x = ${v}*${D.nous && i === 3 ? " (nou)" : ""}`).join("  ·  "),
        { spacing: { before: X.tw(5), after: X.tw(8) } }),
  sol.p(D.notaBalanca),

  sol.h3("2. Comprovar — criteri 1.1"),
  ...sol.taula([16, 20, 14, 20, 14, 16], [["", "Equació", "Provo", "Esquerra", "Dreta", "Funciona?"]].concat(
    PR.map((p, i) => [LET[i], p.eq, `x = ${p.v}`, `${p.esq}`, `${p.dre}`, `*${p.esq === p.dre ? "sí" : "no"}*`]))),
  sol.p("Comprovar és substituir i comparar, sense manipulació algebraica. És l'exercici on més pot lluir."),

  sol.h3("3. Amb l'arrel quadrada"),
  ...sol.taula([19, 27, 27, 27], [["", "Equació", "A la calculadora", "x val"]].concat(
    A.map((k, i) => [LET[i], `x² = ${k}`, `√${k}`, Number.isInteger(Math.sqrt(k)) ? `*${Math.sqrt(k)}*`
                                                            : `${f(Math.sqrt(k), 7)}… → *${f(Math.sqrt(k))}*`]))),
  sol.p("L'apartat d) enllaça amb la Unitat 1: un nombre que no s'acaba i quants decimals s'hi escriuen."),

  sol.h3("4. L'hort quadrat"),
  ...sol.taula([19, 27, 27, 27], [["", "Àrea", "L'equació", "El costat"]].concat(
    H.map((k, i) => [LET[i], `${k} m²`, `x² = ${k}`, Number.isInteger(Math.sqrt(k)) ? `*${Math.sqrt(k)} m*`
                                                         : `${f(Math.sqrt(k), 3)}… → *${f(Math.sqrt(k))} m*`]))),

  sol.h3("5. Quina solució té sentit — criteri 1.1"),
  ...sol.taula([16, 44, 20, 20], [["", "Situació", "Solucions", "Té sentit"]].concat(
    S.map(([s, , bo], i) => [LET[i], s, `${bo.replace("−", "")} i −${bo.replace("−", "")}`, `*${bo}*`]))),
  sol.p(D.notaSentit),

  sol.h3("6. Comprovar una equació de 2n grau"),
  ...sol.taula([16, 14, 14, 14, 26, 16], [["", "Provo", "x²", `${b}x`, `x² − ${b}x + ${c}`, "És 0?"]].concat(
    PV.map((v, i) => [LET[i], `x = ${v}`, `${v * v}`, `${b * v}`, `${v * v} − ${b * v} + ${c} = ${f(Pf(v))}`,
                       `*${Pf(v) === 0 ? "sí" : "no"}*`]))),
  sol.p(`Les solucions són el ${D.arrels[0]} i el ${D.arrels[1]}. Entra en una equació de 2n grau completa per la comprovació, no per la resolució: cada casella és una sola tecla de calculadora.`),

  sol.h3("7. A la vida de cada dia — criteri 1.1"),
  ...sol.taula([13, 43, 14, 14, 16], [["", "Situació", "Equació", "Solucions", "Té sentit"]].concat(
    V.map(([s, k, r], i) => [(D.nous && i === 3 ? "d) nou" : LET[i]), s, `x² = ${k}`, `${Math.sqrt(k)} i −${Math.sqrt(k)}`, `*${r}*`]))),
  sol.p("Als apartats a i b es descarta el negatiu; als c i d, el positiu. Qui hagi entès que «el negatiu no val mai» fallarà el c i el d. És la mateixa idea "+(D.llavor === null ? "del congelador (5d)" : "de l'apartat 5d")+" en situacions noves."),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 2 i 6 → comprovar. És on pot lluir, i és aritmètica de calculadora.",
    "Exercicis 5 i 7 → criteri *1.1*, decidir quina solució té sentit. És el fil de la SA.",
    "El mínim (AS) és fer bé l'exercici 2 i els apartats b) i c) del 3 i del 5. Els apartats 5d, 7c i 7d compten per als nivells alts.",
  ]),
  sol.p("Aquesta és la unitat difícil del curs. Un NA aquí no és un fracàs sobrevingut: el PI ja ho preveu."),
  ];
};

X.unitat({ unitat: 4, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }) });
})();
