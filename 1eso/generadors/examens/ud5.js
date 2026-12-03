#!/usr/bin/env node
/*
  1eso/generadors/examens/ud5.js · examen de la Unitat 5 (Decimals i arrel quadrada)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md.

      LLAVOR=1234 node 1eso/generadors/examens/ud5.js   →  el mateix, amb una llavor
      node 1eso/generadors/examens/ud5.js   →  1eso/docx/examen-ud5-alumnat.docx
                                                1eso/docx/examen-ud5-solucionari.docx

  D'on surt cada cosa:
  · L'ordre, el de l'examen del llibre del grup (activitat 8 de la unitat 5): el valor i l'ordre,
    arrodonir i truncar, sumar i restar, de fracció a decimal, l'arrel, un problema de diners i les
    rajoles. El valor i l'ordre van en dos exercicis (1 i 2), perquè cada exercici sigui d'un sol
    tipus: en surten vuit.
  · Els apartats a), b), c) i d), de les sis fitxes (fitxes/ud5*.html) i dels seus solucionaris.
    L'únic que no hi és (exercici 8, d) porta la marca «nou» al solucionari. Les regles trencades
    de les fitxes no són exercicis apart: són l'«error típic» dels apartats.
  · Fora, com a les fitxes: multiplicar i dividir decimals, les mil·lèsimes, els periòdics i
    aproximar arrels amb decimals (el pla validat el 29/9/2026).
  · Sense calculadora: la targeta «Decimals i arrels» i la de les taules al davant. Els decimals
    es calculen aquí en centèsimes enteres, i l'examen i el solucionari en surten: no poden
    discrepar. Fins a 9,99, amb dues xifres decimals; sumes i restes sense portar-ne; arrels fins
    al 100.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;

/* --------------------------------------------------- la calculadora, aquí -- */
const cal = (cond, msg) => { if (!cond) throw new Error("ud5.js: " + msg); };
const LET = ["a)", "b)", "c)", "d)"];
const xifres = c => [Math.floor(c / 100), Math.floor(c / 10) % 10, c % 10];
/** Les centèsimes com a decimal: 243 → «2,43»; 250 → «2,5»; amb x = 1 o 2, amb aquelles xifres. */
const dec = (c, x) => {
  const u = Math.floor(c / 100), r = c % 100;
  if (x === 2) return `${u},${String(r).padStart(2, "0")}`;
  if (x === 1) return `${u},${Math.floor(r / 10)}`;
  if (r === 0) return String(u);
  return `${u},${r % 10 === 0 ? r / 10 : String(r).padStart(2, "0")}`;
};
const dins = c => cal(c > 0 && c <= 999, `${dec(c)} surt del límit de 9,99`);

// Exercici 1 · el valor (fitxa 1): els blocs → el decimal
const nomBlocs = c => {
  const [u, d, q] = xifres(c), p = [];
  if (u) p.push(`${u} ${u === 1 ? "quadrat" : "quadrats"}`);
  if (d) p.push(`${d} ${d === 1 ? "columna" : "columnes"}`);
  if (q) p.push(`${q} ${q === 1 ? "quadret solt" : "quadrets solts"}`);
  return p.length > 1 ? p.slice(0, -1).join(", ") + " i " + p[p.length - 1] : p[0];
};

// Exercici 3 · arrodonir i truncar a les dècimes (fitxa 2)
const arrodonit = c => c - c % 10 + (c % 10 >= 5 ? 10 : 0);
const truncat = c => c - c % 10;

// Exercici 4 · sumar i restar (fitxa 3): [a, b, resta?], sense portar-ne
const res = ([a, b, r]) => (r ? a - b : a + b);
const opText = ([a, b, r], x) => `${dec(a, x)} ${r ? "−" : "+"} ${dec(b, x)}`;
const sensePortar = ([a, b, r]) => { const xa = xifres(a), xb = xifres(b); return r ? xa.every((v, i) => v >= xb[i]) : xa.every((v, i) => v + xb[i] <= 9); };

// Exercici 5 · de la fracció al decimal (fitxa 4)
const quadrets = ([n, d]) => { cal(100 % d === 0 && n < d, `${n}/${d} no fa quadrets sencers de 100`); return 100 / d * n; };

// Exercici 6 · l'arrel (fitxa 5): els tres primers exactes, el darrer entre dos nombres
const arrel = n => {
  cal(n >= 1 && n <= 100, `√${n} passa de la targeta`);
  const k = Math.floor(Math.sqrt(n));
  return k * k === n ? String(k) : `entre ${k} i ${k + 1}`;
};

