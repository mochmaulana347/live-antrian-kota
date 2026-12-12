#!/usr/bin/env python3
"""Skin Minecraft 64x64 orisinal bertema warga lokal Indonesia.
Digambar prosedural per piksel, bukan skin Steve/Alex, bukan skin orang lain."""
from PIL import Image
import os, json

OUT = os.path.expanduser('~/workspace/package-edit/package/editor/models/skins')
os.makedirs(OUT, exist_ok=True)

def C(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)
def shade(c, f):
    return tuple(max(0, min(255, int(v * f))) for v in c[:3]) + (255,)

# ---- region muka skin 64x64: (x, y, w, h) ----
HEAD = dict(F=(8,8,8,8), B=(24,8,8,8), L=(16,8,8,8), R=(0,8,8,8), T=(8,0,8,8), D=(16,0,8,8))
HAT  = {k:(x+32,y,w,h) for k,(x,y,w,h) in HEAD.items()}
TOR  = dict(F=(20,20,8,12), B=(32,20,8,12), L=(28,20,4,12), R=(16,20,4,12), T=(20,16,8,4), D=(28,16,8,4))
TORO = {k:(x,y+16,w,h) for k,(x,y,w,h) in TOR.items()}
ARMR = dict(F=(44,20,4,12), B=(52,20,4,12), L=(48,20,4,12), R=(40,20,4,12), T=(44,16,4,4), D=(48,16,4,4))
ARML = dict(F=(36,52,4,12), B=(44,52,4,12), L=(40,52,4,12), R=(32,52,4,12), T=(36,48,4,4), D=(40,48,4,4))
ARMR_O = {k:(x,y+16,w,h) for k,(x,y,w,h) in ARMR.items()}
ARML_O = dict(F=(52,52,4,12), B=(60,52,4,12), L=(56,52,4,12), R=(48,52,4,12), T=(52,48,4,4), D=(56,48,4,4))
LEGR = dict(F=(8,20,4,12), B=(16,20,4,12), L=(12,20,4,12), R=(4,20,4,12), T=(8,16,4,4), D=(12,16,4,4))
LEGL = dict(F=(24,52,4,12), B=(32,52,4,12), L=(28,52,4,12), R=(20,52,4,12), T=(24,48,4,4), D=(28,48,4,4))
LEGR_O = {k:(x,y+16,w,h) for k,(x,y,w,h) in LEGR.items()}
LEGL_O = dict(F=(8,56,4,12), B=(16,56,4,12), L=(12,56,4,12), R=(4,56,4,12), T=(8,52,4,4), D=(12,52,4,4))

class Skin:
    def __init__(self, kulit):
        self.img = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
        self.kulit = C(kulit)
    def px(self, rect, x, y, c):
        rx, ry, w, h = rect
        if 0 <= x < w and 0 <= y < h:
            self.img.paste(c, (rx + x, ry + y, rx + x + 1, ry + y + 1))
    def fill(self, rect, c, x0=0, y0=0, x1=None, y1=None):
        rx, ry, w, h = rect
        x1 = w if x1 is None else x1; y1 = h if y1 is None else y1
        self.img.paste(c, (rx + x0, ry + y0, rx + x1, ry + y1))
    def allfaces(self, part, c, side_f=0.88, back_f=0.8):
        self.fill(part['F'], c); self.fill(part['B'], shade(c, back_f))
        self.fill(part['L'], shade(c, side_f)); self.fill(part['R'], shade(c, side_f))
        self.fill(part['T'], shade(c, 1.06)); self.fill(part['D'], shade(c, 0.7))
    def rows(self, part, y0, y1, c):
        for k in 'FBLR': self.fill(part[k], shade(c, 1 if k == 'F' else .85), 0, y0, None, y1)
    def save(self, name):
        self.img.save(os.path.join(OUT, name))
        print('skin', name)

# ---------- pola ----------
def batik(s, part, dasar, motif, y0=0, y1=12):
    d, m = C(dasar), C(motif)
    for k in 'FBLR':
        r = part[k]; s.fill(r, shade(d, 1 if k == 'F' else .85), 0, y0, None, y1)
        for y in range(y0, y1):
            for x in range(r[2]):
                if (x + y) % 5 == 0: s.px(r, x, y, m)
                elif (x - y) % 5 == 3: s.px(r, x, y, shade(m, .8))
