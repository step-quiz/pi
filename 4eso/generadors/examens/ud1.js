#!/usr/bin/env node
/*
  4eso/generadors/examens/ud1.js · examen de la Unitat 1 (Nombres reals)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md. És el model de referència per a les altres unitats.

      node 4eso/generadors/examens/ud1.js                →  4eso/docx/examen-ud1-alumnat.docx
                                                            4eso/docx/examen-ud1-solucionari.docx
      LLAVOR=1234 node 4eso/generadors/examens/ud1.js    →  el mateix, amb una llavor (xifres diferents)

  Sense llavor, l'examen original, validat pel docent. Amb llavor (també des del web, 4eso/examen.html?u=1),
  les xifres les tria un generador i el programa en comprova els invariants; cap persona no les ha revisades.

  D'on surt cada cosa:
  · El format i les frases, de la revisió que el docent va fer de l'examen a
    Google Docs el 23/9/2026.
  · Els apartats a), b), c) i d), dels exercicis de u1/fitxa.html i del seu
    solucionari, que estan validats. On la fitxa no en tenia prou, n'hi ha un de
    nou, i al solucionari porta la marca «nou» perquè el docent el revisi.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol, MIDA } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud1.js: " + msg); };
const coma = x => String(x).replace(".", ",");
const e2 = c => (c / 100).toFixed(2).replace(".", ",") + " €";                 // cèntims → «8,70 €»
const meio = (num, den) => Math.floor((2 * num + den) / (2 * den));            // arrodoneix a l'enter, el 5 amunt (enters)

/* Decimals tal com els escriu la fitxa: «2,6457513…» (7 decimals, tallats). */
const arrelDec = n => { const v = Math.floor(Math.sqrt(n) * 1e7); return `${Math.floor(v / 1e7)},${String(v % 1e7).padStart(7, "0")}…`; };
const num = s => Number(s.match(/\d+(?:,\d+)?/)[0].replace(",", "."));
const arrodoneix = (s, d) => coma(num(s).toFixed(d));                           // «1,6970562…» a 2 decimals → «1,70»
/* Una divisió, com la mostra el solucionari: exacta si s'acaba aviat, i si no, tres decimals tallats i «…». */
const divisio = (a, b) => {
  for (let d = 0; d <= 3; d++) if ((a * 10 ** d) % b === 0) return coma(a / b);
  const v = Math.floor(a * 1000 / b); return `${Math.floor(v / 1000)},${String(v % 1000).padStart(3, "0")}…`;
};
const NOQ = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];