// Exercici 7 · diners (fitxes 3 i 4)
const euros = c => `${dec(c, 2)} €`;
const de = s => /^[18],/.test(s) ? "d'" + s : "de " + s;                    // d'1,35 · d'8,20 · de 2,50 · de 0,75

// Exercici 8 · les rajoles (fitxa 6): [llarg en m, ample en dècimes de metre]
const files = ample10 => Math.ceil(ample10 / 10);
const metres = a10 => (a10 % 10 ? `${Math.floor(a10 / 10)},5 m` : `${a10 / 10} m`);

/* ------------------------------------------------------------ les dades -- */
function dadesFixes() {
  return {
    blocs: [243, 150, 304, 75],
    ordre: [[80, 75], [340, 304], [250, 245], [155, 150]],                 // [el gran, el petit]
    arr: [586, 678, 342, 255],
    ops: [[250, 135, false], [320, 145, false], [585, 230, true], [475, 150, true]],
    frac: [[1, 4], [1, 2], [3, 4], [1, 5]],
    arrels: [16, 49, 81, 20],
    diners: [["Un entrepà de 2,50 € i un suc d'1,35 €", 250, 135, false],
             ["Una llibreta d'1,20 € i un llapis de 0,75 €", 120, 75, false],
             ["Tens 5,85 € i gastes 2,30 €", 585, 230, true],
             ["Tens 4,75 € i gastes 1,50 €", 475, 150, true]],
    raj: [[5, 35], [4, 25], [6, 40], [3, 45]],                              // el darrer és nou
    nous: true,
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = { nous: false };
  const d9 = () => r.int(1, 9);
  // 1. blocs: tres xifres, sense quadrets solts, sense columnes, sense quadrats
  D.blocs = [d9() * 100 + d9() * 10 + d9(), d9() * 100 + d9() * 10, d9() * 100 + d9(), d9() * 10 + d9()];
  // 2. l'ordre: el més gran té més xifres (0,8 / 0,75 · 3,4 / 3,04 · 2,5 / 2,45 · 1,55 / 1,5)
  const x = r.int(2, 9), u1 = r.int(1, 8), x1 = d9(), u2 = r.int(1, 8), x2 = r.int(2, 9), y2 = r.int(5, 9), u3 = r.int(1, 8), x3 = d9(), q3 = d9();
  D.ordre = [[10 * x, 10 * (x - 1) + r.int(5, 9)], [100 * u1 + 10 * x1, 100 * u1 + d9()],
             [100 * u2 + 10 * x2, 100 * u2 + 10 * (x2 - 1) + y2], [100 * u3 + 10 * x3 + q3, 100 * u3 + 10 * x3]];
  // 3. arrodonir: tres amb xifra de centèsimes qualsevol (dos amunt, un avall) i un just al 5
  const ar = q => { const u = r.int(1, 8); return u * 100 + d9() * 10 + q; };
  D.arr = [ar(r.int(6, 9)), ar(r.int(6, 9)), ar(r.int(1, 4)), ar(5)];
  // 4. sumar i restar sense portar-ne; el primer té zero final (2,5 + 1,35)
  const suma = zero => { const ua = r.int(1, 6), ub = r.int(0, Math.min(3, 9 - ua)), da = r.int(1, 8), db = r.int(1, 9 - da),
                         qa = zero ? 0 : r.int(0, 5), qb = r.int(1, 9 - qa);
    return [ua * 100 + da * 10 + qa, ub * 100 + db * 10 + qb, false]; };
  const dif = () => { for (let t = 0; t < 500; t++) { const ua = r.int(2, 9), ub = r.int(0, ua), da = r.int(1, 9), db = r.int(0, da), qa = r.int(0, 9), qb = r.int(0, qa);
    const o = [ua * 100 + da * 10 + qa, ub * 100 + db * 10 + qb, true]; if (o[0] > o[1]) return o; } throw new Error("ud5.js: cap resta"); };
  D.ops = [suma(true), suma(false), dif(), dif()];
  // 5. de la fracció al decimal: el de baix és 2, 4 o 5
  D.frac = r.mostra([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]], 4);
  // 6. l'arrel: tres quadrats i un nombre que no ho és
  D.arrels = [...r.mostra([4, 9, 16, 25, 36, 49, 64, 81, 100], 3), r.tria([5, 10, 15, 20, 30, 40, 50, 60, 70, 90])];
  // 7. diners: dues sumes i dues restes
  const s1 = suma(false), s2 = suma(false);
  const [n1, n2] = r.mostra([["Un entrepà", "un suc"], ["Una llibreta", "un llapis"], ["Un bocata", "una fruita"], ["Un quadern", "un bolígraf"]], 2);
  const ds = [dif(), dif()];
  D.diners = [[`${n1[0]} ${de(dec(s1[0], 2))} € i ${n1[1]} ${de(dec(s1[1], 2))} €`, s1[0], s1[1], false],
              [`${n2[0]} ${de(dec(s2[0], 2))} € i ${n2[1]} ${de(dec(s2[1], 2))} €`, s2[0], s2[1], false],
              [`Tens ${dec(ds[0][0], 2)} € i gastes ${dec(ds[0][1], 2)} €`, ds[0][0], ds[0][1], true],
              [`Tens ${dec(ds[1][0], 2)} € i gastes ${dec(ds[1][1], 2)} €`, ds[1][0], ds[1][1], true]];
  // 8. les rajoles: tres que acaben en mig metre i una amb metres sencers
  const rj = a => [r.int(3, 9), a];
  D.raj = [rj(r.tria([15, 25, 35, 45])), rj(r.tria([15, 25, 35, 45])), rj(r.tria([20, 30, 40])), rj(r.tria([15, 25, 35, 45]))];
  return D;
}

