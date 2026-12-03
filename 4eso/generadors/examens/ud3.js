#!/usr/bin/env node
/*
  4eso/generadors/examens/ud3.js · examen de la Unitat 3 (Proporcionalitat i escales)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. El model és ud1.js.

  Dues maneres d'usar-lo, amb el mateix contingut:

  · Al navegador (4eso/examen.html?u=3): el docent escriu una LLAVOR i la pàgina fa i baixa els
    dos DOCX. Una llavor és un nombre o una paraula: la mateixa llavor dona sempre el mateix
    examen, i una altra llavor, un examen diferent (les xifres, no l'estructura).
  · Al Codespace (Node), com sempre:

      node 4eso/generadors/examens/ud3.js                →  4eso/docx/examen-ud3-alumnat.docx
                                                            4eso/docx/examen-ud3-solucionari.docx
      LLAVOR=1234 node 4eso/generadors/examens/ud3.js    →  el mateix, amb la llavor 1234

  Sense llavor, surt l'examen original, el validat pel docent el 30/9/2026:
  · Els apartats a), b), c) i d), dels exercicis de u3/fitxa.html i del seu solucionari.
    On la fitxa no en tenia prou, n'hi ha un de nou, i al solucionari porta la marca «nou».
  · Sense la pregunta oberta de la fitxa (5e, encerclar al plànol) ni els dibuixos: el plànol
    i la doble recta del mapa són a la fitxa, i l'examen en fa servir només les mides.
  · La regla trencada de la fitxa (6c, l'ampolla petita que guanya la garrafa) hi és, com a
    apartat c) de l'exercici 6.
  Amb llavor, les xifres surten d'un generador i el programa en comprova els invariants (les
  divisions són exactes, a 6c guanya el format petit i als altres, el gran, a 3 hi ha una escala
  més gran que 1 : 100…), però cap persona no les ha revisades: cal llegir el solucionari.

  Estructura: les DADES (dadesFixes / dadesAleatories) → els EXERCICIS (una llista d'objectes
  que serveix per fer el DOCX i la previsió de la pàgina) → el SOLUCIONARI.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud3.js: " + msg); };
const f = (x, d = 2) => String(Math.round(x * 10 ** d) / 10 ** d).replace(".", ",");
const e2 = x => x.toFixed(2).replace(".", ",") + " €";
const nb = s => s.replace(/(\d) (?=cm|m\b|€|%|g\b|L\b|kg\b)/g, "$1 ").replace(/(\d) × (?=\d)/g, "$1 × ");
const txt = s => dada(nb(s), undefined, { esq: true });
const miler = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");        // 5 000 (sense dependre del navegador)
const esc = e => "1 : " + miler(e);
const LET = ["a) resolt", "b)", "c)", "d)"];
const L4 = ["b)", "c)", "d)"];

/* ------------------------------------------------------------ la llavor -- */
/* Un generador de nombres que només depèn de la llavor (xmur3 + mulberry32): la mateixa llavor,
   al navegador o a Node, dona la mateixa seqüència. */
function rng(llavor) {
  const s = String(llavor);
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = 0;
  const seg = () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  a = seg();
  const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = {
    int: (a_, b_) => a_ + Math.floor(next() * (b_ - a_ + 1)),
    tria: llista => llista[Math.floor(next() * llista.length)],
    mescla: llista => { const v = llista.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; },
  };
  r.mostra = (llista, n) => r.mescla(llista).slice(0, n);
  return r;
}

/* --------------------------------------------------------- les ofertes -- */
const de = q => (/^1(\D|$)/.test(f(q)) || f(q) === "11" ? "d'" : "de ") + f(q);       // «d'1 L», «de 6 L»
const preu = c => e2(c / 100);                                                    // cèntims → «0,90 €»
function oferta(prod, nomP, nomG, u, pP, qP, pG, qG) {            // preus en cèntims
  return { prod, u, pP: pP / 100, qP, pG: pG / 100, qG,
    frase: `${nomP} ${de(qP)} ${u} per ${preu(pP)}. ${nomG} ${de(qG)} ${u} per ${preu(pG)}.` };
}
const guanyaGran = o => Math.round(o.pG / o.qG * 100) < Math.round(o.pP / o.qP * 100);

