import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

src, out = sys.argv[1], sys.argv[2]
W, H = 1280, 720
im = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)
im = im.filter(ImageFilter.UnsharpMask(1.2, 50, 2))
d = ImageDraw.Draw(im)

F_TIT = ImageFont.truetype('C:/Windows/Fonts/ROCKEB.TTF', 124)
F_ANO = ImageFont.truetype('C:/Windows/Fonts/ROCKEB.TTF', 74)

def texto(xc, y, s, font, fill, stroke, sw):
    w = d.textlength(s, font=font)
    x = xc - w / 2
    d.text((x + 5, y + 6), s, font=font, fill=(0, 0, 0, 120), stroke_width=sw, stroke_fill=(0, 0, 0))
    d.text((x, y), s, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke)
    return x, w

# Título principal: preto com contorno branco fino (legível em céu claro)
bs = 84
wt = d.textlength('VIETNÃ', font=F_TIT)
gx1 = W - 34 - bs - 20 - wt
xc = gx1 + wt / 2
x, w = texto(xc, 34, 'VIETNÃ', F_TIT, (15, 15, 15), (255, 255, 255), 5)
# Anos em amarelo do canal com contorno preto
texto(xc + (bs + 20) / 2, 178, '1955 – 1975', F_ANO, (247, 205, 36), (15, 15, 15), 7)

# Emblema: estrela branca em quadrado verde-oliva (à direita do título)
bx, by = int(x + w + 20), 60
d.rounded_rectangle((bx, by, bx + bs, by + bs), 10, fill=(84, 92, 58), outline=(20, 20, 20), width=4)
cx, cy, r = bx + bs / 2, by + bs / 2, bs * 0.36
d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(240, 240, 230), width=5)
import math
pts = []
for k in range(10):
    a = -math.pi / 2 + k * math.pi / 5
    rr = r * 0.82 if k % 2 == 0 else r * 0.33
    pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
d.polygon(pts, fill=(240, 240, 230))

im.save(out, quality=95)
print('ok', out)