/* ------------------------------------------------------------ les dades -- */
function dadesFixes() {
  return {
    arrels: [7, 5, 11],
    recta: [7, 5, 30, 11],
    notesRecta: ["b) √5 = 2,236 → entre el 2 i el 3, just a l'esquerra del 2 i quart. Es dona per bo qualsevol punt entre 2,1 i 2,4.",
                 "c) √30 = 5,477 → entre el 5 i el 6, cap a la meitat. Es dona per bo entre 5,3 i 5,7.",
                 "d) nou · √11 = 3,317 → entre el 3 i el 4, a prop del 3 i un terç. Es dona per bo entre 3,2 i 3,5."],
    arrodonits: ["2,6457513…", "1,6970562…", "4,2857142…", "3,1415926…"],
    sencers: [{ opcions: ["√2", "√9", "π", "√5"], sq: 9 }, { opcions: ["√3", "√16", "√20", "√7"], sq: 16 },
              { opcions: ["√8", "√10", "√25", "π"], sq: 25 }, { opcions: ["√12", "√36", "√2", "√18"], sq: 36 }],
    situacions: [
      { icona: "talla", frase: "Has de tallar el parquet d'una habitació.", valor: "4,28571… m", opcions: ["4 m", "4,3 m", "4,29 m"], resposta: "4,29 m", dec: 2, nom: "Tallar el parquet" },
      { icona: "parla", frase: "Li dius a un amic quant mesura la diagonal de la tele.", valor: "1,0735455… m", opcions: ["1 m", "1,1 m", "1,07 m"], resposta: "1,1 m", dec: 1, nom: "Dir-ho a un amic" },
      { icona: "compra", frase: "Compres tela per tapar una taula. Es ven per centímetres.", valor: "1,6970562… m", opcions: ["1,7 m", "1,70 m", "1,697 m"], resposta: "1,70 m", dec: 2, nom: "Tela, es ven per centímetres" },
      { icona: "compra", frase: "Compres una catifa. A la botiga, les catifes fan 2 m, 3 m o 4 m.", valor: "3,4285714… m", opcions: ["3 m", "3,4 m", "3,43 m"], resposta: "3 m", dec: 0, nom: "Catifa, només de 2 m, 3 m o 4 m" },
    ],
    corda: { preu: 235, metres: [37, 52, 24, 66] },                                   // preu en cèntims; metres en dècims
    notaCorda: "A l'apartat a, 3,7 × 2,35 = 8,695, que arrodonit són 8,70 €. Si ho refà amb la calculadora sense arrodonir, li sortirà 0,705 €: totes dues respostes són bones.",
    amuntAvall: [
      { text: "Necessites 2,3 L de pintura. Els pots són d'1 L.", surt: "2,3 pots", dir: "amunt", resp: "3 pots", nom: "Pintura, pots d'1 L", tipus: "pintura" },
      { text: "Tens 11 €. Una entrada de cine val 3 €.", n: 11, d: 3, resp: "3 entrades", dir: "avall", nom: "11 €, entrades de 3 €" },
      { text: "Sou 22 persones. A cada cotxe hi caben 5.", n: 22, d: 5, resp: "5 cotxes", dir: "amunt", nom: "22 persones, cotxes de 5" },
      { text: "Tens 15 €. Un got de suc val 4 €.", n: 15, d: 4, resp: "3 gots", dir: "avall", nom: "15 €, gots de suc de 4 €" },
    ],
    nota7: ["*Error típic:* arrodonir sempre cap amunt, perquè és el que s'ha fet a l'exercici 6, o arrodonir al més a prop i contestar 4 entrades a l'apartat b (3,666… és més a prop de 4) o 4 gots al d. Les dues coses són el mateix error: aplicar una regla sense mirar la situació.",
            "*Això és el que mostra si ho ha entès:* als apartats b i c el compte és igual i la decisió és la contrària. Si c surt bé i b no, encara depèn de la regla «sempre amunt». Val la pena fer-ho de paraula: «quantes entrades pots pagar de veritat?»."],
    nous: true,
  };
}