/* ------------------------------------------------------------ les dades -- */
/* L'examen original, tal com el va validar el docent. */
function dadesFixes() {
  return {
    llavor: null,
    unCm: [100, 50, 200, 500],
    veritat: [[100, 6], [100, 9.5], [50, 8], [200, 7]],           // [escala, cm al plànol]
    planol: [[200, 8], [100, 5], [50, 3], [500, 45]],             // [escala, m de veritat]
    di: [["Més quilos de pomes, més diners.", "Directa"], ["Més pintors, menys dies per pintar.", "Inversa"],
         ["Més hores de feina, més sou.", "Directa"], ["Més amics per repartir un pastís, menys tros per a cadascú.", "Inversa"]],
    pis: [["Menjador", 5, 4], ["Habitació", 4, 3], ["Bany", 2, 2], ["Cuina", 3, 2.5]],
    ofertes: [oferta("Llet", "Ampolla", "Pack", "L", 90, 1, 510, 6), oferta("Arròs", "Paquet", "Sac", "kg", 180, 1, 850, 5),
              oferta("Aigua", "Ampolla", "Garrafa", "L", 60, 1.5, 360, 8), oferta("Oli", "Ampolla", "Garrafa", "L", 450, 1, 1290, 3)],  // el d és nou
    mapaEscala: 50,
    mapa: [["De casa a l'institut", 6], ["De casa al poliesportiu", 9], ["De casa a la parada del bus", 3.5],
           ["De casa al mercat", 4.5]],                                                          // el d és nou
    recepta: { plat: "de creps", n: 4, total: 200, ing: "farina", ingDe: "de farina", quant: "Quanta", p2: 10, t3: 350 },
    nous: true,                                                                                    // hi ha apartats «nou»
  };
}

/* Les poolls de les quals surten les xifres amb llavor. */
const POOL = {
  unCm: [25, 50, 100, 200, 250, 500, 1000, 2000],
  facils: [100, 200, 500],                       // l'apartat resolt
  escales: [50, 100, 200, 500, 1000],
  cm: [3, 4, 4.5, 5, 6, 7, 7.5, 8, 9, 9.5, 12],
  directa: ["Més quilos de pomes, més diners.", "Més hores de feina, més sou.", "Més litres de benzina, més diners per pagar.",
            "Més metres de tela, més diners per pagar.", "Més entrades, més diners per pagar.", "Més quilòmetres recorreguts, més benzina gastada.",
            "Més pàgines per imprimir, més tinta gastada.", "Més persones a la festa, més refrescos necessaris."],
  inversa: ["Més pintors, menys dies per pintar.", "Més amics per repartir un pastís, menys tros per a cadascú.",
            "Més velocitat, menys temps per fer el camí.", "Més grifos oberts, menys temps per omplir la piscina.",
            "Més persones per pagar un regal, menys diners per a cadascú.", "Més autobusos per al viatge, menys alumnes a cada autobús.",
            "Més obrers a l'obra, menys dies per acabar-la.", "Més cuiners a la cuina, menys temps per fer el menjar."],
  pis: [["Menjador", 5, 4], ["Habitació", 4, 3], ["Bany", 2, 2], ["Cuina", 3, 2.5], ["Sala d'estar", 6, 4.5], ["Rebedor", 4, 1.5],
        ["Terrassa", 5, 2.5], ["Dormitori", 3.5, 3], ["Safareig", 2, 1.5], ["Despatx", 3, 3]],
  // [producte, envàs petit, envàs gran, unitat, quantitats petites, quantitats grans, preu d'1 unitat (cèntims): mínim, màxim]
  productes: [["Llet", "Ampolla", "Pack", "L", [1], [4, 6], 80, 120], ["Arròs", "Paquet", "Sac", "kg", [1], [3, 5], 140, 240],
              ["Aigua", "Ampolla", "Garrafa", "L", [1, 1.5], [5, 8], 30, 60], ["Oli", "Ampolla", "Garrafa", "L", [1], [3, 5], 350, 600],
              ["Sucre", "Paquet", "Sac", "kg", [1], [3, 5], 90, 140], ["Suc de taronja", "Ampolla", "Pack", "L", [1], [4, 6], 100, 180],
              ["Pasta", "Paquet", "Sac", "kg", [1], [3, 5], 100, 200], ["Farina", "Paquet", "Sac", "kg", [1], [3, 5], 70, 130]],
  rutes: [["De casa a l'institut"], ["De casa al poliesportiu"], ["De casa a la parada del bus"], ["De casa al mercat"],
          ["De l'institut a la biblioteca"], ["De la biblioteca al parc"], ["De casa a la farmàcia"], ["Del mercat a l'estació"]],
  receptes: [["de creps", "farina", "de farina", "Quanta"], ["d'arròs amb verdures", "arròs", "d'arròs", "Quant"],
             ["de brownie", "xocolata", "de xocolata", "Quanta"], ["de coca", "sucre", "de sucre", "Quant"],
             ["de macarrons", "pasta", "de pasta", "Quanta"], ["de pa de pessic", "mantega", "de mantega", "Quanta"]],
};