/* ------------------------------------------------------------ l'alumnat -- */
const alumnatDe = D => {
  const BLOCS = D.blocs, ORDRE = D.ordre, ARR = D.arr, OPS = D.ops, FRAC = D.frac, ARRELS = D.arrels, DINERS = D.diners, RAJ = D.raj;
  BLOCS.forEach(dins);
  ORDRE.forEach(([g, p]) => { dins(g); dins(p); cal(g > p, `${dec(g)} no és més gran que ${dec(p)}`); });
  ARR.forEach(c => { dins(c); cal(c % 10 !== 0 && arrodonit(c) < 1000, `${dec(c)} no es pot arrodonir aquí`); });
  OPS.forEach(o => { cal(sensePortar(o), `${dec(o[0])} i ${dec(o[1])} porten`); dins(res(o)); });
  DINERS.forEach(([t, a, b, r]) => {
    cal(t.includes(dec(a, 2)) && t.includes(dec(b, 2)), `la frase «${t}» no porta ${dec(a, 2)} i ${dec(b, 2)}`);
    dins(res([a, b, r]));
  });
  RAJ.forEach(([l, a]) => cal(l <= 10 && files(a) <= 10, `${l} m per ${a / 10} m surt de la targeta`));
  return [
  ...X.exercici(1, "Escriu el decimal de cada dibuix de blocs.", {}, [
    X.context("El quadrat de 100 és 1. La columna és 0,1. El quadret solt és 0,01."),
    X.taulaResposta([10, 55, 35], ["", "Els blocs", "El decimal"], BLOCS.map((c, i) =>
      [LET[i], dada(nomBlocs(c)), i === 0 ? ms(dec(c)) : ""])),
  ]),

  ...X.exercici(2, "Escriu quin és el més gran.", { mateixaPagina: true }, [
    X.context("Escriu els dos amb dues xifres després de la coma: 0,8 és 0,80."),
    X.taulaResposta([10, 50, 40], ["", "Els dos decimals", "El més gran"], ORDRE.map(([g, p], i) => {
      const parella = i % 2 === 0 ? [g, p] : [p, g];
      return [LET[i], dada(`${dec(parella[0])} i ${dec(parella[1])}`), i === 0 ? ms(dec(g)) : ""];
    })),
  ]),

  ...X.exercici(3, "Arrodoneix i trunca a les dècimes.", {}, [
    X.context("Arrodonir: mira les centèsimes; 5 o més, amunt. Truncar: tallar i prou."),
    X.taulaResposta([10, 30, 30, 30], ["", "El decimal", "Arrodonit", "Truncat"], ARR.map((c, i) =>
      [LET[i], dada(dec(c)), i === 0 ? ms(dec(arrodonit(c), 1)) : "", i === 0 ? ms(dec(truncat(c), 1)) : ""])),
  ]),

  ...X.exercici(4, "Fes la suma o la resta amb la coma sota la coma.", { mateixaPagina: true }, [
    X.context("Si un nombre té una sola xifra després de la coma, afegeix un 0: 2,5 és 2,50."),
    X.taulaResposta([10, 45, 45], ["", "L'operació", "El resultat"], OPS.map((o, i) =>
      [LET[i], dada(opText(o)), i === 0 ? ms(`${opText(o, 2)} = ${dec(res(o), 2)}`) : ""])),
  ]),

  ...X.exercici(5, "Escriu el decimal de cada fracció.", {}, [
    X.context("Pensa en el quadrat de 100. Mira la targeta."),
    X.taulaResposta([10, 45, 45], ["", "La fracció", "El decimal"], FRAC.map((f, i) =>
      [LET[i], dada(`{${f[0]}/${f[1]}}`), i === 0 ? ms(dec(quadrets(f))) : ""])),
  ]),

  ...X.exercici(6, "Escriu l'arrel. Si no és a la targeta, escriu entre quins dos nombres és.", { mateixaPagina: true }, [
    X.context(`L'arrel és el costat del quadrat: √${ARRELS[0]} = ${Math.sqrt(ARRELS[0])}, perquè ${Math.sqrt(ARRELS[0])} · ${Math.sqrt(ARRELS[0])} = ${ARRELS[0]}.`),
    X.taulaResposta([10, 45, 45], ["", "L'arrel", "La resposta"], ARRELS.map((n, i) =>
      [LET[i], dada(`√${n}`), i === 0 ? ms(arrel(n)) : ""])),
  ]),

  ...X.exercici(7, "Quants diners són? Fes-ho amb la coma sota la coma.", {}, [
    X.context("Pagar dues coses és sumar. Gastar és restar."),
    X.taulaResposta([10, 55, 35], ["", "La situació", "Els diners"], DINERS.map(([t, a, b, r], i) =>
      [LET[i], dada(t), i === 0 ? ms(euros(res([a, b, r]))) : ""])),
  ]),

  ...X.exercici(8, "Quantes rajoles d'1 metre calen per fer el terra?", { mateixaPagina: true }, [
    X.context("Files per columnes. Si falta mig metre, cal una fila més de rajoles: es retallen."),
    X.taulaResposta([10, 45, 45], ["", "L'habitació", "Les rajoles"], RAJ.map(([l, a], i) =>
      [LET[i], dada(`${l} m per ${metres(a)}`), i === 0 ? ms(`${l} · ${files(a)} = ${l * files(a)} rajoles`) : ""])),
  ]),
  ];
};

