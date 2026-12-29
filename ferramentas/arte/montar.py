"""Converte as peças de crochê (PNG do render.mjs) nas imagens do jogo em img/.

Uso: node ferramentas/arte/render.mjs - /tmp/pecas && python3 ferramentas/arte/montar.py /tmp/pecas
"""
import sys
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
ORIG, IMG = Path(sys.argv[1]), RAIZ / 'img'
IMG.mkdir(exist_ok=True)


def abrir(n):
    return Image.open(ORIG / f'{n}.png').convert('RGBA')


for f in sorted(ORIG.glob('*.png')):
    im = Image.open(f).convert('RGBA')
    if f.stem in ('cena', 'cena-cel', 'parede', 'tecido'):
        im = im.convert('RGB')
    if f.stem.startswith('retrato'):
        im = im.resize((280, 280), Image.LANCZOS)
    if f.stem.startswith('selo'):
        im = im.resize((240, 240), Image.LANCZOS)
    im.save(IMG / f'{f.stem}.webp', quality=62 if f.stem.startswith("cena") else 80, method=6)

rosto = abrir('retrato-sloth')
for tam, nome in ((512, 'icone-512'), (192, 'icone-192'), (180, 'apple-touch-icon'), (48, 'favicon-48')):
    im = rosto.resize((tam, tam), Image.LANCZOS)
    if nome == 'apple-touch-icon':
        fundo = Image.new('RGBA', im.size, '#efe3c6')
        fundo.alpha_composite(im)
        im = fundo.convert('RGB')
    if tam > 200:
        im = im.quantize(200, method=Image.Quantize.FASTOCTREE)
    im.save(IMG / f'{nome}.png', optimize=True)

# cartão de compartilhamento: cena + Sloth + nome
cena = abrir('cena').resize((1326, 630), Image.LANCZOS)
og = Image.new('RGBA', (1200, 630))
og.paste(cena, (-126, 0))
sl = abrir('sloth')
sl = sl.resize((int(sl.width * .48), int(sl.height * .48)), Image.LANCZOS)
og.alpha_composite(sl, (715, 92))
# o nome fica num papel com barra de crochê: as nove fatias de papel.png, como no CSS
pa = abrir('papel')
L, A, F = 620, 300, 44
cx = Image.new('RGBA', (L, A))
b = 80
canto = lambda x, y: pa.crop((x, y, x + b, y + b)).resize((F, F), Image.LANCZOS)
lado = pa.crop((b, 0, pa.width - b, b)).resize((int((pa.width - 2 * b) * F / b), F), Image.LANCZOS)
baixo = pa.crop((b, pa.height - b, pa.width - b, pa.height)).resize(lado.size, Image.LANCZOS)
esq = pa.crop((0, b, b, pa.height - b)).resize((F, lado.width), Image.LANCZOS)
dire = pa.crop((pa.width - b, b, pa.width, pa.height - b)).resize((F, lado.width), Image.LANCZOS)
def faixa(im, w, h):
    n = max(1, round((w / im.width) if h == F else (h / im.height)))
    r = Image.new('RGBA', (w, h))
    for i in range(n):
        t = im.resize((w // n + 1, h) if h == F else (w, h // n + 1), Image.LANCZOS)
        r.paste(t, (i * w // n, 0) if h == F else (0, i * h // n))
    return r
cx.paste((255, 250, 240, 255), (F - 6, F - 6, L - F + 6, A - F + 6))
for im, p in ((faixa(lado, L - 2 * F, F), (F, 0)), (faixa(baixo, L - 2 * F, F), (F, A - F)), (faixa(esq, F, A - 2 * F), (0, F)), (faixa(dire, F, A - 2 * F), (L - F, F)),
              (canto(0, 0), (0, 0)), (canto(pa.width - b, 0), (L - F, 0)), (canto(0, pa.height - b), (0, A - F)), (canto(pa.width - b, pa.height - b), (L - F, A - F))):
    cx.alpha_composite(im, p)
og.alpha_composite(cx, (40, 165))
lg = abrir('logo')
lg = lg.resize((520, int(lg.height * 520 / lg.width)), Image.LANCZOS)
og.alpha_composite(lg, (90, 260))
og.convert('RGB').save(IMG / 'og.jpg', quality=86, optimize=True)
print(sum(f.stat().st_size for f in IMG.iterdir()) // 1024, 'KB em img/')