/* Les xifres d'una llavor. Cada bloc té els seus invariants, comprovats a cal(). */
function dadesAleatories(llavor) {
  const r = rng(llavor);
  const D = { llavor, nous: false };

  // 1. quant val 1 cm: quatre escales diferents, l'apartat resolt és fàcil
  const a1 = r.tria(POOL.facils);
  D.unCm = [a1, ...r.mostra(POOL.unCm.filter(e => e !== a1), 3)];

  // 2. del plànol a la veritat
  const pares = r.mostra(POOL.escales, 4);
  D.veritat = pares.map(e => [e, r.tria(POOL.cm)]);

  // 3. de la veritat al plànol: m = cm × escala ÷ 100 ha de ser enter; hi ha d'haver una escala més gran que 1 : 100
  const esc3 = r.mescla([...r.mostra([50, 50, 25, 20].filter((v, i, a_) => a_.indexOf(v) === i), 1), ...r.mostra([100, 200, 500, 1000], 2)]);
  const primer = r.tria([100, 200, 500]);
  D.planol = [primer, ...esc3].map(e => {
    for (let k = 0; k < 200; k++) { const cm = r.tria(POOL.cm); const m = cm * e / 100; if (Number.isInteger(m)) return [e, m]; }
    throw new Error("ud3.js: no trobo una distància entera per a l'escala " + e);
  });
  cal(D.planol.slice(1).some(([e]) => e < 100), "a l'exercici 3 hi ha d'haver una escala més gran que 1 : 100");

  // 4. directa o inversa: dues de cada, barrejades; l'apartat resolt, de qualsevol
  D.di = r.mescla([...r.mostra(POOL.directa, 2).map(s => [s, "Directa"]), ...r.mostra(POOL.inversa, 2).map(s => [s, "Inversa"])]);

  // 5. el pis a 1 : 100
  D.pis = r.mostra(POOL.pis, 4);

  // 6. les ofertes: guanya el gran, el gran, el petit (regla trencada, a l'apartat c) i el gran
  const prods = r.mostra(POOL.productes, 4);
  const gran = [true, true, false, true];
  D.ofertes = prods.map(([prod, nomP, nomG, u, qPs, qGs, mi, ma], i) => {
    const qP = r.tria(qPs), qG = r.tria(qGs);
    const u1 = Math.round(r.int(mi, ma) / 10) * 10;                          // cèntims per unitat del format petit
    const delta = 5 * r.int(1, 4);
    const u2 = gran[i] ? Math.max(20, u1 - delta) : u1 + delta;
    return oferta(prod, nomP, nomG, u, u1 * qP, qP, u2 * qG, qG);
  });
  D.ofertes.forEach((o, i) => {
    cal(Math.abs(o.pP * 100 - Math.round(o.pP * 100)) < 1e-9 && Math.abs(o.pG * 100 - Math.round(o.pG * 100)) < 1e-9, "un preu no és en cèntims exactes");
    cal(guanyaGran(o) === gran[i], `l'oferta ${i + 1} ha de guanyar el format ${gran[i] ? "gran" : "petit"}`);
    cal(Math.abs(o.pG / o.qG * 100 - Math.round(o.pG / o.qG * 100)) < 1e-9 && Math.abs(o.pP / o.qP * 100 - Math.round(o.pP / o.qP * 100)) < 1e-9, "un preu d'una unitat no és exacte");
  });

  // 7. el mapa
  D.mapaEscala = r.tria([20, 25, 50, 100]);
  D.mapa = r.mostra(POOL.rutes, 4).map(([n]) => [n, r.tria(POOL.cm)]);

  // 8. la recepta: persones per a 1, per a p2, i quantes amb t3
  const [plat, ing, ingDe, quant] = r.tria(POOL.receptes);
  const n = r.tria([2, 4, 5, 6, 8]), per1 = r.tria([20, 25, 30, 40, 50, 60, 75, 80, 100]);
  const p2 = r.tria([3, 5, 6, 10, 12, 15].filter(p => p !== n));
  const k = r.tria([5, 6, 7, 8, 9].filter(p => p !== n && p !== p2));
  D.recepta = { plat, n, total: per1 * n, ing, ingDe, quant, p2, t3: per1 * k };
  cal(D.recepta.total % n === 0 && D.recepta.t3 % per1 === 0, "la recepta no quadra");
  return D;
}

