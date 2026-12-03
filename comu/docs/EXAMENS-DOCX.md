# Exàmens en DOCX

Com es fa l'examen adaptat de cada unitat en Word. El model és el de la UD1, tal com el
va revisar el docent a Google Docs el 23/9/2026: tot el que diu aquest document surt
d'aquella revisió, i on una regla és una decisió seva, s'hi diu.

Aquest document no substitueix `4eso/docs/CRITERIS-DISSENY.md` ni l'apartat 8 de
`4eso/docs/MAPA-ADAPTACIO.md`: els aplica a l'examen. Val per als dos cursos: el motor és
comú, i cada curs hi posa el seu contingut.

---

## 1. Els fitxers

| Fitxer | Què hi ha |
|---|---|
| `comu/examens/nucli.js` | La maquinària comuna: pàgina, lletra, grisos, peces, dibuixos i comprovacions |
| `4eso/generadors/examens/ud1.js` | El contingut de la UD1. És el model per a les altres unitats |
| `4eso/generadors/examens/ud2.js` … `ud8.js` | Les altres set unitats (la UD8, el 3/12/2026) (30/9/2026; els apartats «nou», revisats el mateix dia). Les gràfiques de la UD5 es dibuixen amb la mateixa funció que `gen_grafics.py`; les de la UD6 i l'arbre de la UD7 es llegeixen dels marcadors de la fitxa |
| `4eso/generadors/examens-privat.json` | El curs i l'adaptació. **No es puja mai**: el `.gitignore` ja el deixa fora |
| `4eso/docx/` | On surten els dos DOCX. Tampoc es puja, perquè porten les dades privades |

Per a `1eso/`, el mateix dins de la seva carpeta (`1eso/generadors/examens/udN.js`,
`1eso/generadors/examens-privat.json` i `1eso/docx/`), amb el mateix motor. La UD1 de `1eso/` hi
és des del 25/9/2026, la UD2 i la UD3, des del 26/9/2026, i la UD4, des del 28/9/2026. A la UD4, la
graella de 100 amb quadrets pintats és una peça de `ud4.js` (`taulaGraelles`); si en cal en una
altra unitat, passarà al nucli.

**Les fraccions** (UD3 de `1eso/`): dins del text d'una cel·la de `taulaResposta`, «{3/4}»
s'escriu com a fracció, amb el numerador damunt del denominador, com a les fitxes. Es fa amb una
taula petita dins de la cel·la, perquè Word, LibreOffice i Google Docs la mostrin igual: una
fracció de Word (OMML), LibreOffice no la llegia. Funciona amb `dada()`, amb `ms()` (en lletra
manuscrita) i amb el text sol, i es pot barrejar amb text: `dada("{3/8} + {2/8}")`.

**El que canvia d'un curs a l'altre** es passa a `genera()`, i els valors per defecte són els de
`4eso/`, que no canvia gens:

```js
X.genera({ unitat: 1, alumnat, solucionari,
  materia: "Matemàtiques",            // la capçalera: «Matemàtiques [curs] · Unitat 1»
  creador: "Matemàtiques",            // l'autor de les propietats del fitxer
  avis: { text: "Pots fer servir la targeta de les taules a tot l'examen.", icona: "targeta" } });
```

A `1eso/` no hi ha calculadora (`1eso/docs/CRITERIS-DISSENY.md`, regla C): l'únic avís és el de
la targeta de les taules, amb la seva icona. I l'autor del fitxer tampoc no diu «adaptat».

Per fer l'examen d'una unitat, des de l'arrel del repositori, al Codespace:

```bash
npm install --prefix /tmp/eines docx@9.6.1 sharp@0.34.5
NODE_PATH=/tmp/eines/node_modules node 4eso/generadors/examens/ud1.js
```

Les llibreries s'instal·len a `/tmp`, fora del repositori, perquè no hi entri cap
`node_modules/`. A l'entorn de Claude ja hi són, i n'hi ha prou amb la segona línia sense
`NODE_PATH`. Si es passa una carpeta com a argument, els DOCX surten allà.

