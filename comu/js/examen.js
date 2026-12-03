/* ============================================================================
   comu/js/examen.js · the exam generator page (CURS/examen.html?u=N)
   ----------------------------------------------------------------------------
   For the teacher. A SEED (a number or a word) gives one exam: the same seed always gives the
   same exam, another seed gives another one. The page shows what the exam carries and builds
   two .docx in the browser — the student's exam and the answer key — to download one by one
   or together in a .zip. Nothing is sent anywhere: no fetch(), no server.

   Pieces:
     comu/examens/nucli.js            the engine (page, fonts, tables, checks); runs in Node and here
     CURS/generadors/examens/udN.js   the content of unit N: contingut(seed) → {alumnat, solucionari,
                                      previsio}. In the browser it registers itself in
                                      window.ExamensUnitat[N]
     comu/vendor/                     docx and JSZip, copied from npm (no CDN)
   The units that have a generator say `examen: true` in dades/unitats.js; the unit page then
   shows the «Examen» card that opens this page.

   Optional «curs» and «adaptació» fields: printed on the exam header and the answer key, remembered
   only in this browser (localStorage), never in the repository: it is public.
   ========================================================================== */

(function () {
  "use strict";
  const PI = window.PI;
  const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const CLAU = "pi.examen.privat";

  const params = new URLSearchParams(location.search);
  const n = Number(params.get("u"));

  function llegeixPrivat() {
    try { return JSON.parse(localStorage.getItem(CLAU)) || {}; } catch (e) { return {}; }
  }
  function desaPrivat(p) { try { localStorage.setItem(CLAU, JSON.stringify(p)); } catch (e) { /* file:// or private mode: not remembered */ } }

  const alea = () => String(1000 + Math.floor(Math.random() * 9000));

  /* File names: ASCII only, and the seed in the name so that several exams do not mix up. */
  function nomBase(llavor) {
    const net = llavor.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    return "examen-ud" + n + (llavor ? "-llavor-" + (net || "x") : "-original");
  }

  function baixa(nom, bytes, tipus) {
    const url = URL.createObjectURL(new Blob([bytes], { type: tipus }));
    const a = document.createElement("a");
    a.href = url; a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /* The preview: what each exercise carries, as plain text and tables. It is recorded by the engine
     (comu/examens/nucli.js, PREVIS): tables {cap, files} (the first row is the solved one) and lines {text}. */
  const bloc = b => b.cap
    ? '<div class="w-ex-taula"><table><thead><tr>' + b.cap.map(c => "<th>" + PI.esc(c === "…" ? "" : c) + "</th>").join("") + "</tr></thead><tbody>" +
      b.files.map(f => '<tr class="' + (f[0].resolt ? "w-ex-resolt" : "") + '">' + f.map(c => "<td>" + PI.esc(c.text) + "</td>").join("") + "</tr>").join("") +
      "</tbody></table></div>"
    : '<p class="w-ex-linia">' + PI.esc(b.text) + "</p>";
  function previsio(p) {
    return p.map(e => '<section class="w-ex-ex"><h3><span class="w-pas">' + e.n + "</span>" + PI.esc(e.consigna) + "</h3>" +
      (e.context ? '<p class="w-nom">' + PI.esc(e.context) + "</p>" : "") + e.blocs.map(bloc).join("") + "</section>").join("");
  }

  function muntaPagina(curs, u) {
    const web = document.getElementById("w-web");
    const ud = (window.ExamensUnitat || {})[n];
    const nucli = window.ExamenNucli;
    if (!ud || !nucli || !window.docx || !window.JSZip) {
      web.innerHTML += '<p class="w-sub">No s\'ha pogut carregar el generador d\'exàmens.</p>';
      return;
    }
    const privat = llegeixPrivat();
    web.classList.add("w-u", "w-examen");
    web.innerHTML =
      PI.capcalera([["Inici", "../index.html"], [curs.nom, "index.html"], ["Unitat " + u.num, "u" + u.num + "/index.html"], ["Examen", ""]], {}) +
      '<h1 class="w-titol">Examen · Unitat ' + u.num + " · " + PI.esc(u.titol) + "</h1>" +
      '<div class="w-ex-cartes">' +
        '<section class="w-carta w-mat"><div class="w-carta-cap"><span class="w-pas">1</span><h2>Llavor</h2></div>' +
          '<p class="w-nom">' + PI.frases("Escriu un nombre o una paraula. La mateixa llavor dona sempre el mateix examen. Una altra llavor en dona un de diferent.") + "</p>" +
          '<div class="w-ex-fila"><label for="w-ex-llavor">Llavor</label>' +
            '<input id="w-ex-llavor" type="text" maxlength="40" autocomplete="off" spellcheck="false">' +
            PI.boto({ rol: "nav", text: "Una altra llavor", icona: "text", atributs: ' id="w-ex-nova"' }) +
            PI.boto({ rol: "nav", text: "Examen original", icona: "fitxa", atributs: ' id="w-ex-original" title="Sense llavor: l\'examen de la unitat tal com està revisat"' }) +
          "</div></section>" +
        '<section class="w-carta w-mat"><div class="w-carta-cap"><span class="w-pas">2</span><h2>Dades de l\'examen</h2></div>' +
          '<p class="w-nom">' + PI.frases("Són opcionals. Només es recorden en aquest navegador.") + "</p>" +
          '<div class="w-ex-camps"><label for="w-ex-curs">Curs o grup (a la capçalera)</label><input id="w-ex-curs" type="text" maxlength="40" autocomplete="off">' +
          '<label for="w-ex-adapt">Adaptació (al solucionari)</label><input id="w-ex-adapt" type="text" maxlength="80" autocomplete="off"></div></section>' +
        '<section class="w-carta w-pdf"><div class="w-carta-cap"><span class="w-pas">3</span><h2>Baixa</h2></div>' +
          '<div class="w-accions">' +
            PI.boto({ rol: "pdf", text: "Baixa l'examen", icona: "pdf", principal: true, atributs: ' id="w-ex-alumnat"' }) +
            PI.boto({ rol: "pdf", text: "Baixa el solucionari", icona: "sol", atributs: ' id="w-ex-solucionari"' }) +
            PI.boto({ rol: "pdf", text: "Baixa'ls tots dos (ZIP)", icona: "pdf", atributs: ' id="w-ex-zip"' }) +
          '</div><p class="w-ex-estat" id="w-ex-estat" role="status" aria-live="polite"></p></section>' +
      "</div>" +
      '<h2 class="w-seccio">Què porta aquest examen</h2><div id="w-ex-previ"></div>';

    const $ = id => document.getElementById(id);
    const campLlavor = $("w-ex-llavor"), estat = $("w-ex-estat"), botons = ["w-ex-alumnat", "w-ex-solucionari", "w-ex-zip"].map($);
    campLlavor.value = params.has("llavor") ? params.get("llavor") : alea();
    $("w-ex-curs").value = privat.curs || "";
    $("w-ex-adapt").value = privat.adaptacio || "";
    let ocupat = false;

    const llavor = () => campLlavor.value.trim();
    const dades = () => {
      const p = {}, c = $("w-ex-curs").value.trim(), a = $("w-ex-adapt").value.trim();
      if (c) p.curs = c;
      if (a) p.adaptacio = a;
      return p;
    };
    const diu = (text, error) => { estat.textContent = text; estat.classList.toggle("w-ex-error", !!error); };

    /* The preview and the address follow the seed on every key. */
    function actualitza(resultat) {
      const ll = llavor();
      try {
        const c = ud.contingut(ll);
        $("w-ex-previ").innerHTML = previsio(c.previsio);
        botons.forEach(b => { b.disabled = false; });
        diu(resultat ? resultat.text : ll ? "Llavor «" + ll + "»." : "Examen original, sense llavor.", resultat && resultat.error);
      } catch (e) {
        $("w-ex-previ").innerHTML = "";
        botons.forEach(b => { b.disabled = true; });
        diu("Amb aquesta llavor no surt cap examen: " + e.message + " Prova'n una altra.", true);
      }
      try { history.replaceState(null, "", "?u=" + n + (ll ? "&llavor=" + encodeURIComponent(ll) : "")); } catch (e) { /* file:// in some browsers */ }
    }

    /* Builds the two .docx for the current seed. The inputs are locked meanwhile: the engine keeps
       a little state per exam, and a second one must not start in the middle of the first. */
    async function fabrica() {
      const ll = llavor();
      const c = ud.contingut(ll);
      return nucli.fabrica({ unitat: n, alumnat: c.alumnat, solucionari: c.solucionari, privat: dades(), ...ud.opcions });
    }
    async function baixaTot(que) {
      if (ocupat) return;
      ocupat = true;
      [campLlavor, $("w-ex-curs"), $("w-ex-adapt"), $("w-ex-nova"), $("w-ex-original"), ...botons].forEach(e => { e.disabled = true; });
      diu("Fent l'examen…");
      let resultat;
      try {
        desaPrivat(dades());
        const r = await fabrica();
        const base = nomBase(llavor());
        if (que === "alumnat") baixa(base + "-alumnat.docx", r.alumnat, DOCX);
        else if (que === "solucionari") baixa(base + "-solucionari.docx", r.solucionari, DOCX);
        else {
          const z = new window.JSZip();
          z.file(base + "-alumnat.docx", r.alumnat);
          z.file(base + "-solucionari.docx", r.solucionari);
          baixa(base + ".zip", await z.generateAsync({ type: "uint8array" }), "application/zip");
        }
        resultat = { text: "Fet." + (r.avisos.length ? " Revisa: " + r.avisos.join(" · ") : ""), error: r.avisos.some(a => a.startsWith("ERROR")) };
      } catch (e) {
        resultat = { text: "No s'ha pogut fer l'examen: " + e.message, error: true };
      }
      [campLlavor, $("w-ex-curs"), $("w-ex-adapt"), $("w-ex-nova"), $("w-ex-original")].forEach(e => { e.disabled = false; });
      ocupat = false;
      actualitza(resultat);                       // the preview again, with the result as the message
    }

    campLlavor.addEventListener("input", () => actualitza());
    $("w-ex-nova").addEventListener("click", () => { campLlavor.value = alea(); actualitza(); });
    $("w-ex-original").addEventListener("click", () => { campLlavor.value = ""; actualitza(); });
    $("w-ex-alumnat").addEventListener("click", () => baixaTot("alumnat"));
    $("w-ex-solucionari").addEventListener("click", () => baixaTot("solucionari"));
    $("w-ex-zip").addEventListener("click", () => baixaTot("zip"));
    actualitza();
  }

  function arrenca() {
    const web = document.getElementById("w-web");
    const curs = PI.curs(PI.lloc().curs);
    const u = PI.unitat(n);
    if (!u || !u.examen) {
      web.innerHTML = PI.capcalera([["Inici", "../index.html"], [curs.nom, "index.html"], ["Examen", ""]], {}) +
        '<h1 class="w-titol">Aquesta unitat no té generador d\'exàmens</h1>';
      return;
    }
    document.title = "Examen · Unitat " + u.num + " · " + u.titol;
    PI.carrega(["../comu/vendor/docx-9.6.1.iife.js", "../comu/vendor/jszip-3.10.1.min.js", "../comu/examens/nucli.js",
                "generadors/examens/ud" + u.num + ".js"], () => muntaPagina(curs, u));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrenca);
  else arrenca();
})();
