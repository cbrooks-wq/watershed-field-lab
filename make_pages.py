from pathlib import Path
root=Path(__file__).parent
pages={'index':'Biology Final Review','prairie':'Prairie Food Web','stream':'Stream Data and Study Design','selection':'Natural Selection and Evidence','carbon':'Carbon and Energy','genes':'From DNA to Protein','cross':'Inheritance and Cell Division'}
for name,title in pages.items():
    (root/f'{name}.html').write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | Watershed Field Lab</title><link rel="stylesheet" href="style.css">
<script defer src="stations.js"></script><script defer src="app.js"></script></head>
<body data-page="{name}"><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="brand" href="index.html">Watershed Field Lab</a><button id="projector" type="button" aria-pressed="false">Projector mode</button></header>
<main id="main" class="wrap" tabindex="-1"><noscript>Enable JavaScript to run the models and practice activities.</noscript></main></body></html>
''')
