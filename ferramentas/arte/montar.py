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
    im.save(IMG / f'{f.stem}.webp', quality=80, method=6)

rosto = abrir('retrato-sloth')
for tam, nome in ((512, 'icone-512'), (192, 'icone-192'), (180, 'apple-touch-icon'), (48, 'favicon-48')):
    im = rosto.resize((tam, tam), Image.LANCZOS)
    if nome == 'apple-touch-icon':
        fundo = Image.new('RGBA', im.size, '#efe3c6')
        fundo.alpha_composite(im)
        im = fundo.convert('RGB')
    im.save(IMG / f'{nome}.png', optimize=True)

# cartão de compartilhamento: cena + Sloth + nome
cena = abrir('cena').resize((1326, 630), Image.LANCZOS)
og = Image.new('RGBA', (1200, 630))
og.paste(cena, (-126, 0))
sl = abrir('sloth')
sl = sl.resize((int(sl.width * .56), int(sl.height * .56)), Image.LANCZOS)
og.alpha_composite(sl, (660, 145))
lg = abrir('logo')
lg = lg.resize((560, int(lg.height * 560 / lg.width)), Image.LANCZOS)
og.alpha_composite(lg, (90, 250))
og.convert('RGB').save(IMG / 'og.jpg', quality=86, optimize=True)
print(sum(f.stat().st_size for f in IMG.iterdir()) // 1024, 'KB em img/')
