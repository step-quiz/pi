#!/usr/bin/env node
/*
  1eso/generadors/examens/ud7.js · examen de la Unitat 7 (Llenguatge algebraic i patrons)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md.

      LLAVOR=1234 node 1eso/generadors/examens/ud7.js   →  el mateix, amb una llavor
      node 1eso/generadors/examens/ud7.js   →  1eso/docx/examen-ud7-alumnat.docx
                                                1eso/docx/examen-ud7-solucionari.docx

  D'on surt cada cosa:
  · L'ordre, el de les fitxes de la unitat: els patrons (el nombre següent i quant creix), la regla
    (la figura 10 i escriure-la), els símbols (traduir i calcular) i els gràfics de barres. La
    programació no porta examen; el llibre, a la UD8, sí.
  · Els apartats a), b), c) i d), de les fitxes (fitxes/ud7*.html) i dels seus solucionaris. L'únic
    que no hi és (exercici 2, d) porta la marca «nou» al solucionari. Les regles trencades de les
    fitxes són l'«error típic» dels apartats.
  · Sempre amb el punt (2 · n), sense equacions, i només gràfics de barres (el pla validat el
    29/9/2026). La targeta «Patrons i símbols» i la de les taules, al davant.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;
const { AlignmentType } = X.docx;

const cal = (cond, msg) => { if (!cond) throw new Error("ud7.js: " + msg); };
const LET = ["a)", "b)", "c)", "d)"];

/* ------------------------------------------------------------ les dades -- */
const pas = s => s[1] - s[0];
const signe = d => (d > 0 ? `+ ${d}` : `− ${-d}`);
// [a, b]: la regla a · n + b
const regla = ([a, b]) => (a === 1 ? "n" : `${a} · n`) + (b ? ` + ${b}` : "");
const figura = ([a, b], n) => a * n + b;