def sarung(s, part, dasar, garis, y0=0, y1=12):
    d, g = C(dasar), C(garis)
    for k in 'FBLR':
        r = part[k]; s.fill(r, shade(d, 1 if k == 'F' else .85), 0, y0, None, y1)
        for y in range(y0, y1):
            for x in range(r[2]):
                if x % 2 == 0 or y % 4 == 0: s.px(r, x, y, shade(g, 1 if k == 'F' else .85))
def bunga(s, part, dasar, b1, b2, y0=0, y1=12):
    d = C(dasar)
    for k in 'FBLR':
        r = part[k]; s.fill(r, shade(d, 1 if k == 'F' else .85), 0, y0, None, y1)
        for y in range(y0, y1):
            for x in range(r[2]):
                if (x * 3 + y * 5) % 7 == 0: s.px(r, x, y, C(b1))
                elif (x * 5 + y * 2) % 9 == 0: s.px(r, x, y, C(b2))

# ---------- wajah & rambut ----------
def wajah(s, rambut='#1c1512', gaya='pendek', kumis=False, jenggot=False, kacamata=False,
          alis_tebal=True, bibir='#8a4b3a', kerudung=None, peci=None, topi=None, helm=None, caping=None):
    k = s.kulit
    s.allfaces(HEAD, k)
    s.fill(HEAD['F'], shade(k, 1.03))
    F = HEAD['F']
    # telinga
    for r in (HEAD['L'], HEAD['R']):
        s.fill(r, shade(k, .92), 3, 3, 5, 6)
    # mata
    putih, iris = C('#ffffff'), C('#2a1a12')
    s.px(F,1,3,putih); s.px(F,2,3,iris); s.px(F,5,3,iris); s.px(F,6,3,putih)
    # alis
    a = C(rambut)
    s.px(F,1,2,a); s.px(F,2,2,shade(a,1.4)); s.px(F,5,2,shade(a,1.4)); s.px(F,6,2,a)
    if not alis_tebal:
        s.px(F,1,2,shade(k,1.03)); s.px(F,6,2,shade(k,1.03))
    # hidung + mulut
    s.px(F,3,4,shade(k,.9)); s.px(F,4,4,shade(k,.9)); s.px(F,3,5,shade(k,.84)); s.px(F,4,5,shade(k,.84))
    s.fill(F, C(bibir), 3, 6, 5, 7)
    # pipi
    s.px(F,0,5,shade(k,.96)); s.px(F,7,5,shade(k,.96))
    if kumis:
        s.fill(F, a, 2, 5, 6, 6)
        s.fill(F, C(bibir), 3, 6, 5, 7)
    if jenggot:
        s.fill(F, a, 2, 6, 6, 8); s.px(F,1,7,a); s.px(F,6,7,a); s.fill(F, C(bibir), 3, 6, 5, 7)
        for r in (HEAD['L'], HEAD['R']): s.fill(r, shade(a,.9), 0, 6, None, 8)
        s.fill(HEAD['B'], shade(a,.85), 0, 5, None, 8)
    if kacamata:
        g = C('#222222')
        for x in (0,1,2,5,6,7): s.px(F,x,2,g)
        for x in (0,3,4,7): s.px(F,x,3,g)
        for x in (0,1,2,5,6,7): s.px(F,x,4,g)
    # rambut dasar
    if gaya == 'pendek':
        s.fill(HEAD['T'], a); s.fill(HEAD['B'], shade(a,.85), 0, 0, None, 5)
        for r in (HEAD['L'], HEAD['R']): s.fill(r, shade(a,.92), 0, 0, None, 3)
        s.fill(F, a, 0, 0, None, 1); s.px(F,0,1,a); s.px(F,7,1,a); s.px(F,3,1,a); s.px(F,4,1,a)
        # overlay rambut bervolume
        s.fill(HAT['T'], shade(a,1.08)); s.fill(HAT['B'], shade(a,.9), 0, 0, None, 4)
        for r in (HAT['L'], HAT['R']): s.fill(r, a, 0, 0, None, 2)
        s.fill(HAT['F'], a, 0, 0, None, 1)
    elif gaya == 'panjang':
        s.fill(HEAD['T'], a); s.fill(HEAD['B'], shade(a,.85), 0, 0, None, 8)
        for r in (HEAD['L'], HEAD['R']): s.fill(r, shade(a,.92), 0, 0, None, 7)
        s.fill(F, a, 0, 0, None, 1); s.px(F,0,1,a); s.px(F,0,2,a); s.px(F,0,3,a); s.px(F,7,1,a); s.px(F,7,2,a); s.px(F,7,3,a)
        s.fill(HAT['T'], shade(a,1.08)); s.fill(HAT['B'], shade(a,.9), 0, 0, None, 8)
        for r in (HAT['L'], HAT['R']): s.fill(r, a, 0, 0, None, 6)
        s.fill(HAT['F'], a, 0, 0, None, 1)
    elif gaya == 'sanggul':
        s.fill(HEAD['T'], a); s.fill(HEAD['B'], shade(a,.85), 0, 0, None, 6)
        for r in (HEAD['L'], HEAD['R']): s.fill(r, shade(a,.92), 0, 0, None, 4)
        s.fill(F, a, 0, 0, None, 1); s.px(F,0,1,a); s.px(F,7,1,a)
        s.fill(HAT['T'], shade(a,1.08)); s.fill(HAT['B'], shade(a,.95), 1, 0, 7, 3)  # sanggul
        s.fill(HAT['B'], shade(a,.9), 0, 3, None, 5)
        for r in (HAT['L'], HAT['R']): s.fill(r, a, 0, 0, None, 2)
        s.fill(HAT['F'], a, 0, 0, None, 1)
    elif gaya == 'botak':
        s.fill(HEAD['B'], shade(a,.85), 0, 2, None, 5)
        for r in (HEAD['L'], HEAD['R']): s.fill(r, shade(a,.92), 0, 3, None, 5)
    if peci:
        p = C(peci)
        s.fill(HAT['T'], shade(p,1.15))
        for k2 in 'FBLR':
            s.fill(HAT[k2], shade(p, 1 if k2=='F' else .85), 0, 0, None, 3)
            s.fill(HAT[k2], shade(p,1.45), 0, 0, None, 1)
        s.fill(HEAD['T'], p)
    if kerudung:
        kd = C(kerudung)
        s.fill(HAT['T'], shade(kd,1.06))
        s.fill(HAT['B'], shade(kd,.85))
        for r in (HAT['L'], HAT['R']): s.fill(r, shade(kd,.92))
        # bingkai wajah di muka depan
        s.fill(HAT['F'], kd, 0, 0, None, 2); s.fill(HAT['F'], kd, 0, 2, 1, 8); s.fill(HAT['F'], kd, 7, 2, 8, 8)
        s.fill(HAT['F'], shade(kd,.95), 0, 7, None, 8)
        s.fill(HEAD['T'], kd); s.fill(HEAD['B'], shade(kd,.85))
        for r in (HEAD['L'], HEAD['R']): s.fill(r, shade(kd,.92))
    if topi:  # topi pet satpam
        p = C(topi)
        s.fill(HAT['T'], shade(p,1.1))
        for k2 in 'BLR': s.fill(HAT[k2], shade(p,.85), 0, 0, None, 3)
        s.fill(HAT['F'], p, 0, 0, None, 3)
        s.fill(HAT['F'], shade(p,.7), 0, 3, None, 4)   # pet/brim
        s.px(HAT['F'],3,1,C('#f2c14e')); s.px(HAT['F'],4,1,C('#f2c14e'))
    if helm:
        hm = C(helm)
        s.fill(HAT['T'], shade(hm,1.12))
        s.fill(HAT['B'], shade(hm,.85), 0, 0, None, 6)
        for r in (HAT['L'], HAT['R']): s.fill(r, shade(hm,.92), 0, 0, None, 6)
        s.fill(HAT['F'], hm, 0, 0, None, 3)
        s.fill(HAT['F'], shade(hm,.75), 0, 3, None, 4)  # visor
        s.fill(HAT['F'], C('#f5f5f5'), 3, 0, 5, 3)      # strip putih
        s.px(HAT['L'],3,6,C('#333333')); s.px(HAT['R'],4,6,C('#333333'))  # tali dagu
    if caping:
        cp = C(caping)
        s.fill(HAT['T'], shade(cp,1.05))
        # anyaman caping
        for y in range(8):
            for x in range(8):
                if (x+y) % 2 == 0: s.px(HAT['T'], x, y, shade(cp,.88))
        for k2 in 'FBLR':
            s.fill(HAT[k2], shade(cp, 1 if k2=='F' else .88), 0, 0, None, 2)
            for x in range(HAT[k2][2]):
                if x % 2 == 0: s.px(HAT[k2], x, 1, shade(cp,.82))
            s.fill(HAT[k2], shade(cp,.62), 0, 2, None, 3)  # tepi caping