function dadesAleatories(r) {
  const D = { nous: false };
  // 1. entre quins dos enters
  D.arrels = r.mostra(NOQ, 3);
  // 2. la recta: arrels que caben a 0–6
  D.recta = r.mostra(NOQ, 4);
  D.notesRecta = D.recta.slice(1).map((n, i) => {
    const v = Math.sqrt(n), k = Math.floor(v), fr = v - k;
    const lloc = fr < 0.15 ? `just després del ${k}` : fr < 0.4 ? `a prop del ${k}` : fr < 0.6 ? "cap a la meitat" : fr < 0.85 ? `a prop del ${k + 1}` : `just abans del ${k + 1}`;
    return `${"bcd"[i]}) √${n} = ${coma(v.toFixed(3))} → entre el ${k} i el ${k + 1}, ${lloc}. Es dona per bo entre ${coma((v - 0.15).toFixed(1))} i ${coma((v + 0.15).toFixed(1))}.`;
  });
  // 3. arrodonir: una arrel, dos decimals qualssevol (no a prop d'un empat) i un irracional
  const nombre = () => { for (;;) { const s = `${r.int(1, 9)},${String(r.int(0, 9999999)).padStart(7, "0")}…`; if (!/[,]\d*(5000|4999)/.test(s.slice(0, 6))) return s; } };
  D.arrodonits = [arrelDec(r.tria(NOQ)), nombre(), nombre(), r.tria(["3,1415926…", "2,7182818…", "1,4142135…", "1,7320508…", "1,6180339…"])];
  // 4. el nombre amb decimals que s'acaben: un quadrat perfecte entre tres que no ho són
  const quadrats = r.mostra([4, 9, 16, 25, 36, 49, 64, 81], 4);
  D.sencers = quadrats.map(q => {
    const trio = r.mostra(["√" + NOQ[0], ...NOQ.map(n => "√" + n), "π"].filter((v, i, a) => a.indexOf(v) === i), 3);
    return { opcions: r.mescla([`√${q}`, ...trio]), sq: q };
  });
  // 5. quants decimals: les quatre situacions, amb una frase de cada pila i un valor nou
  const dec7 = (a, b) => `${r.int(a, b)},${String(r.int(0, 9999999)).padStart(7, "0")}…`;
  const m = r.tria;
  const sit = (icona, frase, valor, cap, nom) => {
    const x = num(valor), op = k => coma(x.toFixed(k)) + " m";
    const [o, resposta] = cap === "zeros"
      ? (() => { const base = Math.round(x * 10) / 10; return [[coma(base.toFixed(1)) + " m", coma(base.toFixed(2)) + " m", coma(x.toFixed(3)) + " m"], coma(base.toFixed(2)) + " m"]; })()
      : [[op(0), op(1), op(2)], op(cap)];
    return { icona, frase, valor, opcions: o, resposta, dec: cap === "zeros" ? 2 : cap, nom };
  };
  const a5 = dec7(2, 8).slice(0, 7) + "… m";
  // c): un valor que a 2 decimals acaba en 0 (3 decimals diferents de 2 decimals), p. ex. 1,6970562
  const base = r.int(11, 79) / 10, desv = (r.int(1, 4999999) / 1e7) * (r.int(0, 1) ? 1 : -1);
  const c5 = (base + desv).toFixed(7).replace(".", ",") + "… m";
  D.situacions = [
    sit("talla", m(["Has de tallar el parquet d'una habitació.", "Has de tallar un vidre per a una finestra. Es talla al centímetre.", "Has de tallar una post per a un prestatge."]), a5, 2,
        "Tallar el parquet"),
    sit("parla", m(["Li dius a un amic quant mesura la diagonal de la tele.", "Li dius a un amic quant mesura el teu germà.", "Li dius a un amic quant mesura el pati de casa."]), dec7(1, 9) + " m", 1, "Dir-ho a un amic"),
    sit("compra", m(["Compres tela per tapar una taula. Es ven per centímetres.", "Compres cinta per decorar una caixa. Es ven per centímetres."]), c5, "zeros", "Tela, es ven per centímetres"),
    sit("compra", m(["Compres una catifa. A la botiga, les catifes fan 2 m, 3 m o 4 m.", "Compres una cortina. A la botiga, les cortines fan 2 m o 3 m."]), dec7(2, 3) + " m", 0, "Catifa o cortina, només de metres sencers"),
  ];
  D.situacions[3].nom = "Només de mides senceres, a la botiga";
  D.situacions.forEach(s => cal(s.opcions.includes(s.resposta), "la resposta d'una situació no és entre les opcions"));
  // 6. la corda: preu i metres nous, sempre amb decimal (si no, no cal arrodonir)
  D.corda = { preu: 5 * r.int(33, 65), metres: r.mostra([11, 14, 17, 22, 24, 28, 31, 35, 37, 42, 46, 52, 56, 63, 66, 73, 78, 84, 91], 4) };
  D.notaCorda = "";
  D.nota7 = ["*Error típic:* arrodonir sempre cap amunt, perquè és el que s'ha fet a l'exercici 6, o arrodonir al més a prop i fallar els apartats on es decideix cap avall (per exemple, 3,666… és més a prop de 4, però no pots comprar 4 entrades amb diners per a 3). Les dues coses són el mateix error: aplicar una regla sense mirar la situació.",
             "*Això és el que mostra si ho ha entès:* hi ha apartats on el compte és igual i la decisió és la contrària. Si els d'amunt surten bé i els d'avall no, encara depèn de la regla «sempre amunt». Val la pena fer-ho de paraula: «quantes unitats pots pagar de veritat?»."];
  // 7. amunt o avall: pintura (amunt), diners (avall), grups (amunt), diners (avall)
  const q = r.int(11, 49) / 10;
  const diners = (excl) => { const pool = [["Una entrada de cine", "entrades"], ["Un got de suc", "gots"], ["Un entrepà", "entrepans"], ["Un bitllet de bus", "bitllets"], ["Un gelat", "gelats"]].filter(p => !excl.includes(p[0]));
    const [que, pl] = r.tria(pool); let d, n; do { d = r.int(2, 7); n = r.int(8, 45); } while (n % d === 0 || n / d < 2);
    return { text: `Tens ${n} €. ${que} val ${d} €.`, n, d, resp: `${Math.floor(n / d)} ${pl}`, dir: "avall", nom: `${n} €, ${pl} de ${d} €`, que }; };
  const g = () => { const [pers, un, pl] = r.tria([["persones", "cotxe", "cotxes"], ["alumnes", "furgoneta", "furgonetes"], ["amics", "taxi", "taxis"]]);
    let d, n; do { d = r.int(3, 9); n = r.int(10, 45); } while (n % d === 0);
    return { text: `Sou ${n} ${pers}. A cada ${un} hi caben ${d}.`, n, d, resp: `${Math.ceil(n / d)} ${pl}`, dir: "amunt", nom: `${n} ${pers}, ${pl} de ${d}` }; };
  const b7 = diners([]), d7 = diners([b7.que]);
  D.amuntAvall = [{ text: `Necessites ${coma(q)} L de pintura. Els pots són d'1 L.`, surt: `${coma(q)} pots`, dir: "amunt", resp: `${Math.ceil(q)} pots`, nom: "Pintura, pots d'1 L" }, b7, g(), d7];
  return D;
}