function dadesFixes() {
  return {
    SEGUENT: [[3, 5, 7, 9], [4, 8, 12, 16], [6, 11, 16, 21], [80, 72, 64, 56]],
    CREIX: [[2, 5, 8, 11], [10, 20, 30, 40], [7, 9, 11, 13], [50, 45, 40, 35]],      // el d és nou
    REGLES: [[2, 0], [3, 1], [1, 5], [5, 0]],
    ESCRIU: [[[3, 5, 7, 9], [2, 1]], [[4, 8, 12, 16], [4, 0]], [[6, 7, 8, 9], [1, 5]], [[5, 8, 11, 14], [3, 2]]],
    SIMBOLS: [["El triple d'un nombre", "3 · n"], ["Un nombre menys 7", "n − 7"],
              ["La meitat d'un nombre", "n : 2"], ["El següent d'un nombre", "n + 1"]],
    CALCULA: [["3 · n", n => 3 * n], ["n + 12", n => n + 12], ["2 · n + 5", n => 2 * n + 5], ["10 · n", n => 10 * n]],
    N: 4,
    INSTITUT: [["A peu", 12], ["Bus", 8], ["Bici", 6], ["Cotxe", 4]],
    DIFS: [["A peu", "Bus"], ["Bus", "Cotxe"], ["Bici", "Cotxe"], ["A peu", "Cotxe"]],
    nous: true,
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = { nous: false };
  const seq = (s, p) => [0, 1, 2, 3].map(i => s + p * i);
  // 1. el nombre següent: tres que creixen i una que decreix
  D.SEGUENT = [seq(r.int(2, 9), r.int(2, 4)), seq(r.int(2, 9), r.int(4, 6)), seq(r.int(2, 9), r.int(5, 9)), seq(r.int(60, 90), -r.int(3, 9))];
  // 2. quant creix: tres que creixen (amb passos diferents) i una que decreix
  const [p1, p2, p3] = r.mostra([2, 3, 4, 5, 6, 7, 9, 10], 3);
  D.CREIX = [seq(r.int(1, 9), p1), seq(r.int(5, 15), p2), seq(r.int(2, 12), p3), seq(r.int(45, 90), -r.int(3, 9))];
  // 3. la figura 10: 2·n, a·n + b, n + b, a·n
  const [a0, a1] = r.mostra([2, 3, 4, 5, 6], 2);
  D.REGLES = [[a0, 0], [a1, r.int(1, 4)], [1, r.int(2, 9)], [r.int(7, 9), 0]];
  // 4. escriure la regla: una sense part fixa, i les altres amb part fixa; mai repetides
  const [e0, e1, e2, e3] = r.mostra([2, 3, 4, 5], 4);
  D.ESCRIU = [[e0, 0], [e1, r.int(1, 4)], [1, r.int(2, 8)], [e3, r.int(1, 5)]].map(R => [seq(figura(R, 1), R[0]), R]);
  // 5. els símbols, de la targeta
  const k = r.int(2, 9), k2 = r.int(2, 9);
  D.SIMBOLS = r.mostra([["El doble d'un nombre", "2 · n"], ["El triple d'un nombre", "3 · n"], ["El quàdruple d'un nombre", "4 · n"],
    [`Un nombre menys ${k}`, `n − ${k}`], [`Un nombre més ${k2}`, `n + ${k2}`], ["La meitat d'un nombre", "n : 2"], ["El següent d'un nombre", "n + 1"]], 4);
  // 6. calcula, amb una n petita
  const [c0, c1] = r.mostra([2, 3, 4, 5], 2), b1 = r.int(3, 15), b2 = r.int(1, 9), c3 = r.tria([6, 7, 8, 9, 10]);
  D.CALCULA = [[`${c0} · n`, n => c0 * n], [`n + ${b1}`, n => n + b1], [`${c1} · n + ${b2}`, n => c1 * n + b2], [`${c3} · n`, n => c3 * n]];
  D.N = r.int(3, 6);
  // 7. el gràfic de barres: com vénen a l'institut, amb quatre valors diferents
  const et = r.mescla(["A peu", "Bus", "Bici", "Cotxe"]), v = r.mostra([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], 4);
  D.INSTITUT = et.map((t, i) => [t, v[i]]);
  // 8. quants més: parelles de barres, la més alta primer
  const ord = D.INSTITUT.slice().sort((x, y) => y[1] - x[1]).map(x => x[0]);
  D.DIFS = r.mostra([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], 4).map(([i, j]) => [ord[i], ord[j]]);
  return D;
}

/* ------------------------------------------------------ el gràfic de barres -- */
const graficSvg = INSTITUT => {
  const m = 14, x0 = 44, y0 = 220, amp = 70, max = Math.max(12, 2 * Math.ceil(Math.max(...INSTITUT.map(x => x[1])) / 2));
  let s = "";
  for (let v = 0; v <= max; v += 2) {
    s += `<line x1="${x0}" y1="${y0 - v * m}" x2="${x0 + INSTITUT.length * amp}" y2="${y0 - v * m}" stroke="#8A8A8A" stroke-width="1"/>`;
    s += `<text x="${x0 - 8}" y="${y0 - v * m + 5}" font-size="14" text-anchor="end" fill="#333">${v}</text>`;
  }
  s += `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - max * m - 6}" stroke="#333" stroke-width="2.5"/>`;
  s += `<line x1="${x0}" y1="${y0}" x2="${x0 + INSTITUT.length * amp}" y2="${y0}" stroke="#333" stroke-width="2.5"/>`;
  INSTITUT.forEach(([et, v], i) => {
    const x = x0 + i * amp + (amp - m) / 2;
    for (let k = 0; k < v; k++) s += `<rect x="${x}" y="${y0 - (k + 1) * m}" width="${m}" height="${m}" fill="#D4D4D4" stroke="#333" stroke-width="1.4"/>`;
    s += `<text x="${x0 + i * amp + amp / 2}" y="${y0 + 22}" font-size="15" font-weight="700" text-anchor="middle" fill="#000">${et}</text>`;
  });
  return X.SVG(`0 0 ${x0 + INSTITUT.length * amp + 10} ${y0 + 32}`, x0 + INSTITUT.length * amp + 10, y0 + 32, s);
};
// L'amplada i l'alçada, a la proporció del dibuix (334 per 252).
const grafic = (cm, INSTITUT) => () => X.par(X.imatge("grafic_institut", cm, Math.round(cm * 252 / 334 * 10) / 10,
  "Gràfic de barres, com venim a l'institut: " + INSTITUT.map(([t, v]) => `${t.toLowerCase()} ${v}`).join(", ")), { alignment: AlignmentType.CENTER });

/* ------------------------------------------------------------ l'alumnat -- */
const alumnatDe = D => {
  const { SEGUENT, CREIX, REGLES, ESCRIU, SIMBOLS, CALCULA, N, INSTITUT, DIFS } = D;
  const valor = et => INSTITUT.find(x => x[0] === et)[1];
  X.registra("grafic_institut", graficSvg(INSTITUT));
  REGLES.forEach(r => cal(figura(r, 10) <= 999 && r[0] <= 10, `${regla(r)} surt de la targeta`));
  return [
  ...X.exercici(1, "Escriu el nombre següent del patró.", {}, [
    X.context("Mira quant creix cada vegada."),
    X.taulaResposta([10, 50, 40], ["", "El patró", "El següent"], SEGUENT.map((s, i) =>
      [LET[i], dada(s.join(", ")), i === 0 ? ms(String(s[3] + pas(s))) : ""])),
  ]),

  ...X.exercici(2, "Quant creix o decreix cada vegada?", { mateixaPagina: true }, [
    X.context("Escriu + 3 si se suma 3, o − 3 si es resta 3."),
    X.taulaResposta([10, 50, 40], ["", "El patró", "Cada vegada"], CREIX.map((s, i) =>
      [LET[i], dada(s.join(", ")), i === 0 ? ms(signe(pas(s))) : ""])),
  ]),

  ...X.exercici(3, "Fes servir la regla. Quants quadrets té la figura 10?", {}, [
    X.context("Posa el 10 on hi ha la n. Primer multiplica, després suma."),
    X.taulaResposta([10, 40, 50], ["", "La regla", "La figura 10"], REGLES.map((r, i) =>
      [LET[i], dada(regla(r)), i === 0 ? ms(`${regla(r).replace("n", "10")} = ${figura(r, 10)}`) : ""])),
  ]),

  ...X.exercici(4, "Escriu la regla del patró.", { mateixaPagina: true }, [
    X.context("El que creix va davant de la n. El que és fix va al final. Comprova la regla amb la figura 1."),
    X.taulaResposta([10, 50, 40], ["", "El patró", "La regla"], ESCRIU.map(([s, r], i) =>
      [LET[i], dada(s.join(", ")), i === 0 ? ms(regla(r)) : ""])),
  ]),

  ...X.exercici(5, "Escriu el símbol. Fes servir la lletra n.", {}, [
    X.context("Mira la targeta. El punt vol dir multiplicar."),
    X.taulaResposta([10, 55, 35], ["", "La frase", "El símbol"], SIMBOLS.map(([f, s], i) =>
      [LET[i], dada(f), i === 0 ? ms(s) : ""])),
  ]),

  ...X.exercici(6, `Calcula. La n val ${N}.`, { mateixaPagina: true }, [
    X.context(`Posa el ${N} on hi ha la n.`),
    X.taulaResposta([10, 40, 50], ["", "El símbol", "El càlcul"], CALCULA.map(([s, fn], i) =>
      [LET[i], dada(s), i === 0 ? ms(`${s.replace("n", String(N))} = ${fn(N)}`) : ""])),
  ]),

  ...X.exercici(7, "Mira el gràfic. Quants alumnes venen de cada manera?", {}, [
    X.context("Com venim a l'institut. Cada quadret és una persona."),
    grafic(13, INSTITUT),
    X.taulaResposta([10, 50, 40], ["", "Com venen", "Quants alumnes"], INSTITUT.map(([et, v], i) =>
      [LET[i], dada(et), i === 0 ? ms(String(v)) : ""])),
  ]),

  ...X.exercici(8, "Quants alumnes més? Mira el gràfic.", {}, [
    X.context("Resta els dos nombres."),
    grafic(10, INSTITUT),
    X.taulaResposta([10, 50, 40], ["", "Les dues barres", "Quants més"], DIFS.map(([a, b], i) =>
      [LET[i], dada(`${a} i ${b.toLowerCase()}`), i === 0 ? ms(`${valor(a)} − ${valor(b)} = ${valor(a) - valor(b)}`) : ""])),
  ]),
];
};

/* ---------------------------------------------------------- solucionari -- */
const TRAS = { spacing: { before: X.tw(5), after: X.tw(8) } };
const resta = (c, f) => c.slice(1).map((x, i) => f(x, LET[i + 1])).join("; ");

const solucionariDe = D => privat => {
  const { SEGUENT, CREIX, REGLES, ESCRIU, SIMBOLS, CALCULA, N, INSTITUT, DIFS } = D;
  const valor = et => INSTITUT.find(x => x[0] === et)[1];
  const nou = D.nous;
  const EF = nou ? ESCRIU[3] : ESCRIU.find(([, r]) => r[1] > 0), C0 = CALCULA[0];
  return [
  ...sol.titol(7),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Sense calculadora: la *targeta «Patrons i símbols»* i la *targeta de les taules* són al davant tota l'estona.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* en l'ordre de les fitxes de la unitat (els patrons, la regla, els símbols i els gràfics), dos exercicis per part. A cada exercici, l'apartat a) resolt com a model i tres per fer, amb els ítems de les fitxes i del llibre." + (nou ? " L'únic apartat marcat «nou» és el 2 d), revisat el 30/9/2026." : ""),
    "*Queda fora, com a les fitxes:* les equacions, Fibonacci, els gràfics de línia i els termes com n². El producte s'escriu sempre amb el punt: 2 · n.",
    "*Si cal, en dues sessions:* els exercicis 1 a 4 (els patrons) i els 5 a 8 (els símbols i els gràfics).",
  ]),
  sol.h3("1. El nombre següent"),
  sol.p(`${resta(SEGUENT, (s, l) => `${l} *${s[3] + pas(s)}*`)}. *Error típic:* multiplicar per 2 en lloc de sumar sempre el mateix, com en Pau de la fitxa 1.`, TRAS),
  sol.h3(nou ? "2. Quant creix · la d, nova" : "2. Quant creix"),
  sol.p(`${resta(CREIX, (s, l) => `${l} *${signe(pas(s))}*`)}.` + (nou ? " La d) és nova (decreix de 5 en 5), revisada el 30/9/2026: com la d) de l'exercici 1, que també baixa." : " La d) baixa, com la d) de l'exercici 1."), TRAS),
  sol.h3("3. La figura 10"),
  sol.p(`${resta(REGLES, (r, l) => `${l} ${regla(r).replace("n", "10")} = *${figura(r, 10)}*`)}. *Error típic:* sumar abans de multiplicar.`, TRAS),
  sol.h3("4. La regla"),
  sol.p(`${resta(ESCRIU, ([, r], l) => `${l} *${regla(r)}*`)}. *Error típic:* oblidar la part fixa (${regla([EF[1][0], 0])} per a ${EF[0].join(", ")}), com la Ivet de la fitxa 2: la regla es comprova amb la figura 1.`, TRAS),
  sol.h3("5. El símbol"),
  sol.p(`${resta(SIMBOLS, ([, s], l) => `${l} *${s}*`)}. ` + (nou ? "Són els casos del llibre." : "Són frases de la targeta."), TRAS),
  sol.h3("6. Calcula"),
  sol.p(`${resta(CALCULA, ([s, fn], l) => `${l} ${s.replace("n", String(N))} = *${fn(N)}*`)}. *Error típic:* posar el nombre al costat (${C0[0]} amb n = ${N}, ${C0[0].split(" ")[0]}${N}), com la Zoe de la fitxa 3.`, TRAS),
  sol.h3("7. El gràfic"),
  sol.p(`${resta(INSTITUT, ([et, v], l) => `${l} ${et}: *${v}*`)}. ` + (nou ? "És l'enquesta del llibre. " : "És una enquesta com la del llibre. ") + "*Error típic:* llegir la ratlla de sobre o la de sota.", TRAS),
  sol.h3("8. Quants més"),
  sol.p(`${resta(DIFS, ([a, b], l) => `${l} ${valor(a)} − ${valor(b)} = *${valor(a) - valor(b)}*`)}.`, TRAS),
  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercicis 1 i 2 → continua un patró i diu quant creix.",
    "Exercicis 3 i 4 → fa servir una regla i l'escriu, amb la part fixa.",
    "Exercicis 5 i 6 → escriu una frase amb símbols i la calcula per a un valor.",
    "Exercicis 7 i 8 → llegeix un gràfic de barres i compara dues barres.",
  ]),
  sol.p("Els criteris de la SA del grup (2.1, 3.1, 4.1, 5.1 i 7.2) són de referència: l'avaluació es fa amb els criteris del PI. Una explicació oral registrada en el moment, «El meu patró» o el codi d'una tasca tancada de la caixa d'eines valen igual que l'examen escrit."),
];
};

X.unitat({
  unitat: 7, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }),
  materia: "Matemàtiques",
  creador: "Matemàtiques",
  avis: { text: "Pots fer servir les dues targetes a tot l'examen: la de les taules i la dels patrons i els símbols.", icona: "targeta" },
});
})();
