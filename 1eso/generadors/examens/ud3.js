#!/usr/bin/env node
/*
  1eso/generadors/examens/ud3.js · examen de la Unitat 3 (les fraccions del grup)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. Dins d'una cel·la, «{3/4}» s'escriu com a
  fracció, amb el numerador damunt del denominador, com a les fitxes.

      LLAVOR=1234 node 1eso/generadors/examens/ud3.js   →  el mateix, amb una llavor
      node 1eso/generadors/examens/ud3.js   →  1eso/docx/examen-ud3-alumnat.docx
                                                1eso/docx/examen-ud3-solucionari.docx

  D'on surt cada cosa:
  · El que avalua, de l'examen de fraccions del grup (13/3/2026): el nom, el tipus,
    comparar, les equivalents i les sumes. El valor numèric, la multiplicació en
    creu, les irreductibles de nombres grans i les sumes amb denominadors
    diferents queden fora, com a docs/MAPA-ADAPTACIO.md. La segona adaptació de
    l'examen que ja existeix és la referència de mida.
  · Els apartats a), b), c) i d), de les cinc fitxes de la unitat (fitxes/ud3*.html)
    i dels seus solucionaris. Cap apartat és nou.
  · Sempre amb el mateix denominador (decisió del docent del 26/9/2026), i les
    dues targetes al davant: la de les taules i la dels noms de les fraccions.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud3.js: " + msg); };
const LL = ["b)", "c)", "d)"];
const fr = ([n, d]) => `{${n}/${d}}`;                  // com s'escriu dins d'una cel·la
const pl = ([n, d]) => `${n}/${d}`;                    // com s'escriu en una frase

/* El nom d'una fracció, com a la targeta dels noms: un mig, un terç, tres quarts, cinc sisens… */
const UNS = { 1: "un", 2: "dos", 3: "tres", 4: "quatre", 5: "cinc", 6: "sis", 7: "set", 8: "vuit", 9: "nou" };
const DEN = { 2: ["mig", "mitjos"], 3: ["terç", "terços"], 4: ["quart", "quarts"], 5: ["cinquè", "cinquens"], 6: ["sisè", "sisens"],
              7: ["setè", "setens"], 8: ["vuitè", "vuitens"], 9: ["novè", "novens"], 10: ["desè", "desens"] };
const nomFr = ([n, d]) => `${UNS[n]} ${DEN[d][n === 1 ? 0 : 1]}`;