def lengan(s, warna, y_sleeve=12, kulit_tangan=True):
    for part in (ARMR, ARML):
        s.allfaces(part, s.kulit)
        s.rows(part, 0, y_sleeve, C(warna))
        if kulit_tangan and y_sleeve < 12:
            s.rows(part, 10, 12, s.kulit)
def celana(s, warna, y1=12, sepatu='#26221f'):
    for part in (LEGR, LEGL):
        s.allfaces(part, C(warna))
        if sepatu: s.rows(part, 10, 12, C(sepatu))
def sandal(s):
    for part in (LEGR, LEGL):
        s.rows(part, 11, 12, C('#5a4028'))
        s.px(part['F'], 1, 10, C('#5a4028')); s.px(part['F'], 2, 10, C('#5a4028'))

SKINS = []
def daftar(id_, nama, berkas):
    SKINS.append(dict(id=id_, nama=nama, berkas=berkas, model='classic', lokal=True))

# 1 Pak RT — batik cokelat, peci, kumis
s = Skin('#b97a4e'); wajah(s, kumis=True, peci='#17130f')
batik(s, TOR, '#7a4a21', '#e8c98a')
s.fill(TOR['F'], s.kulit, 3, 0, 5, 2)               # kerah V
for y in range(2, 11, 2): s.px(TOR['F'], 3, y, C('#3a2812'))
batik(s, ARMR, '#7a4a21', '#e8c98a', 0, 7); batik(s, ARML, '#7a4a21', '#e8c98a', 0, 7)
for part in (ARMR, ARML): s.rows(part, 7, 12, s.kulit)
celana(s, '#232323'); s.save('lokal-pak-rt.png'); daftar('pak-rt','Pak RT','lokal-pak-rt.png')

