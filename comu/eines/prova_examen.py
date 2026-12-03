#!/usr/bin/env python3
"""
comu/eines/prova_examen.py · the exam generator, clicked in a browser
=====================================================================

    python3 comu/eines/prova_examen.py        (from the repository root)

Needs Playwright with Chromium (the same as prova_portada.py). The page is opened from disk
(file://), as the teacher can also do.

WHAT IT CHECKS (CURS/examen.html?u=N, for every unit with `examen: true` in dades/unitats.js)
  · the page loads with no JavaScript error, with the header Inici › course › Unitat N › Examen;
  · the preview follows the seed: the same seed gives the same preview, another seed a different one;
  · «Baixa l'examen» and «Baixa el solucionari» download a valid .docx (a zip with word/document.xml),
    in black and white, with 8 pages' worth of exercises a)–d) and the seed in the file name;
  · the same seed gives the same text in the .docx, another seed gives another;
  · «Baixa'ls tots dos (ZIP)» gives a zip with the two .docx;
  · an empty seed gives the original exam, and the optional «curs» field reaches the header of the exam.
"""
import io
import os
import pathlib
import re
import sys
import zipfile

if os.path.isdir("/opt/pw-browsers"):
    os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/opt/pw-browsers")
try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sys.exit("Cal Playwright: pip install playwright && python3 -m playwright install chromium")

REPO = pathlib.Path(__file__).resolve().parent.parent.parent
falles = []


def comprova(cond, msg):
    if not cond:
        falles.append(msg)
    return cond


def text_docx(octets):
    """El text de word/document.xml (sense etiquetes) i tot l'XML, d'un .docx."""
    z = zipfile.ZipFile(io.BytesIO(octets))
    xml = z.read("word/document.xml").decode("utf-8")
    return re.sub(r"<[^>]+>", "", xml), xml, z


def baixa(pag, boto):
    with pag.expect_download(timeout=60000) as d:
        pag.click(boto)
    nom = d.value.suggested_filename
    p = d.value.path()
    return nom, pathlib.Path(p).read_bytes()