/* --------------------------------------------------------------- exercicis -- */
/* Cada exercici és un objecte: serveix per al DOCX (alumnat) i per a la previsió de la pàgina.
   Una cel·la és un text, dada(text) (l'enunciat) o ms(text) (la resposta ja feta); "" és una casella buida. */
function exercicis(D) {
  const R = D.recepta, per1 = R.total / R.n;
  const nom = (c, i) => c.etiqueta || ["b)", "c)", "d)"][i];
  return [
    { n: 1, consigna: "Escriu quant val un centímetre del plànol a cada escala.", calc: false,
      percents: [12, 28, 30, 30], cap: ["", "Escala", "1 cm són… (cm)", "és a dir (m)"],
      files: [["a)", ms(esc(D.unCm[0])), ms(`${D.unCm[0]} cm`), ms(`${f(D.unCm[0] / 100)} m`)],
              ...D.unCm.slice(1).map((e, i) => [L4[i], dada(esc(e)), "", ""])] },

    { n: 2, consigna: "Calcula quant mesura de veritat.", calc: true,
      percents: [10, 20, 20, 25, 25], cap: ["", "Escala", "Al plànol", "× escala", "De veritat"],
      files: [["a)", ms(esc(D.veritat[0][0])), ms(`${f(D.veritat[0][1])} cm`), ms(`${f(D.veritat[0][1] * D.veritat[0][0])} cm`),
               ms(`${f(D.veritat[0][1] * D.veritat[0][0] / 100)} m`)],
              ...D.veritat.slice(1).map(([e, c], i) => [L4[i], dada(esc(e)), dada(nb(`${f(c)} cm`)), "", ""])] },

    { n: 3, consigna: "Calcula quant ha de mesurar al plànol.", calc: true,
      percents: [10, 20, 20, 25, 25], cap: ["", "Escala", "De veritat", "× 100", "Al plànol"],
      files: [["a)", ms(esc(D.planol[0][0])), ms(`${D.planol[0][1]} m`), ms(`${f(D.planol[0][1] * 100)} cm`),
               ms(`${f(D.planol[0][1] * 100 / D.planol[0][0])} cm`)],
              ...D.planol.slice(1).map(([e, m], i) => [L4[i], dada(esc(e)), dada(nb(`${m} m`)), "", ""])] },

    { n: 4, consigna: "Escriu si és proporcionalitat directa o inversa.", calc: false,
      context: "Digues la frase en veu alta: «més… i més…» o «més… i menys…».",
      percents: [10, 60, 30], cap: ["", "Situació", "Directa o inversa?"],
      files: [["a)", ms(D.di[0][0], undefined, { esq: true }), ms(D.di[0][1])],
              ...D.di.slice(1).map(([s], i) => [L4[i], txt(s), ""])] },

    { n: 5, consigna: "Calcula les mides de veritat de cada espai.", calc: false,
      context: "Plànol d'un pis a escala 1 : 100.",
      percents: [10, 30, 30, 30], cap: ["", "Espai", "Al plànol", "De veritat"],
      files: [["a)", ms(D.pis[0][0]), ms(nb(`${f(D.pis[0][1])} × ${f(D.pis[0][2])} cm`)), ms(nb(`${f(D.pis[0][1])} × ${f(D.pis[0][2])} m`))],
              ...D.pis.slice(1).map(([n_, a, b], i) => [L4[i], dada(n_), dada(nb(`${f(a)} × ${f(b)} cm`)), ""])] },

    { n: 6, consigna: "Escriu quina oferta surt més a compte.", calc: true,
      context: "Primer baixa a una unitat: preu ÷ quantitat. Després compara.",
      percents: [8, 38, 18, 18, 18], cap: ["", "Oferta", "Petit: preu d'1", "Gran: preu d'1", "Guanya"],
      files: [["a)", ms(nb(D.ofertes[0].frase), undefined, { esq: true }), ms(nb(e2(D.ofertes[0].pP / D.ofertes[0].qP))),
               ms(nb(e2(D.ofertes[0].pG / D.ofertes[0].qG))), ms(D.nous ? "El pack" : "El gran")],
              ...D.ofertes.slice(1).map((o, i) => [L4[i], txt(o.frase), "", "", ""])] },

    { n: 7, consigna: "Calcula les distàncies de veritat al mapa.", calc: true,
      context: `Al mapa del barri, 1 cm són ${D.mapaEscala} m de veritat.`,
      percents: [10, 50, 20, 20], cap: ["", "Recorregut", "Al mapa", "De veritat"],
      files: [["a)", ms(D.mapa[0][0], undefined, { esq: true }), ms(`${f(D.mapa[0][1])} cm`), ms(`${f(D.mapa[0][1] * D.mapaEscala)} m`)],
              ...D.mapa.slice(1).map(([r_, c], i) => [L4[i], txt(r_), dada(nb(`${f(c)} cm`)), ""])] },

    { n: 8, consigna: "Baixa a una persona i després calcula.", calc: true,
      context: `Una recepta ${R.plat} per a ${R.n} persones porta ${R.total} g ${R.ingDe}.`,
      percents: [10, 60, 30], cap: ["", "Pregunta", "Resposta"],
      files: [["a)", ms(`${R.quant} ${R.ing} cal per a 1 persona?`, undefined, { esq: true }), ms(nb(`${R.total} ÷ ${R.n} = ${per1} g`))],
              ["b)", txt(`I per a ${R.p2} persones?`), ""],
              ["c)", txt(`Amb ${R.t3} g, per a quantes persones n'hi ha prou?`), ""],
              ["d)", txt(`Més persones, més ${R.ing}. És directa o inversa?`), ""]] },
  ];
}