# 2 Bapak ronda — jaket gelap, sarung di pinggang+bahu, senter
s = Skin('#a96a3f'); wajah(s, kumis=True, gaya='pendek')
s.allfaces(TOR, C('#2e3a46'))
s.fill(TOR['F'], C('#222b34'), 3, 0, 5, 12)          # resleting
s.px(TOR['F'],1,3,C('#c8d2da')); s.px(TOR['F'],6,3,C('#c8d2da'))
sarung(s, TORO, '#5b3a8c', '#9a7fc4', 7, 12)         # sarung melilit pinggang
for i in range(6): s.px(TORO['F'], i, 1+i, C('#5b3a8c'))  # sarung menyilang bahu
lengan(s, '#2e3a46', 10)
s.rows(ARMR, 10, 12, C('#3a3a3a')); s.px(ARMR['F'],1,10,C('#ffe27a')); s.px(ARMR['F'],2,10,C('#ffe27a'))  # senter
celana(s, '#3a3f45'); sandal(s); s.save('lokal-bapak-ronda.png'); daftar('bapak-ronda','Bapak Ronda','lokal-bapak-ronda.png')

# 3 Bapak warung kopi — kaus putih, sarung, handuk bahu
s = Skin('#c98a5a'); wajah(s, kumis=True)
s.allfaces(TOR, C('#f0ead8'))
s.fill(TOR['F'], shade(C('#f0ead8'),.92), 3, 0, 5, 1)
s.fill(TORO['F'], C('#3f7fbf'), 0, 0, 2, 6)          # handuk di bahu
s.fill(TORO['B'], C('#35709f'), 6, 0, 8, 6)
lengan(s, '#f0ead8', 5)
sarung(s, LEGR, '#27548c', '#e8e3d0', 0, 11); sarung(s, LEGL, '#27548c', '#e8e3d0', 0, 11)
for part in (LEGR, LEGL): s.rows(part, 11, 12, s.kulit)
sandal(s); s.save('lokal-bapak-warung.png'); daftar('bapak-warung','Bapak Warung Kopi','lokal-bapak-warung.png')

