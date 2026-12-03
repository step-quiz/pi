#!/usr/bin/env node
/*
  4eso/generadors/examens/ud7.js · examen de la Unitat 7 (Atzar i decisions)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. El model és ud1.js.

      LLAVOR=1234 node 4eso/generadors/examens/ud7.js   →  el mateix, amb una llavor
      node 4eso/generadors/examens/ud7.js   →  4eso/docx/examen-ud7-alumnat.docx
                                                4eso/docx/examen-ud7-solucionari.docx

  D'on surt cada cosa:
  · Els apartats a), b), c) i d), dels exercicis de u7/fitxa.html i del seu solucionari.
    On la fitxa no en tenia prou, n'hi ha un de nou, i al solucionari porta la marca «nou».
  · L'arbre de les dues monedes és el de la fitxa, dibuixat aquí amb la mateixa funció que
    generadors/gen_grafics2.py (arbre(), portada a JavaScript).
  · Sense les preguntes obertes de la fitxa (5f, 6f i 7e).
  · La regla trencada de la fitxa (4c, una cara i una creu val el doble) hi és, com a
    apartat c) de l'exercici 4, amb l'arbre al costat per comptar-hi les branques.
  Fet el 30/9/2026. Els apartats «nou», revisats el mateix dia per encàrrec del docent.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;
const { AlignmentType } = X.docx;

const cal = (cond, msg) => { if (!cond) throw new Error("ud7.js: " + msg); };
const pc = x => (Math.round(x * 1000) / 10).toString().replace(".", ",") + " %";
const nb = s => s.replace(/(\d) (?=€|%)/g, "$1 ").replace(/(\d) ([×÷]) (?=\d)/g, "$1 $2 ");
const pcs = x => pc(x).replace(" ", " ");
const txt = s => dada(nb(s), undefined, { esq: true });
const LL = ["b)", "c)", "d)"];
const llista = v => v.length < 2 ? v.join("") : v.slice(0, -1).join(", ") + " i " + v[v.length - 1];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* L'arbre de dues monedes: generadors/gen_grafics2.py (arbre(), portada a JavaScript). Amb els paràmetres de
   la fitxa dona, byte a byte, el dibuix de u7/fitxa.html. És el mateix per a totes les llavors. */
const NEG = "#000", GRIS = "#5E5E5E", CLAR = "#D4D4D4", FONS = "#F2F2F2", TIP = 'font-family="system-ui"';
function arbre(nivell1, nivell2, w, h, fs = 21) {
  const o = [], x0 = 10, x1 = 70, x2 = 214, a1 = 112, a2 = 126, n1 = nivell1.length, n2 = nivell2.length, total = n1 * n2, alt = h - 40;
  const d1 = v => { const t = v * 10, z = Math.floor(t); return ((t - z === 0.5 ? (z % 2 === 0 ? z : z + 1) : Math.round(t)) / 10).toFixed(1); };
  const r0 = v => String(Math.round(v));
  o.push(`<circle cx="${x0}" cy="${r0(h / 2)}" r="7" fill="${NEG}"/>`);
  let k = 0;
  nivell1.forEach((a, i) => {
    const ya = 30 + alt * (i + 0.5) / n1;
    o.push(`<line x1="${x0}" y1="${r0(h / 2)}" x2="${x1}" y2="${d1(ya)}" stroke="${NEG}" stroke-width="2.5"/>`);
    o.push(`<rect x="${x1}" y="${d1(ya - 18)}" width="${a1}" height="36" rx="7" fill="${FONS}" stroke="${NEG}" stroke-width="2.5"/>`);
    o.push(`<text x="${r0(x1 + a1 / 2)}" y="${d1(ya + 7)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${NEG}" ${TIP}>${a}</text>`);
    nivell2.forEach(b => {
      const yb = 30 + alt * (k + 0.5) / total; k++;
      o.push(`<line x1="${x1 + a1}" y1="${d1(ya)}" x2="${x2}" y2="${d1(yb)}" stroke="${NEG}" stroke-width="2.5"/>`);
      o.push(`<rect x="${x2}" y="${d1(yb - 16)}" width="${a2}" height="32" rx="7" fill="${FONS}" stroke="${NEG}" stroke-width="2.5"/>`);
      o.push(`<text x="${r0(x2 + a2 / 2)}" y="${d1(yb + 7)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${NEG}" ${TIP}>${b}</text>`);
      o.push(`<text x="${x2 + a2 + 10}" y="${d1(yb + 7)}" font-size="${fs}" fill="${GRIS}" ${TIP}>${a} + ${b}</text>`);
    });
  });
  return o.join("");
}
const AW = 490, AH = 190;
X.registra("arbre", X.SVG(`0 0 ${AW} ${AH}`, AW, AH, `<rect x="0" y="0" width="${AW}" height="${AH}" fill="#fff"/>` + arbre(["Cara", "Creu"], ["Cara", "Creu"], AW, AH)));
const ARBRE_CM = 11;