/* ---------------------------------------------------------- solucionari -- */
const TRAS = { spacing: { before: X.tw(5), after: X.tw(8) } };
const resta = (c, f) => c.slice(1).map((x, i) => f(x, LET[i + 1])).join("; ");

const solucionariDe = D => privat => {
  const BLOCS = D.blocs, ORDRE = D.ordre, ARR = D.arr, OPS = D.ops, FRAC = D.frac, ARRELS = D.arrels, DINERS = D.diners, RAJ = D.raj;
  const nou = D.nous;
  const [cu, , cq] = xifres(BLOCS[2]);
  const b2 = ARR[1];
  const a0 = dec(OPS[0][0]).replace(",", ""), b0 = dec(OPS[0][1]).replace(",", ""), mal = Number(a0) + Number(b0);
  const malTxt = `${Math.floor(mal / 100)},${String(mal % 100).padStart(2, "0")}`;
  const k = Math.floor(Math.sqrt(ARRELS[3]));
  const mitat = String(ARRELS[0] / 2).replace(".", ",");
  return [
  ...sol.titol(5),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Sense calculadora: la *targeta «Decimals i arrels»* i la *targeta de les taules* són al davant tota l'estona.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* en l'ordre de l'examen del llibre del grup (el valor i l'ordre, arrodonir i truncar, sumar i restar, de fracció a decimal, l'arrel, un problema de diners i les rajoles). El valor i l'ordre van en dos exercicis, perquè cada exercici sigui d'un sol tipus. A cada exercici, l'apartat a) resolt com a model i tres per fer, amb els ítems de les sis fitxes de la unitat." + (nou ? " L'únic apartat marcat «nou» és el 8 d), revisat el 30/9/2026." : ""),
    "*Queda fora, com a les fitxes:* multiplicar i dividir decimals, les mil·lèsimes, els decimals periòdics i aproximar una arrel amb decimals.",
    "*Si cal, en dues sessions:* els exercicis 1 a 4 (els decimals) i els 5 a 8 (fraccions, arrels i problemes).",
    "*Es pot dibuixar:* blocs, una recta o un quadrat de 100 al marge és una estratègia bona, no un error.",
  ]),

  sol.h3("1. El decimal dels blocs"),
  sol.p(`${resta(BLOCS, (c, l) => `${l} *${dec(c)}*`)}. *Error típic:* llegir els blocs sense coma, com a la unitat 1 (${BLOCS[2]}), o girar les columnes i els quadrets (${cu},${cq} per ${dec(BLOCS[2])}).`, TRAS),

  sol.h3("2. El més gran"),
  sol.p(`${resta(ORDRE, ([g], l) => `${l} *${dec(g)}*`)}. *Error típic:* triar el que té més xifres (${dec(ORDRE[0][1])} davant de ${dec(ORDRE[0][0])}). És la regla trencada de la fitxa 1. L'apartat d) va a l'inrevés a posta: el més gran té més xifres.`, TRAS),

  sol.h3("3. Arrodonir i truncar"),
  sol.p(`${resta(ARR, (c, l) => `${l} ${dec(c)}: arrodonit *${dec(arrodonit(c), 1)}*, truncat *${dec(truncat(c), 1)}*`)}. *Error típic:* arrodonir sempre avall, que és truncar (${dec(b2)} → ${dec(truncat(b2), 1)}). És la regla trencada de la fitxa 2. A la c) tots dos donen el mateix; la d) és just a la ratlla del mig i va amunt.`, TRAS),

  sol.h3("4. Sumar i restar"),
  sol.p(`${resta(OPS, (o, l) => `${l} ${opText(o, 2)} = *${dec(res(o), 2)}*`)}. *Error típic:* posar les xifres a la dreta, sense mirar la coma (${dec(OPS[0][0])} + ${dec(OPS[0][1])} = ${malTxt}). És la regla trencada de la fitxa 3. Cap operació no porta.`, TRAS),

  sol.h3("5. De la fracció al decimal"),
  sol.p(`${resta(FRAC, (f, l) => `${l} ${f[0]}/${f[1]} són ${quadrets(f)} quadrets de 100: *${dec(quadrets(f))}*`)}. *Error típic:* posar el de baix després de la coma (${FRAC[0][0]}/${FRAC[0][1]} = 0,${FRAC[0][1]}). És la regla trencada de la fitxa 4.`, TRAS),

  sol.h3("6. L'arrel"),
  sol.p(`${resta(ARRELS, (n, l) => `${l} √${n}: *${arrel(n)}*`)}. *Error típic:* l'arrel com la meitat (√${ARRELS[0]} = ${mitat}). És la regla trencada de la fitxa 5. La d) no és a la targeta: ${ARRELS[3]} és entre ${k * k} i ${(k + 1) * (k + 1)}.`, TRAS),

  sol.h3("7. Els diners"),
  sol.p(`${resta(DINERS, ([, a, b, r], l) => `${l} ${dec(a, 2)} ${r ? "−" : "+"} ${dec(b, 2)} = *${euros(res([a, b, r]))}*`)}. Són els casos de la fitxa 3. Els preus ja porten dues xifres després de la coma.`, TRAS),

  sol.h3(nou ? "8. Les rajoles · la d, nova" : "8. Les rajoles"),
  sol.p(`${resta(RAJ, ([l_, a], l) => `${l} ${files(a)} files: ${l_} · ${files(a)} = *${l_ * files(a)} rajoles*`)}. Quan l'amplada acaba en mig metre, cal una fila més de rajoles d'1 metre, que es retallen: es compta cap amunt.` + (nou ? " Les tres primeres són de la fitxa 6. La d) és nova (3 m per 4,5 m), revisada el 30/9/2026." : ""), TRAS),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1 i 2 → escriu el decimal dels blocs i compara dos decimals, igualant les xifres.",
    "Exercici 3 → arrodoneix i trunca a les dècimes.",
    "Exercici 4 → suma i resta decimals amb la coma sota la coma, sense portar-ne.",
    "Exercici 5 → passa una fracció de denominador 2, 4 o 5 a decimal.",
    "Exercici 6 → diu l'arrel d'un quadrat de la targeta, i entre quins dos nombres és una arrel que no és exacta.",
    "Exercicis 7 i 8 → fa servir els decimals en una situació de debò: preus i rajoles.",
  ]),
  sol.p("Els criteris de la SA del grup (5.1, 7.1 i 8.1) són de referència: l'avaluació es fa amb els criteris del PI. Una explicació oral registrada en el moment, o el codi d'una tasca tancada de la caixa d'eines, valen igual que l'examen escrit."),
  ];
};

X.unitat({
  unitat: 5, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }),
  materia: "Matemàtiques",
  creador: "Matemàtiques",
  avis: { text: "Pots fer servir les dues targetes a tot l'examen: la de les taules i la dels decimals i les arrels.", icona: "targeta" },
});
})();