/* ------------------------------------------------------------ les dades -- */
function dadesFixes() {
  return {
    nom: [[3, 4], [2, 5], [5, 8], [1, 2]],
    escriu: [[4, 9], [1, 3], [7, 10], [5, 6]],
    tipus: [[3, 4, "pròpia"], [7, 7, "unitat"], [9, 5, "impròpia"], [0, 6, "nul·la"]],
    major: [[[3, 5], [2, 5], 0], [[1, 8], [5, 8], 1], [[1, 3], [1, 5], 0], [[2, 7], [2, 5], 1]],
    ampl: [[2, 3, 4], [1, 2, 3], [3, 5, 2], [1, 4, 3]],
    equiv: [[[1, 2], [2, 4], 2], [[2, 3], [4, 6], 2], [[1, 2], [2, 3], 0], [[1, 3], [2, 6], 2]],     // el tercer és el factor; 0 = no equivalents
    suma: [[3, 2, 8, "+"], [1, 2, 4, "+"], [7, 3, 8, "−"], [3, 5, 7, "+"]],
    ben: [["{1/4} + {2/4} = {3/8}", false, ""], ["{2/5} + {1/5} = {3/5}", true, ""], ["{1/2} + {1/4} = {2/6}", false, "3/4"], ["{3/10} + {4/10} = {7/10}", true, ""]],
    area: [[3, 4], [5, 6], [4, 7], [8, 9]],
    unitats: [["La llargada de la classe", "m"], ["De casa teva a Barcelona", "km"], ["El terra de l'aula", "m²"], ["Una ciutat", "km²"]],
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = {};
  // 1. el nom: quatre fraccions pròpies diferents (el mig només és 1/2)
  const propia = (dMin, dMax) => { const d = r.int(dMin, dMax); return [d === 2 ? 1 : r.int(1, d - 1), d]; };
  const dif = (gen, n) => { const out = [], v = new Set(); for (let t = 0; t < 500 && out.length < n; t++) { const x = gen(), k = String(x); if (!v.has(k)) { v.add(k); out.push(x); } } cal(out.length === n, "no surten prou casos diferents"); return out; };
  const d0 = r.int(4, 8), f0 = [r.int(2, d0 - 1), d0];
  D.nom = [f0, ...dif(() => propia(2, 8), 5).filter(x => String(x) !== String(f0)).slice(0, 3)];
  // 2. al revés
  D.escriu = dif(() => propia(3, 10), 4);
  // 3. el tipus: una pròpia i, mesclats, una unitat, una impròpia i una nul·la
  const tp = propia(3, 9);
  const du = r.int(2, 9), di = r.int(3, 9), dn = r.int(2, 9);
  const altres = r.mescla([[du, du, "unitat"], [di + r.int(1, di - 1), di, "impròpia"], [0, dn, "nul·la"]]);
  D.tipus = [[tp[0], tp[1], "pròpia"], ...altres];
  // 4. la més gran: mateix denominador (la primera gran), mateix denominador (la segona gran), mateix numerador, mateix numerador
  const dA = r.int(4, 9), nA = r.mostra(Array.from({ length: dA - 1 }, (_, i) => i + 1), 2);
  const dB = r.int(4, 9), nB = r.mostra(Array.from({ length: dB - 1 }, (_, i) => i + 1), 2);
  const [d1, d2] = r.mostra([3, 4, 5, 6, 7, 8, 9], 2).sort((a, b) => a - b);
  const nn = r.int(2, d1 - 1);
  D.major = [[[Math.max(...nA), dA], [Math.min(...nA), dA], 0], [[Math.min(...nB), dB], [Math.max(...nB), dB], 1],
             [[1, d1], [1, d2], 0], [[nn, d2], [nn, d1], 1]];
  // 5. amplificar
  D.ampl = dif(() => { const d = r.int(2, 6); return [r.int(1, d - 1), d, r.int(2, 4)]; }, 4);
  // 6. equivalents: sí, sí, no (s'hi ha sumat 1 dalt i baix), sí
  const eq = () => { const d = r.int(2, 6), n = r.int(1, d - 1), k = r.int(2, 4); return [[n, d], [n * k, d * k], k]; };
  const noEq = (() => { const d = r.int(2, 5), n = r.int(1, d - 1); return [[n, d], [n + 1, d + 1], 0]; })();
  const [e1, e2, e3] = dif(eq, 3);
  D.equiv = [e1, e2, noEq, e3];
  // 7. sumes i restes amb el mateix denominador
  const s = (imp) => { const d = r.int(4, 9); let a, b; if (imp) { a = r.int(2, d - 1); b = r.int(d - a + 1, d - 1); } else { a = r.int(1, d - 2); b = r.int(1, d - 1 - a); } return [a, b, d, "+"]; };
  const dr = r.int(4, 9), ra = r.int(2, dr - 1), rb = r.int(1, ra - 1);
  D.suma = [s(false), s(false), [ra, rb, dr, "−"], s(true)];
  // 8. està ben feta?: mal (suma els de baix), bé, mal (denominadors diferents), bé
  const da = r.int(3, 8), na = r.int(1, da - 2), nb = r.int(1, da - 1 - na);
  const db = r.int(3, 9), nc = r.int(1, db - 2), nd = r.int(1, db - 1 - nc);
  const dm = r.tria([3, 4, 5, 6, 8]);
  const dd = r.int(5, 10), ne = r.int(1, dd - 2), nf = r.int(1, dd - 1 - ne);
  D.ben = [[`{${na}/${da}} + {${nb}/${da}} = {${na + nb}/${2 * da}}`, false, ""],
           [`{${nc}/${db}} + {${nd}/${db}} = {${nc + nd}/${db}}`, true, ""],
           [`{1/2} + {1/${dm}} = {2/${dm + 2}}`, false, `${dm + 2}/${2 * dm}`],
           [`{${ne}/${dd}} + {${nf}/${dd}} = {${ne + nf}/${dd}}`, true, ""]];
  // 9. l'àrea: files per quadrets de cada fila (a la targeta)
  D.area = dif(() => [r.int(2, 9), r.int(3, 9)], 4);
  // 10. la unitat: m, i després km, m² i km² mesclats
  const m = r.tria(["La llargada de la classe", "L'alçada de la porta", "La llargada del passadís"]);
  const km = r.tria(["De casa teva a Barcelona", "De casa teva a Girona", "D'aquí a la platja"]);
  const m2 = r.tria(["El terra de l'aula", "El terra de la teva habitació", "El pati de l'escola"]);
  const km2 = r.tria(["Una ciutat", "Un parc natural", "Una comarca"]);
  D.unitats = [[m, "m"], ...r.mescla([[km, "km"], [m2, "m²"], [km2, "km²"]])];
  return D;
}

/* ------------------------------------------------------------ l'alumnat -- */
const alumnatDe = D => {
  const N = D.nom, E = D.escriu, T = D.tipus, MJ = D.major, AM = D.ampl, EQ = D.equiv, SU = D.suma, BE = D.ben, AR = D.area, UN = D.unitats;
  const opf = ([a, b, d, op]) => `{${a}/${d}} ${op} {${b}/${d}}`;
  const res = ([a, b, d, op]) => fr([op === "+" ? a + b : a - b, d]);
  return [
  ...X.exercici(1, "Escriu com es llegeix cada fracció. Mira la targeta de les fraccions.", {}, [
    X.taulaResposta([10, 25, 65], ["", "Fracció", "Es llegeix"], [
      ["a)", dada(fr(N[0])), ms(nomFr(N[0]))],
      ...N.slice(1).map((f, i) => [LL[i], dada(fr(f)), ""]),
    ]),
  ]),

  /* Amb les fraccions, les files són més altes: l'1 va sol amb la capçalera, i després, de dos en dos. */
  ...X.exercici(2, "Ara al revés: escriu la fracció.", {}, [
    X.taulaResposta([10, 60, 30], ["", "Es llegeix", "Fracció"], [
      ["a)", dada(nomFr(E[0])), ms(fr(E[0]))],
      ...E.slice(1).map((f, i) => [LL[i], dada(nomFr(f)), ""]),
    ]),
  ]),

  ...X.exercici(3, "Escriu el tipus de cada fracció: nul·la, pròpia, unitat o impròpia.", { mateixaPagina: true }, [
    X.context("Mira el de dalt i el de baix."),
    X.taulaResposta([10, 30, 60], ["", "Fracció", "El tipus"], [
      ["a)", dada(fr([T[0][0], T[0][1]])), ms(T[0][2])],
      ...T.slice(1).map((t, i) => [LL[i], dada(fr([t[0], t[1]])), ""]),
    ]),
  ]),

  ...X.exercici(4, "Escriu la fracció més gran de cada parella.", {}, [
    X.context("Si ho necessites, fes el dibuix al marge, amb dos rectangles iguals."),
    X.taulaResposta([10, 50, 40], ["", "Les dues fraccions", "La més gran"], [
      ["a)", dada(`${fr(MJ[0][0])} i ${fr(MJ[0][1])}`), ms(fr(MJ[0][MJ[0][2]]))],
      ...MJ.slice(1).map(([a, b], i) => [LL[i], dada(`${fr(a)} i ${fr(b)}`), ""]),
    ]),
  ]),

  ...X.exercici(5, "Amplifica: multiplica el de dalt i el de baix pel mateix nombre.", { mateixaPagina: true }, [
    X.taulaResposta([10, 25, 25, 40], ["", "Fracció", "Multiplica", "La nova"], [
      ["a)", dada(fr(AM[0])), dada(`per ${AM[0][2]}`), ms(fr([AM[0][0] * AM[0][2], AM[0][1] * AM[0][2]]))],
      ...AM.slice(1).map(([n, d, k], i) => [LL[i], dada(fr([n, d])), dada(`per ${k}`), ""]),
    ]),
  ]),

  ...X.exercici(6, "Són equivalents? Escriu Sí o No.", {}, [
    X.context("Prova de multiplicar la primera, dalt i baix, pel mateix nombre. Si surt l'altra, són equivalents."),
    X.taulaResposta([10, 55, 35], ["", "Les dues fraccions", "Són equivalents?"], [
      ["a)", dada(`${fr(EQ[0][0])} i ${fr(EQ[0][1])}`), ms(EQ[0][2] ? "Sí" : "No")],
      ...EQ.slice(1).map(([a, b], i) => [LL[i], dada(`${fr(a)} i ${fr(b)}`), ""]),
    ]),
  ]),

  ...X.exercici(7, "Suma o resta. El de baix no canvia.", { mateixaPagina: true }, [
    X.taulaResposta([10, 55, 35], ["", "Operació", "Resultat"], [
      ["a)", dada(opf(SU[0])), ms(res(SU[0]))],
      ...SU.slice(1).map((s, i) => [LL[i], dada(opf(s)), ""]),
    ]),
  ]),

  ...X.exercici(8, "Està ben feta la suma? Escriu Bé o Malament.", {}, [
    X.context("Si sumes, no pots tenir menys del que tenies."),
    X.taulaResposta([10, 60, 30], ["", "La suma", "Bé o malament?"], [
      ["a)", dada(BE[0][0]), ms(BE[0][1] ? "Bé" : "Malament")],
      ...BE.slice(1).map((b, i) => [LL[i], dada(b[0]), ""]),
    ]),
  ]),

  ...X.exercici(9, "Calcula l'àrea de cada rectangle. Mira la targeta de les taules.", {}, [
    X.context("Multiplica les files pels quadrets de cada fila."),
    X.taulaResposta([10, 45, 45], ["", "Rectangle", "Àrea"], [
      ["a)", dada(`${AR[0][0]} files de ${AR[0][1]} quadrets`), ms(`${AR[0][0]} · ${AR[0][1]} = ${AR[0][0] * AR[0][1]} quadrets`)],
      ...AR.slice(1).map(([f, q], i) => [LL[i], dada(`${f} files de ${q} quadrets`), ""]),
    ]),
  ]),

  ...X.exercici(10, "Quina unitat faries servir? Escriu m, km, m² o km².", { mateixaPagina: true }, [
    X.taulaResposta([10, 60, 30], ["", "Què mesures", "La unitat"], [
      ["a)", dada(UN[0][0]), ms(UN[0][1])],
      ...UN.slice(1).map(([t], i) => [LL[i], dada(t), ""]),
    ]),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const TRAS = { spacing: { before: X.tw(5), after: X.tw(8) } };

const solucionariDe = D => privat => {
  const N = D.nom, E = D.escriu, T = D.tipus, MJ = D.major, AM = D.ampl, EQ = D.equiv, SU = D.suma, BE = D.ben, AR = D.area, UN = D.unitats;
  const [d1, d2] = [MJ[2][0][1], MJ[2][1][1]];
  const rSuma = ([a, b, d, op]) => `${op === "+" ? a + b : a - b}/${d}`;
  const major = m => pl(m[m[2]]);
  const ben = BE[2][2];
  return [
  ...sol.titol(3),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Sense calculadora: la *targeta de les taules* i la *targeta dels noms de les fraccions* són al davant tota l'estona.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* avalua el mateix que l'examen de fraccions del grup (el nom, el tipus, comparar, les equivalents i les sumes), i l'àrea i les unitats de la programació, sense el valor numèric, la multiplicació en creu, les irreductibles de nombres grans ni les sumes amb denominadors diferents. A cada exercici, l'apartat a) resolt com a model i tres per fer, amb els ítems de les cinc fitxes de la unitat. Cap apartat és nou.",
    "*Si cal, en dues sessions:* els exercicis 1 a 4 (el nom, el tipus i comparar) i els 5 a 10 (les equivalents, les sumes i l'àrea).",
    "*Es pot dibuixar:* un rectangle al marge, per comparar o per sumar, és una estratègia bona, no un error.",
  ]),

  sol.h3("1 i 2. El nom"),
  sol.p(`1b) *${nomFr(N[1])}*; 1c) *${nomFr(N[2])}*; 1d) *${nomFr(N[3])}*. 2b) *${pl(E[1])}*; 2c) *${pl(E[2])}*; 2d) *${pl(E[3])}*. Sempre amb la targeta.`, TRAS),

  sol.h3("3. El tipus"),
  sol.p(`b) ${pl(T[1])}, *${T[1][2]}*; c) ${pl(T[2])}, *${T[2][2]}*; d) ${pl(T[3])}, *${T[3][2]}*.`, TRAS),

  sol.h3("4. La més gran"),
  sol.p(`b) *${major(MJ[1])}*; c) *${major(MJ[2])}*; d) *${major(MJ[3])}*. *Error típic:* triar 1/${d2} a l'apartat c, perquè ${d2} és més gran que ${d1}. És la regla trencada de la fitxa 2: amb més trossos, cada tros és més petit.`, TRAS),

  sol.h3("5. Amplificar"),
  sol.p(AM.slice(1).map(([n, d, k], i) => `${LL[i]} ${n} · ${k} = ${n * k} i ${d} · ${k} = ${d * k}: *${n * k}/${d * k}*.`).join(" "), TRAS),

  sol.h3("6. Equivalents"),
  sol.p(`b) *${EQ[1][2] ? "Sí" : "No"}* (${pl(EQ[1][0])} per ${EQ[1][2]} és ${pl(EQ[1][1])}); c) *No*; d) *${EQ[3][2] ? "Sí" : "No"}* (${pl(EQ[3][0])} per ${EQ[3][2]} és ${pl(EQ[3][1])}). *Error típic:* dir que sí a la c, perquè s'hi ha sumat 1 dalt i baix. És la regla trencada de la fitxa 3.`, TRAS),

  sol.h3("7. Suma i resta"),
  sol.p(`b) *${rSuma(SU[1])}*; c) *${rSuma(SU[2])}*; d) *${rSuma(SU[3])}*, que és més d'un rectangle. *Error típic:* sumar també els de baix (${SU[1][0] + SU[1][1]}/${2 * SU[1][2]} a l'apartat b).`, TRAS),

  sol.h3("8. Està ben feta?"),
  sol.p(`b) *Bé*; c) *Malament*: és ${ben}, i ${pl(parseFr(BE[2][0].split(" = ")[1]))} és menys de la meitat; d) *Bé*. És el full de la pàgina 5 de la fitxa 4: si a la meitat hi sumes un tros, en tens més de la meitat. *Compta per als nivells alts, no per al mínim.*`, TRAS),

  sol.h3("9. L'àrea del rectangle"),
  sol.p(`b) ${AR[1][0]} · ${AR[1][1]} = *${AR[1][0] * AR[1][1]}*; c) ${AR[2][0]} · ${AR[2][1]} = *${AR[2][0] * AR[2][1]}*; d) ${AR[3][0]} · ${AR[3][1]} = *${AR[3][0] * AR[3][1]}*. És la fitxa «Mesurar l'àrea», i el rectangle de la unitat 1.`, TRAS),

  sol.h3("10. La unitat"),
  sol.p(`b) *${UN[1][1]}*; c) *${UN[2][1]}*; d) *${UN[3][1]}*. Són les de la fitxa «Mesurar l'àrea».`, TRAS),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1 i 2 → el nom d'una fracció, en tots dos sentits, amb la targeta.",
    "Exercici 3 → el tipus: nul·la, pròpia, unitat o impròpia.",
    "Exercici 4 → compara dues fraccions, amb el mateix de baix i amb el mateix de dalt.",
    "Exercicis 5 i 6 → amplifica, i diu si dues fraccions són equivalents.",
    "Exercici 7 → suma i resta amb el mateix denominador.",
    "Exercici 8 → *nivells alts*: reconeix una suma mal feta.",
    "Exercicis 9 i 10 → l'àrea d'un rectangle, i la unitat de mesura.",
  ]),
  sol.p("Els criteris de la SA del grup (1.2, 5.2, 6.1 i 9.1) són de referència: l'avaluació es fa amb els criteris del PI. Una explicació oral registrada en el moment, o el codi d'una tasca tancada de la caixa d'eines, valen igual que l'examen escrit."),
  ];
};
/* «{2/6}» → [2, 6] */
function parseFr(s) { const m = s.match(/(\d+)\/(\d+)/); return [+m[1], +m[2]]; }

X.unitat({
  unitat: 3, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }),
  materia: "Matemàtiques",
  creador: "Matemàtiques",
  avis: { text: "Pots fer servir les dues targetes a tot l'examen: la de les taules i la de les fraccions.", icona: "targeta" },
});
})();
