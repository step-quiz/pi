# comu/vendor/ — third-party libraries (no CDN, no build step)

The site has no external resource (`comu/docs/SITE-MAP.md`), so the two libraries the exam generator needs in the
browser are copied here exactly as published on npm. They are loaded only by `comu/js/examen.js`
(the page `CURS/examen.html`); Node (the Codespace) uses its own `node_modules` instead.

| File | Library | Version | Licence |
|---|---|---|---|
| `docx-9.6.1.iife.js` | [docx](https://github.com/dolanmiu/docx) — builds the .docx (`dist/index.iife.js`, global `docx`) | 9.6.1 | MIT, see `LICENSE-docx.txt` |
| `jszip-3.10.1.min.js` | [JSZip](https://stuk.github.io/jszip/) — zips and edits the .docx (`dist/jszip.min.js`, global `JSZip`) | 3.10.1 | MIT or GPL-3.0-or-later; used under the MIT terms below |

JSZip, MIT terms: Copyright (c) 2009-2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso.
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files, to deal in the software without restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell copies, subject to the inclusion of the copyright
notice and this permission notice in all copies or substantial portions of the software. The software is provided
"as is", without warranty of any kind.

To update a library: install it from npm in a scratch folder, copy the file named above into this folder under its new
version name, change the two `<script>` paths in `comu/js/examen.js`, and run `python3 comu/eines/prova_examen.py`.