# 4 Ibu daster — daster bunga, sanggul
s = Skin('#c98a5a'); wajah(s, gaya='sanggul', alis_tebal=False, bibir='#b05a4a')
bunga(s, TOR, '#d94f70', '#ffd94d', '#ffffff')
s.fill(TOR['F'], s.kulit, 3, 0, 5, 1)
bunga(s, ARMR, '#d94f70', '#ffd94d', '#ffffff', 0, 4); bunga(s, ARML, '#d94f70', '#ffd94d', '#ffffff', 0, 4)
for part in (ARMR, ARML): s.rows(part, 4, 12, s.kulit)
bunga(s, LEGR, '#d94f70', '#ffd94d', '#ffffff', 0, 7); bunga(s, LEGL, '#d94f70', '#ffd94d', '#ffffff', 0, 7)
for part in (LEGR, LEGL): s.rows(part, 7, 12, s.kulit)
sandal(s); s.save('lokal-ibu-daster.png'); daftar('ibu-daster','Ibu Daster','lokal-ibu-daster.png')

# 5 Ibu kerudung — kerudung ungu, gamis
s = Skin('#bd7f52'); wajah(s, gaya='botak', alis_tebal=False, bibir='#a8503f', kerudung='#7b4fa6')
s.allfaces(TOR, C('#8e63b8'))
s.rows(TORO, 0, 5, C('#7b4fa6'))                     # drape kerudung di dada
s.px(TORO['F'],3,4,C('#f2c14e')); s.px(TORO['F'],4,4,C('#f2c14e'))  # bros
lengan(s, '#8e63b8', 11)
for part in (LEGR, LEGL): s.allfaces(part, C('#7b4fa6')); s.rows(part, 11, 12, C('#3a2a4a'))
s.save('lokal-ibu-kerudung.png'); daftar('ibu-kerudung','Ibu Kerudung','lokal-ibu-kerudung.png')

# 6 Mas ojol — jaket hijau, helm
s = Skin('#b97a4e'); wajah(s, helm='#1fa84f')
s.allfaces(TOR, C('#1fa84f'))
s.fill(TOR['F'], C('#f5f5f5'), 0, 4, 8, 6)           # strip reflektor
s.fill(TOR['B'], C('#e8e8e8'), 0, 4, 8, 6)
s.fill(TOR['F'], C('#157a38'), 3, 0, 5, 12)
lengan(s, '#1fa84f', 11)
for part in (ARMR, ARML): s.rows(part, 6, 7, C('#f5f5f5'))
celana(s, '#26262b'); s.save('lokal-mas-ojol.png'); daftar('mas-ojol','Mas Ojol','lokal-mas-ojol.png')

# 7 Satpam — seragam biru tua, topi pet, badge
s = Skin('#a96a3f'); wajah(s, kumis=True, topi='#1d2f52')
s.allfaces(TOR, C('#24365e'))
s.fill(TOR['F'], C('#f2c14e'), 1, 2, 3, 4)           # badge
s.fill(TOR['F'], C('#d8dee8'), 5, 2, 7, 3)           # name tag
for y in range(1, 10, 2): s.px(TOR['F'], 4, y, C('#c8cfda'))
s.rows(TOR, 10, 12, C('#141414')); s.px(TOR['F'],3,10,C('#f2c14e')); s.px(TOR['F'],4,10,C('#f2c14e'))
lengan(s, '#24365e', 11)
for part in (ARMR, ARML): s.rows(part, 0, 2, C('#f2c14e'))  # epaulet
celana(s, '#1a2438'); s.save('lokal-satpam.png'); daftar('satpam','Satpam','lokal-satpam.png')

