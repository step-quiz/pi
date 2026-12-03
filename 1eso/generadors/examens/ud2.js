#!/usr/bin/env node
/*
  1eso/generadors/examens/ud2.js · examen de la Unitat 2 (Divisibilitat)
  ---------------------------------------------------------------------------
  Només hi ha el contingut: la maquinària és a comu/examens/nucli.js i les
  regles, a comu/docs/EXAMENS-DOCX.md.

      LLAVOR=1234 node 1eso/generadors/examens/ud2.js   →  el mateix, amb una llavor
      node 1eso/generadors/examens/ud2.js   →  1eso/docx/examen-ud2-alumnat.docx
                                                1eso/docx/examen-ud2-solucionari.docx

  D'on surt cada cosa:
  · L'ordre, dels vuit exercicis de l'examen de la unitat 2 del grup (múltiples,
    caixes i boles, divisibilitat, criteris, arbres, primers). El carnet
    d'identitat del grup es treballa a la fitxa de repàs, i no hi és.
  · Els apartats a), b), c) i d), de les cinc fitxes de la unitat (fitxes/ud2*.html)
    i dels seus solucionaris. L'únic que no hi és (exercici 8, d) porta la marca
    «nou» al solucionari.
  · Sense calculadora: l'avís és el de la targeta de les taules. Totes les
    multiplicacions són de la targeta, i cap nombre passa de 999.
*/
"use strict";
(function () {
const EN_NODE = typeof module !== "undefined" && !!module.exports;
const X = EN_NODE ? require("../../../comu/examens/nucli") : window.ExamenNucli;
const { dada, ms, sol } = X;

const cal = (cond, msg) => { if (!cond) throw new Error("ud2.js: " + msg); };
const llista = v => v.length < 2 ? v.join("") : v.slice(0, -1).join(", ") + " i " + v[v.length - 1];
const LL = ["b)", "c)", "d)"];
const rang = a => a === 1 ? "De l'1 al 10" : a === 11 ? "De l'11 al 20" : `Del ${a} al ${a + 9}`;
const divisors = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const parelles = n => divisors(n).filter(i => i * i <= n).map(i => `${i} · ${n / i}`).join(", ");
const factors = n => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
const sumaDigits = n => String(n).split("").map(Number);
const truc3 = n => { const d = sumaDigits(n), s = d.reduce((a, b) => a + b, 0); return `${s % 3 === 0 ? "Sí" : "No"} (${d.join(" + ")} = ${s})`; };
const sn = b => b ? "Sí" : "No";

/* ------------------------------------------------------------ les dades -- */
function dadesFixes() {
  return {
    mult: [10, 9, 8, 7],
    files: [[37, 7], [20, 4], [23, 9], [20, 6]],
    igualtat: [[30, 9], [20, 5], [45, 6], [56, 7]],
    trucs: [160, 945, 42, 550],
    divs: [20, 18, 16, 15],
    primers: [9, 7, 15, 11],
    fact: [12, 18, 20, 45],
    garbell: [1, 11, 21, 31],
    nous: true,
  };
}

/* ATENCIÓ: l'ordre de les crides a r no es pot canviar (EXAMENS-DOCX.md, §1b). */
function dadesAleatories(r) {
  const D = { nous: false };
  const fins = (gen, ok) => { for (let t = 0; t < 500; t++) { const x = gen(); if (ok(x)) return x; } throw new Error("ud2.js: no surt cap nombre"); };
  // 1. els múltiples (de la targeta)
  D.mult = r.mostra([3, 4, 5, 6, 7, 8, 9, 10], 4);
  // 2. repartir en files: a, c i d amb residu, b exacte
  const fila = rem0 => () => { const per = r.int(3, 9), q = r.int(2, 8); return [q * per + (rem0 ? 0 : r.int(1, per - 1)), per]; };
  const f = [fila(false), fila(true), fila(false), fila(false)];
  const fl = []; const vistos = new Set();
  f.forEach((g, i) => { fl.push(fins(g, x => !vistos.has(x[0] + "/" + x[1]) && vistos.add(x[0] + "/" + x[1]))); });
  D.files = fl;
  // 3. la igualtat: a i c amb residu, b i d exactes
  const dd = r.mostra([3, 4, 5, 6, 7, 8, 9], 4);
  D.igualtat = dd.map((d, i) => { const q = r.int(2, 9); return [q * d + (i % 2 === 0 ? r.int(1, d - 1) : 0), d]; });
  // 4. els trucs: un múltiple de 10 que no ho és de 3, un acabat en 5 que sí, un parell de dues xifres que sí, un altre múltiple de 10
  const t1 = fins(() => r.int(10, 40) * 10, n => n % 3 !== 0);
  const t2 = fins(() => r.int(10, 99) * 10 + 5, n => n % 3 === 0);
  const t3 = r.tria([12, 18, 24, 36, 42, 48, 54, 66, 72, 78, 84, 96]);
  const t4 = fins(() => r.int(41, 99) * 10, n => n % 3 !== 0);
  D.trucs = [t1, t2, t3, t4];
  // 5. els divisors: tres amb pocs divisors i un quadrat
  const pool = [10, 12, 14, 15, 18, 20, 21, 28, 35];
  const [d1, d2, d4] = r.mostra(pool, 3);
  D.divs = [d1, d2, r.tria([9, 16, 25]), d4];
  // 6. és primer?: senar compost, primer, senar compost, primer
  const [p1, p3] = r.mostra([9, 15, 21, 25, 27, 35], 2);
  const [p2, p4] = r.mostra([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31], 2);
  D.primers = [p1, p2, p3, p4];
  // 7. la factorització: tres factors primers com a molt
  D.fact = r.mostra([12, 18, 20, 28, 30, 42, 45, 50, 63, 75], 4);
  // 8. el garbell: l'1 al 10 i tres desenes més, en ordre
  D.garbell = [1, ...r.mostra([11, 21, 31, 41], 3).sort((a, b) => a - b)];
  return D;
}

const primersEntre = a => { const v = []; for (let n = Math.max(a, 2); n <= a + 9; n++) if (factors(n).length === 1) v.push(n); return v; };

/* ------------------------------------------------------------ l'alumnat -- */
const alumnatDe = D => {
  const M = D.mult, F = D.files, I = D.igualtat, T = D.trucs, V = D.divs, P = D.primers, FA = D.fact, G = D.garbell;
  const llMult = n => Array.from({ length: 6 }, (_, i) => i * n).join(", ");
  const resFila = ([t, p]) => [Math.floor(t / p), t % p];
  const igual = ([n, d]) => n % d === 0 ? `${n} = ${n / d} · ${d}` : `${n} = ${Math.floor(n / d)} · ${d} + ${n % d}`;
  return [
  ...X.exercici(1, "Escriu els sis primers múltiples de cada nombre. Mira la targeta.", {}, [
    X.context("Comença pel 0."),
    X.taulaResposta([10, 18, 72], ["", "Nombre", "Els múltiples"], [
      ["a)", dada(String(M[0])), ms(llMult(M[0]))],
      ...M.slice(1).map((n, i) => [LL[i], dada(String(n)), ""]),
    ]),
  ]),

  ...X.exercici(2, "Reparteix els quadrets en files. Omple la taula.", { mateixaPagina: true }, [
    X.taulaResposta([10, 22, 22, 23, 23], ["", "Quadrets", "A cada fila", "Files plenes", "En sobren"], [
      ["a)", dada(String(F[0][0])), dada(String(F[0][1])), ms(String(resFila(F[0])[0])), ms(String(resFila(F[0])[1]))],
      ...F.slice(1).map(([t, p], i) => [LL[i], dada(String(t)), dada(String(p)), "", ""]),
    ]),
  ]),

  ...X.exercici(3, "Sobren quadrets? Escriu la igualtat.", {}, [
    X.context("Busca el nombre a la taula de la targeta. Si hi és, no en sobra cap."),
    X.taulaResposta([10, 30, 22, 38], ["", "Repartiment", "Sobren?", "La igualtat"], [
      ["a)", dada(`${I[0][0]} en files de ${I[0][1]}`), ms(`Sí, ${I[0][0] % I[0][1]}`), ms(igual(I[0]))],
      ...I.slice(1).map(([n, d], i) => [LL[i], dada(`${n} en files de ${d}`), "", ""]),
    ]),
  ]),

  ...X.exercici(4, "Fes els quatre trucs. Escriu Sí o No.", { mateixaPagina: true }, [
    X.context("El 2, el 5 i el 10: mira l'última xifra. El 3: suma les xifres."),
    X.taulaResposta([10, 18, 18, 18, 18, 18], ["", "Nombre", "Del 2", "Del 5", "Del 10", "Del 3"], [
      ["a)", dada(String(T[0])), ms(sn(T[0] % 2 === 0)), ms(sn(T[0] % 5 === 0)), ms(sn(T[0] % 10 === 0)), ms(sn(T[0] % 3 === 0))],
      ...T.slice(1).map((n, i) => [LL[i], dada(String(n)), "", "", "", ""]),
    ]),
  ]),

  ...X.exercici(5, "Escriu les multiplicacions que donen cada nombre. Després escriu els divisors.", {}, [
    X.context("Sempre hi ha la fila d'1. Les altres, a la targeta."),
    X.taulaResposta([10, 14, 38, 38], ["", "Nombre", "Les multiplicacions", "Els divisors"], [
      ["a)", dada(String(V[0])), ms(parelles(V[0])), ms(llista(divisors(V[0])))],
      ...V.slice(1).map((n, i) => [LL[i], dada(String(n)), "", ""]),
    ]),
  ]),

  ...X.exercici(6, "És primer? Escriu la multiplicació.", { mateixaPagina: true }, [
    X.context("Un nombre primer només fa un rectangle, una fila."),
    X.taulaResposta([10, 20, 30, 40], ["", "Nombre", "És primer?", "La multiplicació"], [
      ["a)", dada(String(P[0])), ms("No"), ms(multPrimer(P[0]))],
      ...P.slice(1).map((n, i) => [LL[i], dada(String(n)), "", ""]),
    ]),
  ]),

  ...X.exercici(7, "Escriu la factorització de cada nombre.", {}, [
    X.context("Pots fer l'arbre al marge: el primer a l'esquerra, i el que es torna a partir a la dreta."),
    X.taulaResposta([10, 20, 70], ["", "Nombre", "La factorització"], [
      ["a)", dada(String(FA[0])), ms(`${FA[0]} = ${factors(FA[0]).join(" · ")}`)],
      ...FA.slice(1).map((n, i) => [LL[i], dada(String(n)), ""]),
    ]),
  ]),

  ...X.exercici(8, "Escriu els nombres primers de cada fila.", { mateixaPagina: true }, [
    X.context("Pensa en el garbell: ratlla l'1 i els múltiples del 2, el 3, el 5 i el 7."),
    X.taulaResposta([10, 35, 55], ["", "Nombres", "Els primers"], [
      ["a)", dada(rang(G[0])), ms(llista(primersEntre(G[0])))],
      ...G.slice(1).map((a, i) => [LL[i], dada(rang(a)), ""]),                    // la d) és nova
    ]),
  ]),
  ];
};
/* 9 = 3 · 3, 15 = 3 · 5: el primer divisor i el que queda. Un primer, 1 · n. */
function multPrimer(n) { const p = factors(n)[0]; return p === n ? `${n} = 1 · ${n}` : `${n} = ${p} · ${n / p}`; }

/* ---------------------------------------------------------- solucionari -- */
const TRAS = { spacing: { before: X.tw(5), after: X.tw(8) } };

const solucionariDe = D => privat => {
  const M = D.mult, F = D.files, I = D.igualtat, T = D.trucs, V = D.divs, P = D.primers, FA = D.fact, G = D.garbell;
  const llMult = n => Array.from({ length: 6 }, (_, i) => i * n).join(", ");
  const fila = ([t, p]) => `${t} en files de ${p}: *${Math.floor(t / p)} files plenes, en sobren ${t % p}*`;
  const igual = ([n, d]) => n % d === 0 ? `${n} = ${n / d} · ${d}` : `${n} = ${Math.floor(n / d)} · ${d} + ${n % d}`;
  const sobra = ([n, d]) => n % d === 0 ? "No" : `Sí, ${n % d}`;
  const trucRow = (n, i) => [`${["", "b)", "c)", "d)"][i]} ${n}`, sn(n % 2 === 0), sn(n % 5 === 0), sn(n % 10 === 0), truc3(n)];
  const div3 = n => `*${parelles(n)}*; divisors *${llista(divisors(n))}*`;
  const quad = V[2], arrelQ = Math.sqrt(quad);
  const nou = D.nous;
  const g1 = [G[1], G[2], G[3]].map(a => llista(primersEntre(a)));
  const nous8 = nou ? "8. Els primers · la d, nou" : "8. Els primers";
  const prim = n => factors(n).length === 1;
  return [
  ...sol.titol(2),
  ...sol.caixa([
    `*Adaptació:* ${privat.adaptacio}. Sense calculadora: la *targeta de les taules* és al davant tota l'estona.`,
    ...X.avisLlavor(D.llavor),
    "*Com s'ha construït:* l'ordre és el dels vuit exercicis de l'examen del grup. El carnet d'identitat es treballa a la fitxa de repàs, i no hi és. A cada exercici, l'apartat a) resolt com a model i tres per fer, amb els ítems de les cinc fitxes de la unitat. Cap pregunta de justificació oberta. L'apartat marcat «nou» no és a les fitxes; es va revisar el 30/9/2026.",
    "*Si cal, en dues sessions:* els exercicis 1 a 4 (múltiples, repartir i trucs) i els 5 a 8 (divisors, primers i factorització).",
    "*Dues valoracions separades:* si falla un resultat, mira si ha triat bé què fer (la taula, el truc, el rectangle) i si ha buscat bé a la targeta. Un error de targeta no hauria de fer baixar la valoració del que ha decidit.",
  ]),

  sol.h3("1. Els múltiples"),
  sol.p(`b) *${llMult(M[1])}*; c) *${llMult(M[2])}*; d) *${llMult(M[3])}*. Són les llistes de la fitxa 1. *Error típic:* oblidar el 0.`, TRAS),

  sol.h3("2. Repartir en files"),
  sol.p(`b) ${fila(F[1])}. c) ${fila(F[2])}. d) ${fila(F[3])}. *Error típic:* no escriure el 0 quan no en sobra cap.`, TRAS),

  sol.h3("3. Sobren quadrets?"),
  ...sol.taula([30, 25, 45], [
    ["", "Sobren?", "La igualtat"],
    [`a) resolt · ${I[0][0]} en files de ${I[0][1]}`, sobra(I[0]), igual(I[0])],
    ...I.slice(1).map((x, i) => [`${LL[i]} ${x[0]} en files de ${x[1]}`, sobra(x), igual(x)]),
  ]),
  sol.p(`Es dona per bona la igualtat exacta amb «+ 0» (${I[1][0]} = ${I[1][0] / I[1][1]} · ${I[1][1]} + 0). *Error típic:* oblidar el residu: és la regla trencada de la fitxa 2.`),

  sol.h3("4. Els quatre trucs"),
  ...sol.taula([20, 20, 20, 20, 20], [
    ["", "Del 2", "Del 5", "Del 10", "Del 3"],
    ...T.slice(1).map((n, i) => trucRow(n, i + 1)),
  ]),
  sol.p(nou ? "Són els nombres de la taula de l'activitat 2_3 del grup, i de la fitxa 1." : "Els trucs són els de la fitxa 1."),

  sol.h3("5. Els divisors"),
  sol.p(`b) ${V[1]}: ${div3(V[1])}. c) ${V[2]}: ${div3(V[2])}. d) ${V[3]}: ${div3(V[3])}. *Error típic:* deixar-se l'1 i el mateix nombre, o escriure dos cops el ${arrelQ} del ${quad}.`, TRAS),

  sol.h3("6. És primer?"),
  sol.p(`b) ${P[1]}: *${prim(P[1]) ? "sí" : "no"}*, ${multPrimer(P[1])}. c) ${P[2]}: *${prim(P[2]) ? "sí" : "no"}*, ${multPrimer(P[2])}. d) ${P[3]}: *${prim(P[3]) ? "sí" : "no"}*, ${multPrimer(P[3])}. *Error típic:* dir que el ${P[0]} o el ${P[2]} són primers perquè són senars: és la regla trencada de la fitxa 3.`, TRAS),

  sol.h3("7. La factorització"),
  sol.p(`b) *${FA[1]} = ${factors(FA[1]).join(" · ")}*; c) *${FA[2]} = ${factors(FA[2]).join(" · ")}*; d) *${FA[3]} = ${factors(FA[3]).join(" · ")}*. Tots tenen tres factors primers com a molt, i cada pas de l'arbre és de la targeta (decisió del docent). Es dona per bo qualsevol ordre dels factors. *Error típic:* aturar-se abans d'hora (${FA[2]} = ${parteix(FA[2])}): és la regla trencada de la fitxa 4.`, TRAS),

  sol.h3(nous8),
  sol.p(nou ? `b) *${g1[0]}*; c) *${g1[1]}*; d) nou: *${g1[2]}*. És el garbell de la fitxa 3. La fitxa demanava els primers fins al 30; la d) va una mica més enllà, amb el garbell sencer. *Compta per als nivells alts, no per al mínim.*`
          : `b) *${g1[0]}*; c) *${g1[1]}*; d) *${g1[2]}*. És el garbell de la fitxa 3. *Compta per als nivells alts, no per al mínim.*`, TRAS),

  sol.h3("Què mirar per avaluar"),
  ...sol.vinyetes([
    "Exercici 1 → escriu els múltiples d'un nombre amb la targeta.",
    "Exercicis 2 i 3 → reparteix en files i diu el residu, i si la divisió és exacta.",
    "Exercici 4 → els trucs del 2, el 5, el 10 i el 3.",
    "Exercicis 5 i 6 → els divisors d'un nombre, i si és primer.",
    "Exercici 7 → la factorització, amb tres factors primers com a molt.",
    "Exercici 8 → els primers, amb el garbell. La d), *nivells alts*.",
  ]),
  sol.p("Els criteris de la SA del grup (1.4, 3.2, 4.2 i 5.2) són de referència: l'avaluació es fa amb els criteris del PI. Una explicació oral registrada en el moment, o el codi d'una tasca tancada de la caixa d'eines, valen igual que l'examen escrit."),
  ];
};
/* Un primer pas de l'arbre que no arriba al final: el parell més proper a l'arrel (20 = 4 · 5). */
function parteix(n) { let i = Math.floor(Math.sqrt(n)); while (n % i !== 0) i--; return `${i} · ${n / i}`; }

X.unitat({
  unitat: 2, modul: EN_NODE ? module : null, dadesFixes, dadesAleatories,
  construeix: D => ({ alumnat: alumnatDe(D), solucionari: solucionariDe(D) }),
  materia: "Matemàtiques",
  creador: "Matemàtiques",
  avis: { text: "Pots fer servir la targeta de les taules a tot l'examen.", icona: "targeta" },
});
})();