---

## 1b. Des del web: una llavor, un examen (24/11/2026)

El mateix motor també va al navegador: `4eso/examen.html?u=3` (targeta «Examen» de la unitat). El docent escriu
una llavor i la pàgina baixa els dos DOCX o un ZIP. Detalls tècnics a `comu/docs/SITE-MAP.md`, §12. El que
cal saber en fer exàmens:

- El fitxer d'una unitat (`4eso/generadors/examens/ud3.js` n'és el model) té tres peces: les **dades**
  (`dadesFixes()` és l'examen validat; `dadesAleatories(llavor)` en treu xifres amb un generador que només
  depèn de la llavor), els **exercicis** (una llista d'objectes, que serveix per al DOCX i per a la
  previsió de la pàgina) i el **solucionari**. Totes les unitats dels dos cursos tenen aquest format, i surten
  al web amb `examen: true`. Es construeixen amb `X.unitat({unitat, modul, dadesFixes, dadesAleatories, construeix})`.
- Les xifres d'una llavor **no les ha revisades cap persona**. El programa en garanteix els invariants (a
  `cal()`): divisions exactes, preus en cèntims, quin format guanya, que hi hagi una escala més gran que 1 : 100…
  El solucionari ho diu amb «Llavor: …».
- Una llavor, el mateix examen, sempre i a tot arreu: si es toca l'ordre de les crides al generador de nombres,
  totes les llavors canvien (i els exàmens ja imprimits ja no es poden refer). Afegir una pregunta nova, millor al final.
- Els gràfics de `4eso/generadors/examens/ud5.js`–`ud7.js` i de `1eso/generadors/examens/ud6.js`–`ud7.js` es dibuixen amb codi a partir de la llavor (abans `4eso/generadors/examens/ud6.js` i `ud7.js`
  llegien `4eso/fitxes/`, que ja no existeix). `registra(nom, svg)` substitueix un dibuix amb el mateix nom i un altre contingut.
- Sense llavor (`LLAVOR` buida), el DOCX de cada unitat és idèntic byte a byte (llevat de la data) al d'abans del web (s'ha comprovat a les 14 unitats).

---

## 2. D'on surt el contingut

- **Els ítems, de la fitxa de la unitat i del seu solucionari**, que estan validats.
  L'examen no inventa si no cal.
- **Quatre apartats per exercici**: a) resolt, i b), c) i d) per fer. És decisió del
  docent. Si la fitxa en té menys, se n'afegeix un de nou amb la mateixa idea, i al
  solucionari porta la marca «nou» perquè el docent el revisi.
- **Cap pregunta de justificació oberta** (mapa, apartat 8). Si la fitxa en té una,
  a l'examen no hi entra.
- **Cada xifra, comprovada amb la calculadora** abans d'escriure-la, al solucionari i a
  l'alumnat.

---

## 3. L'estructura

- **Pàgina 1**: a dalt, «Matemàtiques Aplicades [curs] · Unitat N» (a `1eso/`, «Matemàtiques
  [curs] · Unitat N»); a sota, Nom i Data; l'avís de la calculadora (a `1eso/`, el de la targeta
  de les taules); l'exercici 1. El curs surt del fitxer privat.
- **Ni «adaptat» ni títol.** L'examen té l'aspecte d'un examen com els altres.
- **Un sol avís**, el de la calculadora. El de «l'apartat a) ja està fet» no hi va: el
  model en lletra manuscrita ja ho diu tot sol.
- **Un exercici per pàgina.** Dos de curts poden compartir-la si hi caben sencers (a la
  UD1, el 6 i el 7): `exercici(7, …, { mateixaPagina: true }, …)`.
- **Peu**: «pàgina N de M».
- **El número de l'exercici**, dins d'un quadrat d'1 cm, a 18 pt; si té dues xifres (el 10), a
  15 pt, perquè hi càpiga.
- **El solucionari**, en un document a part.

---