def prova_unitat(pag, curs, n):
    on = f"{curs}/examen.html?u={n}"
    url = (REPO / curs / "examen.html").as_uri() + f"?u={n}"
    pag.goto(url + "&llavor=1234")
    pag.wait_for_selector("#w-ex-previ .w-ex-ex", timeout=20000)
    camí = pag.evaluate("() => [...document.querySelectorAll('.w-cap .w-cami > a, .w-cap .w-cami > .w-aqui')].map(e => e.textContent.trim())")
    comprova(len(camí) == 4 and camí[2] == f"Unitat {n}" and camí[3] == "Examen", f"{on}: el camí és {camí}")
    comprova(pag.input_value("#w-ex-llavor") == "1234", f"{on}: ?llavor= no omple la llavor")
    nex = pag.locator("#w-ex-previ .w-ex-ex").count()
    comprova(nex >= 1, f"{on}: la previsió no porta exercicis")

    previ_1234 = pag.inner_text("#w-ex-previ")
    pag.fill("#w-ex-llavor", "5678")
    previ_5678 = pag.inner_text("#w-ex-previ")
    pag.fill("#w-ex-llavor", "1234")
    comprova(pag.inner_text("#w-ex-previ") == previ_1234, f"{on}: la mateixa llavor no dona la mateixa previsió")
    comprova(previ_1234 != previ_5678, f"{on}: una altra llavor no canvia la previsió")
    pag.click("#w-ex-nova")
    comprova(re.fullmatch(r"\d{4}", pag.input_value("#w-ex-llavor")) is not None, f"{on}: «Una altra llavor» no escriu una llavor")
    pag.fill("#w-ex-llavor", "1234")

    # Els DOCX, d'una llavor
    nom_a, a1 = baixa(pag, "#w-ex-alumnat")
    nom_s, s1 = baixa(pag, "#w-ex-solucionari")
    comprova(nom_a == f"examen-ud{n}-llavor-1234-alumnat.docx", f"{on}: el nom de l'examen és {nom_a}")
    comprova(nom_s == f"examen-ud{n}-llavor-1234-solucionari.docx", f"{on}: el nom del solucionari és {nom_s}")
    ta, xa, za = text_docx(a1)
    ts, xs, zs = text_docx(s1)
    for etiqueta, z in (("examen", za), ("solucionari", zs)):
        comprova(z.testzip() is None and "[Content_Types].xml" in z.namelist(), f"{on}: el {etiqueta} no és un .docx vàlid")
    comprova(all(f"{c})" in ta for c in "abcd"), f"{on}: a l'examen falten apartats a), b), c), d)")
    comprova("llavor" in ts.lower() and "1234" in ts, f"{on}: el solucionari no diu la llavor")
    comprova("Nom:" in ta and "Pots fer servir la calculadora" in ta, f"{on}: l'examen no porta Nom, Data i l'avís")
    for etiqueta, xml in (("examen", xa), ("solucionari", xs)):
        cols = {c for c in re.findall(r'w:(?:color|fill)="([0-9A-Fa-f]{6})"', xml) if len({c[0:2], c[2:4], c[4:6]}) > 1}
        comprova(not cols, f"{on}: el {etiqueta} té colors: {sorted(cols)}")
    comprova(len(za.namelist()) > 5 and any(x.startswith("word/media/") for x in za.namelist()), f"{on}: l'examen no porta les icones")

    # La mateixa llavor, el mateix text; una altra, un altre
    _, a2 = baixa(pag, "#w-ex-alumnat")
    comprova(text_docx(a2)[0] == ta, f"{on}: la mateixa llavor dona un examen diferent")
    pag.fill("#w-ex-llavor", "5678")
    nom_b, b1 = baixa(pag, "#w-ex-alumnat")
    comprova(nom_b == f"examen-ud{n}-llavor-5678-alumnat.docx", f"{on}: el nom és {nom_b}")
    comprova(text_docx(b1)[0] != ta, f"{on}: una altra llavor dona el mateix examen")

    # Un examen darrere l'altre (l'estat del motor no s'acumula): 8 exercicis, no 16
    nums = re.findall(r"Quant|Calcula|Escriu|Baixa", text_docx(b1)[0])
    comprova(len(nums) == len(re.findall(r"Quant|Calcula|Escriu|Baixa", ta)), f"{on}: dos exàmens seguits tenen un nombre d'exercicis diferent")

    # El ZIP
    nom_z, z1 = baixa(pag, "#w-ex-zip")
    comprova(nom_z == f"examen-ud{n}-llavor-5678.zip", f"{on}: el nom del ZIP és {nom_z}")
    zz = zipfile.ZipFile(io.BytesIO(z1))
    comprova(sorted(zz.namelist()) == [f"examen-ud{n}-llavor-5678-alumnat.docx", f"examen-ud{n}-llavor-5678-solucionari.docx"],
             f"{on}: el ZIP porta {zz.namelist()}")

    # Sense llavor, l'original, i el curs a la capçalera
    pag.click("#w-ex-original")
    comprova(pag.input_value("#w-ex-llavor") == "", f"{on}: «Examen original» no buida la llavor")
    pag.fill("#w-ex-curs", "Grup X")
    nom_o, o1 = baixa(pag, "#w-ex-alumnat")
    comprova(nom_o == f"examen-ud{n}-original-alumnat.docx", f"{on}: el nom de l'original és {nom_o}")
    comprova("Grup X" in text_docx(o1)[0], f"{on}: el curs no surt a la capçalera de l'examen")
    pag.fill("#w-ex-curs", "")
    return nex


def main():
    unitats = []
    for dades in sorted(REPO.glob("*/dades/unitats.js")):
        t = dades.read_text(encoding="utf-8")
        for bloc in re.findall(r"^  \{\n?(.*?)^  \},?$", t, re.S | re.M):
            n = re.search(r"\bnum:\s*(\d+)", bloc)
            if n and re.search(r"\bexamen:\s*true", bloc):
                unitats.append((dades.parent.parent.name, int(n[1])))
    comprova(unitats, "cap unitat no diu `examen: true`")
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        ctx = nav.new_context(viewport={"width": 1366, "height": 900}, accept_downloads=True)
        pag = ctx.new_page()
        errors = []
        pag.on("pageerror", lambda e: errors.append(str(e)))
        pag.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        for curs, n in unitats:
            print(f"{curs}/examen.html?u={n}")
            nex = prova_unitat(pag, curs, n)
            print(f"  {nex} exercicis a la previsió; llavors, DOCX, ZIP, original i curs provats")
        comprova(not errors, f"errors de JavaScript: {errors[:3]}")
        nav.close()
    for f in falles:
        print("  ·", f)
    print("Generador d'exàmens: " + ("correcte." if not falles else f"{len(falles)} problemes."))
    sys.exit(1 if falles else 0)


if __name__ == "__main__":
    main()