/* --------------------------------------------------------------- l'alumnat -- */
const alumnatDe = D => {
  const [n0, n1, n2] = D.arrels, ru = n => `√${n}`;
  const dd = n => { const [c, d] = arrelDec(n).slice(0, -1).split(","); return [Number(c), d]; };
  const sit = D.situacions, cd = D.corda;
  return [
  ...X.exercici(1, "Escriu entre quins dos nombres enters cau cada nombre.", { calc: true }, [
    X.taulaResposta([16, 16, 32, 18, 18], ["", "Número", "Surt", "Entre", "i"], [
      ["a)", dada(ru(n0), MIDA.arrel), ms(arrelDec(n0)), ms(String(dd(n0)[0])), ms(String(dd(n0)[0] + 1))],
      ["b)", dada(ru(n1), MIDA.arrel), "", "", ""],
      ["c)", dada(ru(n2), MIDA.arrel), "", "", ""],
      ["d)", dada("π", MIDA.arrel), "", "", ""],
    ]),
  ]),

  ...X.exercici(2, "Marca amb una creu on cau cada nombre a la recta.", {}, [
    ...X.recta("a)", ms(`√${D.recta[0]} = ${arrelDec(D.recta[0])}`), { marca: Math.sqrt(D.recta[0]), etiquetaMarca: `√${D.recta[0]}`, primer: true }),
    ...D.recta.slice(1).flatMap((n, i) => X.recta("bcd"[i] + ")", `√${n} = ${arrelDec(n)}`)),
  ]),

  ...X.exercici(3, "Arrodoneix cada nombre amb els decimals que et demanen.", { calc: true }, [
    X.taulaResposta([12, 34, 18, 18, 18], ["", "Número", "0 decimals", "1 decimal", "2 decimals"], [
      ["a)", ms(D.arrodonits[0]), ms(arrodoneix(D.arrodonits[0], 0)), ms(arrodoneix(D.arrodonits[0], 1)), ms(arrodoneix(D.arrodonits[0], 2))],
      ...D.arrodonits.slice(1).map((s, i) => ["bcd"[i] + ")", dada(s), "", "", ""]),
    ]),
  ]),

  ...X.exercici(4, "Marca el nombre que té xifres decimals que s'acaben.", { calc: true }, [
    X.encercla("a)", D.sencers[0].opcions, { triat: ru(D.sencers[0].sq), nota: `√${D.sencers[0].sq} = ${Math.sqrt(D.sencers[0].sq)}` }),
    () => X.espai(X.AIRE.entreApartats, { keepNext: true }),
    X.encercla("b)", D.sencers[1].opcions),
    () => X.espai(X.AIRE.entreApartats, { keepNext: true }),
    X.encercla("c)", D.sencers[2].opcions),
    () => X.espai(X.AIRE.entreApartats, { keepNext: true }),
    X.encercla("d)", D.sencers[3].opcions, { seguir: false }),
  ]),

  ...X.exercici(5, "Marca quants decimals faries servir en cada cas.", {}, [
    ...X.situacioAmbTria("a)", sit[0].icona, sit[0].frase, sit[0].valor, sit[0].opcions, { marcada: sit[0].resposta, primer: true }),
    ...X.situacioAmbTria("b)", sit[1].icona, sit[1].frase, sit[1].valor, sit[1].opcions),
    ...X.situacioAmbTria("c)", sit[2].icona, sit[2].frase, sit[2].valor, sit[2].opcions),
    ...X.situacioAmbTria("d)", sit[3].icona, sit[3].frase, sit[3].valor, sit[3].opcions, { ultim: true }),
  ]),

  ...X.exercici(6, "Calcula quants diners de més pagues si arrodoneixes cap amunt.", { calc: true }, [
    X.context(`A la ferreteria, la corda val ${e2(cd.preu).replace(" €", "")} € el metre.`),
    X.taulaResposta(D.llavor === null ? [10, 20, 22, 16, 16, 16] : [8, 18, 20, 16, 22, 16], ["", "Necessites", "Costa", "Compres", "Pagues", "De més"], cdFiles(cd)),
  ]),

  /* El 6 i el 7 van a la mateixa pàgina, com els va deixar el docent. */
  ...X.exercici(7, "Decideix si has d'arrodonir cap amunt o cap avall.", { calc: true, mateixaPagina: true }, [
    X.context("En tots els casos només pots comprar quantitats enteres, sense decimals."),
    X.taulaResposta([8, 42, 18, 16, 16], ["", "Situació", "Surt", "Amunt o avall?", "Resposta"], [
      ["a)", ms(D.amuntAvall[0].text, undefined, { esq: true }), ms(D.amuntAvall[0].surt), ms(D.amuntAvall[0].dir), ms(D.amuntAvall[0].resp)],
      ...D.amuntAvall.slice(1).map((s, i) => ["bcd"[i] + ")", dada(s.text, undefined, { esq: true }), "", "", ""]),
    ]),
  ]),
  ];
};