## 4. El format

| Element | Lletra | Mida | Negreta |
|---|---|---|---|
| Consigna | Verdana | 15,5 | no |
| Avís de la calculadora | Verdana | 15,5 | no |
| Etiqueta a), b)… dins d'una taula o d'una caixa | Verdana | 15 o 14 | no |
| Etiqueta a), b)… d'un apartat solt (les rectes) | Verdana | 14 | sí |
| Dada de l'enunciat | Verdana | 15 (una arrel sola, 16) | sí, sobre gris F2F2F2 |
| Resposta de l'apartat resolt | Caveat | 20 | no, en gris 3A3A3A |
| Capçalera de columna | Verdana | 11 | sí, gris 333333 sobre E4E4E4 |
| Nombres per marcar | Verdana | 19 | sí |
| Frase d'una situació | Verdana | 13 | no |
| Xifra d'una situació i opcions de marcar | Verdana | 17 | sí |
| Frase de context sota la consigna | Verdana | 13 | no, en gris 5E5E5E |

- **La negreta només marca les dades** (i el número de l'exercici i les capçaleres). Les
  consignes i les etiquetes van en rodona.
- **La lletra manuscrita és Caveat**, que no té α β θ π ← → ∆ ∑ √ ∞ ⋅. Si el text en porta
  un, va sencer en **Nova Mono**, com va fer el docent amb «√7 = 2,6457513…». El nucli
  tria la lletra sol: `ms("…")`.
- **L'opció triada a l'apartat resolt** porta fons gris D9D9D9 i la vora fosca.
- **Caselles per escriure d'1,5 cm** d'alçada.
- **Blanc i negre estricte**, com a les fitxes.

---

## 5. El llenguatge

Els canvis que el docent va fer a les frases de la UD1 segueixen un patró, i valen per a
tots els exàmens:

| Principi | Abans | Després |
|---|---|---|
| El terme matemàtic correcte | dos nombres sencers | dos nombres enters |
| Un sol verb per marcar | Encercla el nombre… | Marca el nombre… |
| Sense pronoms febles ni construccions indirectes | Marca amb quants decimals ho escriuries en cada situació. | Marca quants decimals faries servir en cada cas. |
| Verbs literals | quant fa la diagonal | quant mesura la diagonal |
| La restricció, dita en clar | només pots comprar coses senceres | només pots comprar quantitats enteres, sense decimals |
| Les unitats, sempre | 2,3 | 2,3 pots |
| Frases que valguin per a tots els apartats | A totes dues… | En tots els casos… |

L'última és la que costa més de veure: en passar de dos apartats a quatre, «totes
dues» i «només fas el b)» van deixar de ser veritat.

El nucli avisa si troba «sencer», «Encercla», «quant fa», «ho …ries» o «només fas», i
s'atura si troba «adaptat».

---

## 6. La tècnica: el docent edita a Google Docs

L'examen es genera en DOCX, però qui el retoca ho fa a Google Docs, i Google Docs no
llegeix tot el que Word llegeix. Per això:

- **Les tres lletres hi són**: Verdana, Caveat i Nova Mono.
- **No hi ha interlineat exacte.** Google Docs el converteix en un múltiple i els espais
  es disparen. L'espai vertical es fa amb `espai(punts)`: un paràgraf buit d'1 pt amb
  «espai abans».
- **No hi ha alçades de fila exactes.** Per això el quadrat del número és una taula petita
  dins de la cel·la, i no s'estira quan la consigna fa dues línies.
- **Els dibuixos van en SVG i en PNG a 300 ppp.** Word fa servir l'SVG; Google Docs, el
  PNG. El PNG té el fons transparent: un fons blanc, sobre una cel·la grisa, es veu com un
  quadrat.
- **Els estils de Word desapareixen.** Per canviar tota la lletra manuscrita alhora a
  Google Docs: clic dret sobre un tros → «Selecciona tot el text coincident».