/** El DOCX de l'alumnat, a partir de la llista d'exercicis. */
function alumnatDe(EX) {
  return EX.flatMap(e => X.exercici(e.n, e.consigna, { calc: e.calc }, [
    ...(e.context ? [X.context(e.context)] : []),
    X.taulaResposta(e.percents, e.cap, e.files),
  ]));
}

/** La previsió de la pàgina: només text (cel·les en text pla, «…» per a les caselles buides). */
function previsio(EX) {
  const t = c => (c && typeof c === "object" ? c.text : c) || "";
  return EX.map(e => ({ n: e.n, consigna: e.consigna, context: e.context || "", cap: e.cap,
    files: e.files.map((fila, r) => fila.map(c => ({ text: t(c).replace(/ /g, " ") || "…", resolt: r === 0 })) ) }));
}

/* ---------------------------------------------------------- solucionari -- */
const solucionariDe = D => privat => {
  const R = D.recepta, per1 = R.total / R.n, ll = D.llavor;
  const nou = i => (D.nous && i === 3 ? "d) nou" : LET[i]);
  const esc3 = D.planol.map(([e, m], i) => [e, m, i]).filter(([e, , i]) => i > 0 && e < 100)[0];
  return [
    ...sol.titol(3),
    ...sol.caixa([
      `*Adaptació:* ${privat.adaptacio}. Fita d'assoliment esperada: *AS* al criteri 1.1, amb *AN* a la part d'escales. Calculadora disponible a tot l'examen.`,
      ll === null
        ? "*Com s'ha construït:* a cada exercici, l'apartat a) resolt com a model i tres apartats per fer, amb els ítems de la fitxa (_u3/fitxa.html_) i del seu solucionari. Sense la pregunta oberta de la fitxa (5e). Els apartats marcats «nou» no són a la fitxa; es van revisar el 30/9/2026 (el mateix tipus d'ítem que la fitxa, amb les xifres comprovades)."
        : `*Llavor:* ${ll}. L'examen s'ha generat amb aquesta llavor: amb la mateixa llavor surt exactament el mateix examen, i amb una altra, el mateix tipus d'exercicis amb xifres diferents. Les xifres no són les de la fitxa: les ha triat el programa (divisions exactes, a 6c guanya el format petit) i cap persona no les ha revisades. Llegeix aquest solucionari abans d'imprimir.`,
      "*Dues valoracions separades:* puntua per separat si la *decisió* és correcta i si el *càlcul* és correcte. Un error aritmètic no hauria de fer baixar la valoració de la decisió.",
    ]),

    sol.h3("1. Quant val 1 cm del plànol"),
    ...sol.taula([19, 27, 27, 27], [["", "Escala", "1 cm són… (cm)", "és a dir (m)"]].concat(
      D.unCm.map((e, i) => [LET[i], esc(e), `${miler(e)} cm`, `${f(e / 100)} m`]))),
    sol.p("*Error típic:* a l'apartat b, dir que 50 cm són 5 m. Si passa, val la pena tornar a la relació 100 cm = 1 m."),

    sol.h3("2. Quant mesura de veritat — criteri 1.1"),
    ...sol.taula([19, 20, 20, 20, 21], [["", "Escala", "Al plànol", "× escala", "De veritat"]].concat(
      D.veritat.map(([e, c], i) => [LET[i], esc(e), `${f(c)} cm`, `${f(c * e)} cm`, `*${f(c * e / 100)} m*`]))),

    sol.h3("3. Quant ha de mesurar al plànol — criteri 1.1"),
    ...sol.taula([19, 20, 20, 20, 21], [["", "Escala", "De veritat", "× 100", "Al plànol"]].concat(
      D.planol.map(([e, m], i) => [LET[i], esc(e), `${m} m`, `${f(m * 100)} cm`, `*${f(m * 100 / e)} cm*`]))),
    ...(esc3 ? [sol.p(`*Atenció a l'apartat ${"abcd"[esc3[2]]}:* a escala ${esc(esc3[0])} el dibuix surt més gran que a 1 : 100. ${f(esc3[1])} m fan ${f(esc3[1] * 100 / esc3[0])} cm, no ${f(esc3[1])} cm.`)] : []),

    sol.h3("4. Directa o inversa — criteri 1.1"),
    sol.p(D.di.map(([, rr], i) => `${"abcd"[i]}) *${rr}*`).join("  ·  "), { spacing: { before: X.tw(5), after: X.tw(8) } }),
    sol.p("Si dubta, que digui en veu alta les dues meitats de la frase. La paraula «menys» ja li dona la resposta."),

    sol.h3("5. El pis a escala 1 : 100"),
    ...sol.taula([19, 27, 27, 27], [["", "Espai", "Al plànol", "De veritat"]].concat(
      D.pis.map(([n_, a, b], i) => [LET[i], n_, `${f(a)} × ${f(b)} cm`, `*${f(a)} × ${f(b)} m*`]))),
    sol.p("A escala 1 : 100, els centímetres del plànol són els metres de veritat. Si ho veu, no cal cap càlcul."),

    sol.h3("6. Quina oferta surt més a compte — criteri 1.1"),
    ...sol.taula([13, 16, 25, 25, 21], [["", "Producte", "Petit: preu d'1", "Gran: preu d'1", "Guanya"]].concat(
      D.ofertes.map((o, i) => [nou(i), o.prod,
        `${e2(o.pP).slice(0, -2)} ÷ ${f(o.qP)} = ${e2(o.pP / o.qP)}/${o.u}`, `${e2(o.pG).slice(0, -2)} ÷ ${o.qG} = ${e2(o.pG / o.qG)}/${o.u}`,
        `*${guanyaGran(o) ? "El gran" : "El petit"}*`]))),
    sol.p("*L'apartat c) és el més important de l'examen*, igual que el 5c de la Unitat 2. Als apartats a) i b) guanya el format gran, i l'alumnat se'n fabrica la regla «com més gran, més barat». Al c), l'ampolla petita surt millor. Si tria la garrafa sense dividir, és que recorda en lloc de calcular. Compta per als nivells alts (AN, AE), no per al mínim."),

    sol.h3("7. Les distàncies del mapa — criteri 1.1"),
    ...sol.taula([13, 45, 20, 22], [["", "Recorregut", "Al mapa", "De veritat"]].concat(
      D.mapa.map(([r_, c], i) => [nou(i), r_, `${f(c)} cm`, `${f(c)} × ${D.mapaEscala} = *${f(c * D.mapaEscala)} m*`]))),

    sol.h3("8. La recepta — criteri 1.1"),
    ...sol.taula([19, 51, 30], [
      ["", "Pregunta", "Resposta"],
      ["a) resolt", `${R.ing[0].toUpperCase() + R.ing.slice(1)} per a 1 persona`, `${R.total} ÷ ${R.n} = ${per1} g`],
      ["b)", `Per a ${R.p2} persones`, `${R.p2} × ${per1} = *${R.p2 * per1} g*`],
      ["c)", `Amb ${R.t3} g`, `${R.t3} ÷ ${per1} = *${R.t3 / per1} persones*`],
      ["d)", "Directa o inversa", "*Directa*"],
    ]),
    sol.p("És el mateix moviment de l'exercici 6 (baixar a 1) en una altra situació: primer quant per a 1, després quant per a tots."),

    sol.h3("Què mirar per avaluar"),
    ...sol.vinyetes([
      "Exercicis 1, 2, 3, 5 i 7 → llegir i fer servir una escala. És on pot arribar a *AN*.",
      "Exercicis 4, 6 i 8 → criteri *1.1*, decidir en una situació real.",
      "El mínim (AS) és fer bé els apartats b) dels exercicis 1, 2 i 3. L'apartat 6c compta per als nivells alts.",
    ]),
  ];
};

/* ------------------------------------------------------------------ API -- */
/** Tot el que cal per a una llavor: la llista d'exercicis, el DOCX de l'alumnat, el solucionari i la previsió.
    Sense llavor (null, undefined o ""), l'examen original. */
function contingut(llavor) {
  X.reinicia();
  const sense = llavor === null || llavor === undefined || String(llavor).trim() === "";
  const D = sense ? dadesFixes() : dadesAleatories(String(llavor).trim());
  const EX = exercicis(D);
  return { unitat: 3, llavor: D.llavor, dades: D, exercicis: EX, alumnat: alumnatDe(EX), solucionari: solucionariDe(D), previsio: previsio(EX) };
}

const API = { unitat: 3, contingut };
if (EN_NODE) {
  module.exports = API;
  if (require.main === module) {
    const c = contingut(process.env.LLAVOR);
    X.genera({ unitat: 3, alumnat: c.alumnat, solucionari: c.solucionari }).catch(e => { console.error(e.message); process.exit(1); });
  }
} else {
  (window.ExamensUnitat = window.ExamensUnitat || {})[3] = API;
}
})();