/* La corda: cost = metres × preu arrodonit al cèntim (5 amunt); es compra l'enter de dalt. */
function filesCorda(cd) {
  return cd.metres.map(t => {
    const cost = Math.round(t * cd.preu / 10 + 1e-9), comprats = Math.ceil(t / 10), pagues = comprats * cd.preu;
    return { t, cost: meio(t * cd.preu, 10), comprats, pagues, demes: pagues - meio(t * cd.preu, 10) };
  });
}
function cdFiles(cd) {
  const F = filesCorda(cd), m = t => coma(t / 10) + " m";
  return F.map((f, i) => i === 0
    ? ["a)", ms(m(f.t)), ms(e2(f.cost)), ms(f.comprats + " m"), ms(e2(f.pagues)), ms(e2(f.demes))]
    : ["bcd"[i - 1] + ")", dada(m(f.t)), "", dada(f.comprats + " m"), "", ""]);
}

/* ---------------------------------------------------------- solucionari -- */
const TRAS_TITOL = { spacing: { before: X.tw(5), after: X.tw(8) } };
const solucionariDe = D => privat => {
  const ll = D.llavor, nou = i => (D.nous && i === 3 ? "d) nou" : ["a) resolt", "b)", "c)", "d)"][i]);
  const [n0, n1, n2] = D.arrels, F = filesCorda(D.corda), cd = D.corda, E = (c) => e2(c);
  const ent = n => String(Math.floor(Math.sqrt(n)));
  const aa = D.amuntAvall;
  return [
  ...sol.titol(1),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Fita d'assoliment esperada: *AS* (Assolit Satisfactòriament). Calculadora disponible a tot l'examen.`,
    ll === null
      ? "*Com s'ha construït:* a cada exercici, l'apartat a) resolt com a model i tres apartats per fer, amb els ítems de la fitxa (_u1/fitxa.html_) i del seu solucionari. Cap pregunta de justificació oberta. Els apartats marcats «nou» no són a la fitxa; es van revisar el 30/9/2026 (el mateix tipus d'ítem que la fitxa, amb les xifres comprovades)."
      : `*Llavor:* ${ll}. L'examen s'ha generat amb aquesta llavor: amb la mateixa llavor surt exactament el mateix examen, i amb una altra, el mateix tipus d'exercicis amb xifres diferents. Les xifres no són les de la fitxa: les ha triat el programa i cap persona no les ha revisades. Llegeix aquest solucionari abans d'imprimir.`,
    "*Dues valoracions separades:* puntua per separat si la *decisió* és correcta i si el *càlcul* és correcte. Un error aritmètic no hauria de fer baixar la valoració de la decisió.",
  ]),

  sol.h3("1. Entre quins dos nombres enters cau — criteri 5.1"),
  ...sol.taula([19, 20, 31, 17, 13], [
    ["", "Número", "Surt", "Entre", "i"],
    ["a) resolt", `√${n0}`, arrelDec(n0), ent(n0), String(+ent(n0) + 1)],
    ["b)", `√${n1}`, arrelDec(n1), ent(n1), String(+ent(n1) + 1)],
    ["c)", `√${n2}`, arrelDec(n2), ent(n2), String(+ent(n2) + 1)],
    ["d)", "π", "3,1415926…", "3", "4"],
  ]),
  sol.p("*Error típic:* dir que √11 cau entre 10 i 12, confonent el nombre de dins de l'arrel amb el resultat. Si passa, torneu a la pàgina 2 de la fitxa i repetiu-la amb √5."),

  sol.h3("2. Marcar a la recta — criteri 5.1"),
  ...D.notesRecta.map((t, i) => sol.p(t, i === 0 ? TRAS_TITOL : {})),
  sol.p(ll === null ? "Els apartats b i d són nombres de l'exercici 1, ara com un punt a la recta. Si aquí fallen i a l'1 no, el que costa és passar del nombre al dibuix, no el càlcul."
                    : "Si aquí fallen i a l'exercici 1 no, el que costa és passar del nombre al dibuix, no el càlcul."),

  sol.h3("3. Arrodonir — criteri 5.1"),
  ...sol.taula([16, 24, 20, 20, 20], [
    ["", "Número", "0 decimals", "1 decimal", "2 decimals"],
    ...D.arrodonits.map((s, i) => [["a) resolt", "b)", "c)", "d)"][i], s, arrodoneix(s, 0), arrodoneix(s, 1), arrodoneix(s, 2)]),
  ]),
  sol.p("*Error típic:* tallar en comptes d'arrodonir (escriure 1,69 a l'apartat b, o 4,28 al c)."),
  ...(ll === null ? [sol.p("*Atenció* a l'apartat b: a 2 decimals és *1,70*, no *1,7*. El zero final hi ha de ser perquè indica la precisió amb què s'ha mesurat.")]
      : D.arrodonits.some(s => arrodoneix(s, 2).endsWith("0")) ? [sol.p("*Atenció:* si a 2 decimals surt un zero al final (com *1,70*), el zero hi ha de ser: indica la precisió amb què s'ha mesurat.")] : []),

  sol.h3("4. El nombre amb decimals que s'acaben — criteri 5.1"),
  sol.p(D.sencers.map((s, i) => `${["a) resolt:", "b)", "c)", "d)"][i]} *√${s.sq} = ${Math.sqrt(s.sq)}*`).join("  ·  "), TRAS_TITOL),
  sol.p("Tots quatre són arrels de quadrats perfectes. Si en falla més d'un, val la pena repassar la llista de quadrats perfectes (1, 4, 9, 16, 25, 36…) abans de continuar."),

  sol.h3("5. Quants decimals — criteri 1.1"),
  ...sol.taula([19, 51, 30], [
    ["", "Situació", "Resposta"],
    ...D.situacions.map((s, i) => [nou(i), s.nom, `*${s.resposta}* (${s.dec === 0 ? "cap decimal" : s.dec === 1 ? "1 decimal" : "2 decimals"})`]),
  ]),
  sol.p("Es valora *la tria*, no la xifra exacta. A l'apartat b, «1 m» també es dona per bo si ho justifica de paraula. Entre tots quatre hi ha les tres precisions: dos decimals (a i c), un (b) i cap (d)."),

  sol.h3(`6. La corda, a ${e2(cd.preu).replace(" €", "")} € el metre — criteri 8.3`),
  ...sol.taula([16, 20, 15, 18, 15, 16], [
    ["", "Necessites", "Costa", "Compres", "Pagues", "De més"],
    ...F.map((f, i) => [nou(i), `${coma(f.t / 10)} m`, E(f.cost), `${f.comprats} m`, E(f.pagues), E(f.demes)]),
  ]),
  sol.p(ll === null ? D.notaCorda
    : `A l'apartat a, ${coma(F[0].t / 10)} × ${e2(cd.preu).replace(" €", "")} = ${coma((F[0].t * cd.preu / 1000).toFixed(3).replace(/0+$/, "").replace(/\.$/, ""))}, que arrodonit són ${E(F[0].cost)}. Si ho refà sense arrodonir, el resultat pot canviar uns cèntims: totes dues respostes són bones.`),

  sol.h3("7. Amunt o avall — criteri 6.1"),
  ...sol.taula([14, 30, 22, 17, 17], [
    ["", "Situació", "Surt", "Amunt o avall", "Resposta"],
    [nou(0), aa[0].nom, aa[0].surt, aa[0].dir, aa[0].resp],
    ...aa.slice(1).map((s, i) => [nou(i + 1), s.nom, `${s.n} ÷ ${s.d} = ${divisio(s.n, s.d)}`, `*${s.dir}*`, s.resp]),
  ]),
  sol.p(D.nota7[0]),
  sol.p(D.nota7[1]),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1, 2, 3 i 4 → criteri *5.1*, passar d'una representació a una altra.",
    "Exercici 5 → criteri *1.1*, decidir en una situació real.",
    "Exercici 6 → criteri *8.3*, veure les conseqüències del propi arrodoniment.",
    "Exercici 7 → criteri *6.1*, decidir l'arrodoniment en situacions noves; és el criteri on l'alumnat pot lluir més (vegeu docs/MAPA-ADAPTACIO.md, apartat 8).",
  ]),
  sol.p("L'objectiu de l'examen *no és calcular bé*: és situar un nombre i decidir la precisió. Els errors de càlcul no haurien de fer baixar la valoració de la decisió."),
  ];
};

X.unitat({ unitat: 1, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }) });
})();