/* Un apartat solt amb les tres opcions de marcar a sota. */
function ambTria(etiqueta, frase, marcada, { primer = false, ultim = false } = {}) {
  X.anota(etiqueta);
  return [
    () => X.par([X.run(etiqueta, { size: X.mig(X.MIDA.etiqueta) }), X.run("  "),
                 X.run(frase, { size: X.mig(X.MIDA.etiqueta) })],
                { keepNext: true, spacing: { before: primer ? 0 : X.tw(X.AIRE.entreApartats), after: X.tw(6) } }),
    X.tria(["Impossible", "Pot passar", "Segur"], { marcada, seguir: !ultim }),
  ];
}

/* ------------------------------------------------------------ les dades -- */
const guanya = j => j.vegades / j.cada, cobra = j => guanya(j) * j.premi, perd = j => j.vegades - cobra(j);
const MULT = { 3: "tres", 4: "quatre", 5: "cinc" };

function dadesFixes() {
  return {
    e1: ["Treure un 7 amb un dau de 6 cares.", "Treure un número parell amb un dau.", "Que un dau caigui mostrant un número de l'1 al 6.",
         "Treure una bola verda d'una bossa amb boles blanques i negres."],
    absent: "verdes",
    arbre: [["Un menú amb 2 primers i 3 segons", 2, 3], ["Un menú amb 3 primers i 4 segons", 3, 4],
            ["Un codi de 2 xifres amb els números 1, 2 i 3", 3, 3], ["Tirar un dau i una moneda", 6, 2]],
    codiK: 3,
    dau: [["un 5", [5]], ["un parell", [2, 4, 6]], ["més de 4", [5, 6]], ["un número de l'1 al 6", [1, 2, 3, 4, 5, 6]]], errC: 4,
    mes: [["Amb un dau: treure parell o treure un 6?", "Treure parell", "parell (50 %) o un 6 (16,7 %)", "Parell"],
          ["Amb un dau: treure més de 2 o treure menys de 3?", "", "més de 2 (66,7 %) o menys de 3 (33,3 %)", "Més de 2"],
          ["Amb dues monedes: dues cares o una cara i una creu?", "", "dues cares (25 %) o una cara i una creu (50 %)", "Una cara i una creu"],
          ["D'una bossa amb 3 boles blanques i 1 de negra: blanca o negra?", "", "blanca (75 %) o negra (25 %)", "Blanca"]],
    fira: { paga: 2, premi: 8, tirades: 60 },
    msgs: [{ t: "«Ja han sortit 5 vermells seguits, ara toca negre.»", s: "«Ara toca negre»", v: "Enganya: la ruleta no recorda res" },
           { t: "«Com més hi jugues, més possibilitats tens de guanyar.»", s: "«Com més hi jugues, més possibilitats»", v: "*Enganya*: com més hi jugues, més hi perds" },
           { t: "«Guanyar la loteria és molt difícil.»", s: "«La loteria és molt difícil»", v: "*És veritat*" },
           { t: "«Aquest número no ha sortit mai, ara li toca.»", s: "«Ara li toca»", v: "*Enganya*: el bombo no recorda res" }],
    rasca: { vegades: 20, cada: 5, premi: 2 }, ruleta: { vegades: 20, cada: 4, premi: 3 },
    nous: true,
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = { nous: false };
  // 1. impossible, pot passar, segur, impossible
  const bolaAbs = r.tria([["verda", "verdes"], ["vermella", "vermelles"], ["lila", "liles"], ["taronja", "taronges"]]);
  const pa = r.tria([["blanques", "negres"], ["blaves", "grogues"]]);                           // les dues de la bossa
  D.e1 = [`Treure un ${r.int(7, 12)} amb un dau de 6 cares.`,
          r.tria(["Treure un número parell amb un dau.", "Treure un número senar amb un dau.", "Treure un múltiple de 3 amb un dau.", "Treure un número més gran que 2 amb un dau."]),
          r.tria(["Que un dau caigui mostrant un número de l'1 al 6.", "Que un dau mostri un número més petit que 7.", "Que un dau mostri un número més gran que 0."]),
          `Treure una bola ${bolaAbs[0]} d'una bossa amb boles ${pa[0]} i ${pa[1]}.`];
  D.absent = bolaAbs[1];
  // 2. comptar amb l'arbre
  const [p1, q1] = r.tria([[2, 3], [3, 4], [2, 4], [3, 5], [4, 3], [2, 5]]);
  let [p2, q2] = r.tria([[3, 4], [2, 5], [4, 2], [5, 2], [3, 2], [4, 4]]);
  if (p2 === p1 && q2 === q1) { p2 = 5; q2 = 3; }
  const k = r.tria([3, 4]);
  const ult = r.tria([["Tirar un dau i una moneda", 6, 2], ["Un conjunt amb 4 samarretes i 3 pantalons", 4, 3], ["Un gelat amb 3 gustos i 2 cobertures", 3, 2]]);
  D.arbre = [[`Un menú amb ${p1} primers i ${q1} segons`, p1, q1], [`Un menú amb ${p2} primers i ${q2} segons`, p2, q2],
             [`Un codi de 2 xifres amb els números ${llista([1, 2, 3, 4].slice(0, k))}`, k, k], ult];
  D.codiK = k;
  // 3. probabilitat amb un dau (els apartats no repeteixen cap fet)
  const n = r.int(1, 6);
  const bb = r.tria([["un parell", [2, 4, 6]], ["un senar", [1, 3, 5]], ["un múltiple de 3", [3, 6]], ["menys de 4", [1, 2, 3]]]);
  const cc = r.tria([["més de 4", [5, 6], 4], ["menys de 3", [1, 2], 3], ["més de 3", [4, 5, 6], 3], ["menys de 5", [1, 2, 3, 4], 5], ["més de 2", [3, 4, 5, 6], 2]]);
  D.dau = [[`un ${n}`, [n]], bb, [cc[0], cc[1]], ["un número de l'1 al 6", [1, 2, 3, 4, 5, 6]]];
  D.errC = cc[2];
  // 4. quin és més probable
  const par = r.tria([["parell", "Treure parell"], ["senar", "Treure senar"]]), un = r.int(1, 6);
  const kb = r.tria([1, 2]), capB = r.tria([true, false]);
  const colors = r.tria([["blanques", "blanca", "negra"], ["vermelles", "vermella", "verda"], ["blaves", "blava", "groga"]]);
  const pb = r.int(3, 5), qb = r.int(1, 2), ordC = r.tria([true, false]);
  const mesB = `més de ${kb}`, menysB = `menys de ${kb + 1}`;
  D.mes = [[`Amb un dau: treure ${par[0]} o treure un ${un}?`, par[1], `${par[0]} (50 %) o un ${un} (${pcs(1 / 6)})`, cap(par[0])],
           [capB ? `Amb un dau: treure ${mesB} o treure ${menysB}?` : `Amb un dau: treure ${menysB} o treure ${mesB}?`, "",
            capB ? `${mesB} (${pcs((6 - kb) / 6)}) o ${menysB} (${pcs(kb / 6)})` : `${menysB} (${pcs(kb / 6)}) o ${mesB} (${pcs((6 - kb) / 6)})`, cap(mesB)],
           [ordC ? "Amb dues monedes: dues cares o una cara i una creu?" : "Amb dues monedes: una cara i una creu o dues cares?", "",
            ordC ? "dues cares (25 %) o una cara i una creu (50 %)" : "una cara i una creu (50 %) o dues cares (25 %)", "Una cara i una creu"],
           [`D'una bossa amb ${pb} boles ${colors[0]} i ${qb} de ${colors[2]}: ${colors[1]} o ${colors[2]}?`, "",
            `${colors[1]} (${pcs(pb / (pb + qb))}) o ${colors[2]} (${pcs(qb / (pb + qb))})`, cap(colors[1])]];
  // 5. el joc de fira: la probabilitat és 1/6 i s'hi perd sempre
  const paga = r.tria([1, 2, 3]), mult = r.tria([3, 4, 5]), tirades = r.tria([30, 60, 90]);
  D.fira = { paga, premi: paga * mult, tirades };
  // 6. els missatges: enganya, enganya, veritat, enganya
  const sortit = r.int(4, 7), v = r.int(0, 1);
  D.msgs = [v ? { t: `«Ja han sortit ${sortit} cares seguides, ara toca creu.»`, s: "«Ara toca creu»", v: "Enganya: la moneda no recorda res" }
              : { t: `«Ja han sortit ${sortit} vermells seguits, ara toca negre.»`, s: "«Ara toca negre»", v: "Enganya: la ruleta no recorda res" },
            r.tria([{ t: "«Com més hi jugues, més possibilitats tens de guanyar.»", s: "«Com més hi jugues, més possibilitats»", v: "*Enganya*: com més hi jugues, més hi perds" },
                    { t: "«Si perds molts cops, a la propera tens més possibilitats de guanyar.»", s: "«Si perds molts cops…»", v: "*Enganya*: cada partida és independent" }]),
            r.tria([{ t: "«Guanyar la loteria és molt difícil.»", s: "«La loteria és molt difícil»", v: "*És veritat*" },
                    { t: "«Encertar tots els números de la loteria és molt difícil.»", s: "«Encertar-los tots és molt difícil»", v: "*És veritat*" }]),
            r.tria([{ t: "«Aquest número no ha sortit mai, ara li toca.»", s: "«Ara li toca»", v: "*Enganya*: el bombo no recorda res" },
                    { t: "«Aquest número fa mesos que no surt, ara li toca.»", s: "«Ara li toca»", v: "*Enganya*: el bombo no recorda res" }])];
  // 7. la rasca i la ruleta: sempre s'hi perd
  const vegades = r.tria([20, 40]), cadaR = r.tria([4, 5, 10]), premiR = r.int(2, 3), cadaL = r.tria([4, 5]), premiL = r.int(2, cadaL - 1);
  D.rasca = { vegades, cada: cadaR, premi: premiR }; D.ruleta = { vegades, cada: cadaL, premi: premiL };
  cal(perd(D.rasca) > 0 && perd(D.ruleta) > 0, "s'hi ha de perdre");
  return D;
}

/* ------------------------------------------------------------- l'alumnat -- */
const alumnatDe = D => {
  const E1 = D.e1, AR = D.arbre, DAU = D.dau, M = D.mes, FIRA = D.fira, G = D.msgs, RASCA = D.rasca, RULETA = D.ruleta;
  const guanyades = FIRA.tirades / 6;
  return [
  ...X.exercici(1, "Marca si és impossible, si pot passar o si és segur.", {}, [
    ...ambTria("a)", E1[0], "Impossible", { primer: true }),
    ...ambTria("b)", E1[1], null),
    ...ambTria("c)", E1[2], null),
    ...ambTria("d)", E1[3], null, { ultim: true }),
  ]),

  ...X.exercici(2, "Compta les possibilitats amb l'arbre.", { calc: true }, [
    X.context("Multiplica: les branques del primer pas × les del segon pas."),
    X.taulaResposta([8, 62, 30], ["", "Quantes possibilitats hi ha?", "Compte"], [
      ["a)", ms(AR[0][0], undefined, { esq: true }), ms(nb(`${AR[0][1]} × ${AR[0][2]} = ${AR[0][1] * AR[0][2]}`))],
      ...AR.slice(1).map(([s], i) => [LL[i], txt(s), ""]),
    ]),
  ]),

  ...X.exercici(3, "Calcula la probabilitat en tant per cent.", { calc: true }, [
    X.context("Amb un dau de 6 cares."),
    X.taulaResposta([8, 28, 15, 15, 16, 18], ["", "Vull treure…", "Em van bé", "Poden sortir", "Divisió", "%"], [
      ["a)", ms(DAU[0][0]), ms(String(DAU[0][1].length)), ms("6"), ms(nb(`${DAU[0][1].length} ÷ 6`)), ms(nb(pcs(DAU[0][1].length / 6)))],
      ...DAU.slice(1).map(([s], i) => [LL[i], txt(s), "", "", "", ""]),
    ]),
  ]),

  ...X.exercici(4, "Escriu quin dels dos fets és més probable.", { calc: true }, [
    X.context("L'arbre de dues monedes. Cada branca és una possibilitat."),
    () => X.par(X.imatge("arbre", ARBRE_CM, ARBRE_CM * AH / AW, "Arbre de dues monedes amb quatre branques: cara-cara, cara-creu, creu-cara i creu-creu"),
                { alignment: AlignmentType.CENTER, keepNext: true }),
    () => X.espai(10, { keepNext: true }),
    X.taulaResposta([8, 62, 30], ["", "Quin és més probable?", "Resposta"], [
      ["a)", ms(M[0][0], undefined, { esq: true }), ms(M[0][1])],
      ["b)", txt(M[1][0]), ""],
      ["c)", txt(M[2][0]), ""],
      ["d)", txt(M[3][0]), ""],     // nou
    ]),
  ]),

  ...X.exercici(5, "Analitza aquest joc de fira.", { calc: true }, [
    X.context(`Pagues ${FIRA.paga} € per tirar un dau. Si surt un 6, et donen ${FIRA.premi} €.`),
    X.taulaResposta([8, 62, 30], ["", "Pregunta", "Resposta"], [
      ["a)", ms("Quina probabilitat hi ha de guanyar?", undefined, { esq: true }), ms(nb("16,7 %"))],
      ["b)", txt(`Si tires ${FIRA.tirades} vegades, quantes en guanyaràs?`), ""],
      ["c)", txt(`Quant hauràs pagat en ${FIRA.tirades} tirades?`), ""],
      ["d)", txt("Quant hauràs cobrat?"), ""],
    ]),
  ]),

  ...X.exercici(6, "Escriu si el missatge enganya o si diu la veritat.", {}, [
    X.taulaResposta([8, 62, 30], ["", "Algú diu…", "Enganya o és veritat?"], [
      ["a)", ms(G[0].t, undefined, { esq: true }), ms("Enganya")],
      ["b)", txt(G[1].t), ""],
      ["c)", txt(G[2].t), ""],
      ["d)", txt(G[3].t), ""],
    ]),
  ]),

  ...X.exercici(7, "Calcula què passa si hi jugues 20 vegades.".replace("20", String(RASCA.vegades)), { calc: true }, [
    X.context(`La rasca: cada butlleta val 1 €. 1 de cada ${RASCA.cada} dona ${RASCA.premi} €.`),
    X.context(`La ruleta d'un joc de mòbil: cada tirada val 1 moneda. 1 de cada ${RULETA.cada} dona ${RULETA.premi} monedes.`),
    X.taulaResposta([8, 44, 24, 24], ["", "Pregunta", "La rasca", "La ruleta"], [
      ["a)", ms(`Quant pagues en ${RASCA.vegades} vegades?`, undefined, { esq: true }), ms(nb(`${RASCA.vegades} €`)), ms(`${RULETA.vegades} monedes`)],
      ["b)", txt("Quantes vegades guanyaràs?"), "", ""],
      ["c)", txt("Quant cobraràs?"), "", ""],
      ["d)", txt("Hi guanyes o hi perds? Quant?"), "", ""],
    ]),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const LET = ["a) resolt", "b)", "c)", "d)"];
const solucionariDe = D => privat => {
  const AR = D.arbre, DAU = D.dau, M = D.mes, FIRA = D.fira, G = D.msgs, RASCA = D.rasca, RULETA = D.ruleta;
  const guanyades = FIRA.tirades / 6, pagat = FIRA.tirades * FIRA.paga, cobrat = guanyades * FIRA.premi, mult = FIRA.premi / FIRA.paga;
  const k = D.codiK, nums = Array.from({ length: k }, (_, i) => i + 1);
  const parelles = nums.flatMap(a => nums.map(b => `${a}${b}`)).join(", ");
  const nou = D.nous ? " nou" : "";
  return [
  ...sol.titol(7),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Fita d'assoliment esperada: *AS*, amb *AN* al recompte (criteris 1.1 i 2.1). Calculadora disponible a tot l'examen.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* a cada exercici, l'apartat a) resolt com a model i tres apartats per fer, amb els ítems de la fitxa (_u7/fitxa.html_) i del seu solucionari. Sense les preguntes obertes de la fitxa (5f, 6f i 7e). Els apartats marcats «nou» no són a la fitxa; es van revisar el 30/9/2026 (el mateix tipus d'ítem que la fitxa, amb les xifres comprovades).",
    "*Els exercicis 5, 6 i 7* són el nucli de la unitat per a aquest alumnat: apostes, sortejos i jocs. Convé que els faci sencers encara que la resta hagi anat més just.",
  ]),

  sol.h3("1. Impossible, pot passar o segur"),
  sol.p("a) resolt: Impossible  ·  b) *Pot passar*  ·  c) *Segur*  ·  d) *Impossible*",
        { spacing: { before: X.tw(5), after: X.tw(8) } }),
  sol.p(`L'apartat d) és el que costa més: si a la bossa no hi ha boles ${D.absent}, no en pot sortir cap.`),

  sol.h3("2. Comptar amb l'arbre — criteri 2.1"),
  ...sol.taula([19, 51, 30], [["", "Situació", "Compte"]].concat(
    AR.map(([s, p, q], i) => [LET[i], s, `${p} × ${q} = *${p * q}*`]))),
  sol.p(`*Error típic a l'apartat c:* respondre ${2 * k} (sumant ${k} + ${k}). Ajuda escriure la llista: ${parelles}.`),

  sol.h3("3. Probabilitat amb el dau — criteri 1.1"),
  ...sol.taula([19, 29, 13, 13, 13, 13], [["", "Vull treure", "Bé", "Poden", "Divisió", "%"]].concat(
    DAU.map(([s, b], i) => [LET[i], s, String(b.length), "6", `${b.length} ÷ 6`, `*${pc(b.length / 6)}*`]))),
  sol.p(`*Error típic a l'apartat c:* comptar el ${D.errC} dins de «${DAU[2][0]}». L'apartat d) és el fet segur de l'exercici 1: el 100 %.`),

  sol.h3("4. Quin és més probable — criteri 1.1"),
  ...sol.taula([19, 51, 30], [
    ["", "Opcions", "Més probable"],
    ["a) resolt", M[0][2], M[0][3]],
    ["b)", M[1][2], `*${M[1][3]}*`],
    ["c)", M[2][2], `*${M[2][3]}*`],
    [`d)${nou}`, M[3][2], `*${M[3][3]}*`],
  ]),
  sol.p("*L'apartat c) és la regla trencada de la unitat.* Sembla que dues cares i «una de cada» haurien de ser igual de probables, però «una de cada» es pot donar de dues maneres: cara-creu i creu-cara. L'arbre és a la mateixa pàgina: només cal comptar-hi les branques. Compta per als nivells alts (AN, AE)."),

  sol.h3("5. El joc de fira — criteri 1.1"),
  ...sol.taula([19, 51, 30], [
    ["", "Pregunta", "Resposta"],
    ["a) resolt", "Probabilitat de guanyar", "1 ÷ 6 = 16,7 %"],
    ["b)", "Guanyades en " + FIRA.tirades + " tirades", `*${FIRA.tirades} ÷ 6 = ${guanyades}*`],
    ["c)", "Pagat en total", `*${FIRA.tirades} × ${FIRA.paga} = ${pagat} €*`],
    ["d)", "Cobrat", `*${guanyades} × ${FIRA.premi} = ${cobrat} €*`],
  ]),
  sol.p(`Hi perd ${pagat - cobrat} €. El joc sembla generós (${FIRA.premi} € per ${FIRA.paga} €, ${MULT[mult]} vegades el que pagues) i tot i així s'hi perd: és la sensació que fan servir les apostes de veritat. Si voleu, pregunteu-li de paraula si li convé jugar-hi.`),

  sol.h3("6. Els missatges"),
  ...sol.taula([19, 51, 30], [
    ["", "Missatge", "Veredicte"],
    ["a) resolt", G[0].s, G[0].v],
    ["b)", G[1].s, G[1].v],
    ["c)", G[2].s, G[2].v],
    ["d)", G[3].s, G[3].v],
  ]),

  sol.h3("7. La rasca i la ruleta — criteri 1.1"),
  ...sol.taula([19, 37, 22, 22], [
    ["", "Pregunta", "La rasca", "La ruleta"],
    ["a) resolt", `Pagues en ${RASCA.vegades} vegades`, `${RASCA.vegades} €`, `${RULETA.vegades} monedes`],
    ["b)", "Vegades que guanyes", `*${RASCA.vegades} ÷ ${RASCA.cada} = ${guanya(RASCA)}*`, `*${RULETA.vegades} ÷ ${RULETA.cada} = ${guanya(RULETA)}*`],
    ["c)", "Cobres", `*${guanya(RASCA)} × ${RASCA.premi} = ${cobra(RASCA)} €*`, `*${guanya(RULETA)} × ${RULETA.premi} = ${cobra(RULETA)} monedes*`],
    ["d)", "Guanyes o perds", `*Perds ${perd(RASCA)} €*`, `*Perds ${perd(RULETA)} monedes*`],
  ]),
  sol.p(`Totes dues perden, i és el que ha de veure: la casa sempre guanya. A la ruleta el premi sembla ${RULETA.premi > RASCA.premi ? "més gran" : "menys gran"} (${RULETA.premi} monedes), però també s'hi perd.`),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercici 2 → criteri *2.1*, comptar amb l'arbre. És on pot arribar a *AN*.",
    "Exercicis 3, 4, 5 i 7 → criteri *1.1*, calcular la probabilitat i decidir.",
    "El mínim (AS) és l'exercici 1, els apartats b) del 2 i del 3 i l'exercici 5. L'apartat 4c compta per als nivells alts.",
  ]),
  ];
};

X.unitat({ unitat: 7, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }) });
})();