- **Sempre hi ha un `espai()` entre dues taules**, perquè Word no les fongui.
- **Les caixes són vores de taula**, no formes: les cantonades són rectes, però tot es
  pot editar.

Si l'examen s'obre amb Word i l'ordinador no té Caveat ni Nova Mono, Word en posa unes
altres. Totes dues són gratuïtes a Google Fonts.

---

## 7. Com es fa l'examen d'una unitat nova

1. **Llegir** aquest document, `CRITERIS-DISSENY.md` i l'apartat 8 de
   `MAPA-ADAPTACIO.md` (a `4eso/docs/`), la fitxa de la unitat i el seu solucionari.
2. **Triar els apartats**: per a cada exercici de la fitxa, l'a) resolt i tres més.
   Anotar quins són nous.
3. **Copiar `ud1.js` a `udN.js`** i canviar-hi el contingut. Les peces que el nucli no té
   es fan a `udN.js` amb les eines del nucli (`taula`, `cela`, `vora`, `G`, `MIDA`, `AIRE`,
   `imatge`, `registra`, `anota`). Si una peça serveix per a més d'una unitat, passa al
   nucli. A la UD2 caldran la cadena de baules, la barra de preu, la doble recta, el
   tiquet, les dues maneres de pagar una al costat de l'altra i les frases model.
   - Una peça és una funció que torna una altra funció (`() => taula(…)`): el document
     es munta quan els PNG ja són fets.
   - Un dibuix nou es registra en declarar la peça (`registra("nom", svg)`) i es posa
     dins de la funció (`imatge("nom", ampleCm, altCm, "text alternatiu")`).
   - Cada peça que porta un apartat crida `anota("b)")`: així el nucli comprova que hi
     hagi a), b), c) i d).
4. **Executar** i llegir els avisos.
5. **Mirar-lo**: passar els DOCX a PDF amb LibreOffice i revisar cada pàgina. Cada
   exercici, sencer a la seva pàgina; cap taula partida; cap apartat sense opcions.
6. **Repassar el text**: cada xifra i cada frase triada de la fitxa hi és i està bé, i el
   solucionari quadra amb l'alumnat.
7. **Passar `python3 4eso/eines/comprova.py`.**
8. **Lliurar** els dos DOCX i dir quins apartats són nous.

---

## 8. Comprovacions

**Les fa el nucli**, cada cop que genera:
- blanc i negre: cap color amb R, G i B diferents, ni a l'XML, ni als SVG, ni als PNG,
  píxel a píxel;
- que cada exercici tingui a), b), c) i d);
- el llenguatge de l'apartat 5, i «adaptat».

**Es fan a mà**: el PDF pàgina a pàgina, el text contra la fitxa i `comprova.py`.

Per previsualitzar amb LibreOffice cal tenir Caveat i Nova Mono instal·lades: si no hi
són, se'n posa unes altres i la previsualització enganya. Es copien a `~/.fonts` i
`fc-cache -f`. Un DOCX exportat de Google Docs les porta a dins, a `word/fonts/`.

---

## 9. Errors que ja s'han vist

- Text a 12 pt i apartats resolts en negreta en lloc de lletra manuscrita.
- Un apartat sense opcions per marcar.
- Una taula partida entre dues pàgines, amb l'apartat que més diu sol a l'última.
- Nombres i caixes fets com a imatges: queden bonics, però no es poden editar.
- Interlineat exacte: a Google Docs els espais es disparen.
- Oblidar que Caveat no té √.
- Frases que deixen de ser veritat en afegir apartats.
- El curs o el diagnòstic dins d'un fitxer del repositori: `comprova.py` s'atura, i
  quedaria publicat a la web.

---

## 10. Les dades privades

`4eso/generadors/examens-privat.json` (cada curs té el seu), només a l'ordinador de qui
genera l'examen:

```json
{
  "curs": "…",
  "adaptacio": "…"
}
```

Sense aquest fitxer, l'examen surt en versió anònima: la capçalera sense curs i, al
solucionari, «alumnat amb dificultats de tipus cognitiu».