# 8 Petani lokal — caping, baju lusuh, celana digulung
s = Skin('#9c6238'); wajah(s, kumis=True, caping='#d9b96a')
s.allfaces(TOR, C('#7d8c5a'))
for y in range(12):
    for x in range(8):
        if (x*7+y*3) % 11 == 0: s.px(TOR['F'], x, y, shade(C('#7d8c5a'), .8))
s.fill(TOR['F'], s.kulit, 3, 0, 5, 2)
lengan(s, '#7d8c5a', 6)
celana(s, '#5a4a38', sepatu=None)
for part in (LEGR, LEGL): s.rows(part, 8, 12, s.kulit)
sandal(s); s.save('lokal-petani.png'); daftar('petani-lokal','Petani Lokal','lokal-petani.png')

# 9 Anak SD — putih-merah, tas
s = Skin('#c98a5a'); wajah(s, alis_tebal=False)
s.allfaces(TOR, C('#f7f7f7'))
s.fill(TOR['F'], C('#d92b2b'), 3, 0, 5, 3)           # dasi/syal merah
s.fill(TORO['B'], C('#2b6fd9'), 1, 1, 7, 10)         # tas punggung
s.fill(TORO['B'], C('#f2c14e'), 3, 4, 5, 6)
s.fill(TORO['F'], C('#2b6fd9'), 0, 0, 2, 8); s.fill(TORO['F'], C('#2b6fd9'), 6, 0, 8, 8)
lengan(s, '#f7f7f7', 5)
celana(s, '#d92b2b'); s.rows(LEGR, 7, 10, s.kulit); s.rows(LEGL, 7, 10, s.kulit)
s.save('lokal-anak-sd.png'); daftar('anak-sd','Anak SD','lokal-anak-sd.png')

# 10 Anak SMP — putih-biru, tas
s = Skin('#bd7f52'); wajah(s, alis_tebal=False)
s.allfaces(TOR, C('#f7f7f7'))
s.fill(TOR['F'], C('#27408c'), 3, 0, 5, 4)           # dasi biru
s.px(TOR['F'],1,2,C('#d92b2b')); s.px(TOR['F'],2,2,C('#ffffff'))  # badge bendera kecil
s.fill(TORO['B'], C('#333a45'), 1, 1, 7, 10)
s.fill(TORO['F'], C('#333a45'), 0, 0, 2, 8); s.fill(TORO['F'], C('#333a45'), 6, 0, 8, 8)
lengan(s, '#f7f7f7', 5)
celana(s, '#27408c'); s.save('lokal-anak-smp.png'); daftar('anak-smp','Anak SMP','lokal-anak-smp.png')

# 11 Mbak kasir — polo merah-biru generik, ponytail
s = Skin('#d09a68'); wajah(s, gaya='panjang', alis_tebal=False, bibir='#b05a4a')
s.allfaces(TOR, C('#d92b3a'))
s.rows(TOR, 6, 12, C('#27408c'))
s.fill(TOR['F'], C('#ffffff'), 3, 0, 5, 1)
s.fill(TOR['F'], C('#ffffff'), 5, 2, 7, 3)           # name tag polos
lengan(s, '#d92b3a', 5)
celana(s, '#2b2f38'); s.save('lokal-mbak-kasir.png'); daftar('mbak-kasir','Mbak Kasir','lokal-mbak-kasir.png')

# 12 Kakek sarung + peci, jenggot abu
s = Skin('#a96a3f'); wajah(s, rambut='#c9c9c9', jenggot=True, peci='#17130f', alis_tebal=False)
s.allfaces(TOR, C('#efe8d8'))                        # baju koko
for y in range(1, 11, 2): s.px(TOR['F'], 4, y, C('#b8ac90'))
lengan(s, '#efe8d8', 11)
sarung(s, LEGR, '#3f6b4f', '#7fae8f', 0, 11); sarung(s, LEGL, '#3f6b4f', '#7fae8f', 0, 11)
for part in (LEGR, LEGL): s.rows(part, 11, 12, s.kulit)
sandal(s); s.save('lokal-kakek-sarung.png'); daftar('kakek-sarung','Kakek Sarung','lokal-kakek-sarung.png')

# 13 Nenek kebaya — sanggul abu, kebaya teal, kain batik
s = Skin('#bd7f52'); wajah(s, rambut='#c9c9c9', gaya='sanggul', alis_tebal=False, bibir='#9c4a3d')
s.allfaces(TOR, C('#1f7a72'))
s.fill(TOR['F'], s.kulit, 3, 0, 5, 3)                # leher kebaya V
s.px(TOR['F'],3,3,C('#f2c14e')); s.px(TOR['F'],4,3,C('#f2c14e'))  # bros
s.fill(TOR['F'], shade(C('#1f7a72'),.8), 2, 0, 3, 4); s.fill(TOR['F'], shade(C('#1f7a72'),.8), 5, 0, 6, 4)
lengan(s, '#1f7a72', 11)
batik(s, LEGR, '#6b3f1d', '#e8c98a', 0, 11); batik(s, LEGL, '#6b3f1d', '#e8c98a', 0, 11)
for part in (LEGR, LEGL): s.rows(part, 11, 12, s.kulit)
sandal(s); s.save('lokal-nenek-kebaya.png'); daftar('nenek-kebaya','Nenek Kebaya','lokal-nenek-kebaya.png')

# 14 Bapak kantor/guru — kemeja biru muda, dasi, kacamata
s = Skin('#c98a5a'); wajah(s, kacamata=True)
s.allfaces(TOR, C('#a8c8e8'))
s.fill(TOR['F'], C('#8c2b3a'), 3, 0, 5, 8)           # dasi
s.px(TOR['F'],1,3,C('#5a7fa8')); s.px(TOR['F'],2,3,C('#5a7fa8'))  # kantong
s.rows(TOR, 10, 12, C('#26221f'))
lengan(s, '#a8c8e8', 11)
celana(s, '#2e3440'); s.save('lokal-bapak-kantor.png'); daftar('bapak-kantor','Bapak Kantor','lokal-bapak-kantor.png')

# ---- update manifest ----
mp = os.path.join(OUT, 'manifest.json')
man = json.load(open(mp))
lama = [x for x in man['skins'] if not x.get('lokal')]
man['skins'] = lama + SKINS
man['catatan_lokal'] = 'Skin lokal Indonesia: orisinal digambar prosedural di kode (bukan Steve/Alex, bukan skin orang lain).'
json.dump(man, open(mp, 'w'), indent=1, ensure_ascii=False)
print('manifest total', len(man['skins']))

# ---- contact sheet tampak depan untuk QA visual ----
def front_view(path):
    im = Image.open(path).convert('RGBA')
    cv = Image.new('RGBA', (16, 32), (0,0,0,0))
    def blit(src, dst):
        cv.alpha_composite(im.crop((src[0], src[1], src[0]+src[2], src[1]+src[3])), (dst[0], dst[1]))
    blit(ARMR['F'], (0, 8)); blit(ARML['F'], (12, 8))
    blit(LEGR['F'], (4, 20)); blit(LEGL['F'], (8, 20))
    blit(TOR['F'], (4, 8)); blit(HEAD['F'], (4, 0))
    blit(ARMR_O['F'], (0, 8)); blit(ARML_O['F'], (12, 8))
    blit(LEGR_O['F'], (4, 20)); blit(LEGL_O['F'], (8, 20))
    blit(TORO['F'], (4, 8)); blit(HAT['F'], (4, 0))
    return cv
sheet = Image.new('RGBA', (16*7*6, 32*2*6), (240, 238, 230, 255))
for i, sk in enumerate(SKINS):
    fv = front_view(os.path.join(OUT, sk['berkas'])).resize((96, 192), Image.NEAREST)
    sheet.alpha_composite(fv, ((i % 7) * 96, (i // 7) * 192))
sheet.save('/tmp/skin-lokal-sheet.png')
print('sheet ok', len(SKINS))
