# Gera src/fontes/pixel-cg-{400,500,600,700}.woff2: só os glifos "C", "G" e "c" da Pixelify Sans, redesenhados.
#
# Por quê: na Pixelify o "C" maiúsculo tem uma abertura de 65/1000 e parece "0"; o "G" tem o braço de cima
# comprido e parece "6" ("CONTINUE?" virava "0ONTINUE?", "Guilda" virava "6uilda"). A correção encurta os braços
# da direita até a altura do gancho do "6" da própria fonte, então o traço continua sendo o da Pixelify:
#   C: braço de cima e de baixo viram ganchos curtos (abertura grande à direita);
#   G: braço de cima curto e uma barra reta da direita até o meio (sem o "esporão" que fechava um bojo de 6).
#   c (minúsculo, rodada 11): a abertura era de 66/1000 (35 no peso 700) e "Ficha" virava "Fioha" no menu;
#   agora as barras de cima e de baixo vão retas até a borda direita, sem os ganchos (abertura de ~240).
# O CSS põe esta família antes da Pixelify em --font-pixel; com unicode-range só para C, G e c, o resto do texto
# continua na Pixelify.
#
# Licença: a Pixelify Sans é OFL 1.1 sem "Reserved Font Name"; a versão modificada sai com outro nome
# ("b4el Pixel CG") e a mesma licença (public/licencas/pixelify-sans-OFL.txt).
#
# Rodar (uma vez, o resultado vai para o git):
#   python -m venv .venv-fonte && .venv-fonte/Scripts/python -m pip install fonttools brotli
#   .venv-fonte/Scripts/python scripts/fonte-cg.py
import os
import sys

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.varLib.instancer import instantiateVariableFont

ORIGEM = 'node_modules/@fontsource-variable/pixelify-sans/files/pixelify-sans-latin-wght-normal.woff2'
DESTINO = 'src/fontes'
PESOS = (400, 500, 600, 700)
NOME = 'b4el Pixel CG'


def coordenadas(glyf, nome):
    coords, fins, _ = glyf[nome].getCoordinates(glyf)
    return coords, list(fins)


def gerar(peso):
    fonte = instantiateVariableFont(TTFont(ORIGEM), {'wght': peso})
    glyf = fonte['glyf']

    # Altura do gancho de cima do "6" (ponto 9 do contorno externo): o limite dos braços novos.
    seis, _ = coordenadas(glyf, 'six')
    gancho = seis[9][1]

    # C: pontos 9-10 (fim do braço de cima) e 15-16 (fim do braço de baixo).
    c, fins = coordenadas(glyf, 'C')
    assert fins == [19], f'C com contorno inesperado: {fins}'
    interno_cima, interno_baixo = c[11][1], c[13][1]
    baixo = interno_baixo + (interno_cima - gancho)  # gancho de baixo com o mesmo tamanho do de cima
    for i in (9, 10):
        c[i] = (c[i][0], gancho)
    for i in (15, 16):
        c[i] = (c[i][0], baixo)

    # G: o braço de cima encurta até o gancho e o "esporão" que subia por dentro (fechava um bojo, como no 6)
    # vira uma barra reta da direita até o meio. Pontos originais (contorno único de 26): 9-10 fim do braço de cima;
    # 15-22 esporão. Barra nova: de y[17] (base do esporão) até y[9] original (fim do braço antigo), de x[16] até
    # a borda de fora; entre a barra e o gancho fica um vão de um pixel.
    g, fins = coordenadas(glyf, 'G')
    assert fins == [25], f'G com contorno inesperado: {fins}'
    g = list(g)
    base_barra, topo_barra = g[17][1], g[9][1]
    esquerda_barra, direita = g[16][0], g[22][0]
    interno_direito = g[15][0]
    novo_g = g[:9] + [(direita, gancho), (interno_direito, gancho)] + g[11:15] + [
        (interno_direito, base_barra),
        (esquerda_barra, base_barra),
        (esquerda_barra, topo_barra),
        (direita, topo_barra),
    ] + g[23:]

    # c: contorno único de 20 pontos; mantém os cantos arredondados da esquerda (pontos 0-5) e troca o lado direito
    # (ganchos em 6-19) por barras retas: de cima (y5 até y11) e de baixo (y0 até y13), até x8 (a borda de fora).
    cm, fins = coordenadas(glyf, 'c')
    assert fins == [19], f'c com contorno inesperado: {fins}'
    cm = list(cm)
    direita_c, topo_c, interno_cima_c = cm[8][0], cm[5][1], cm[11][1]
    interno_esq_c, interno_baixo_c, base_c = cm[12][0], cm[13][1], cm[0][1]
    novo_c = cm[:6] + [
        (direita_c, topo_c),
        (direita_c, interno_cima_c),
        (interno_esq_c, interno_cima_c),
        (interno_esq_c, interno_baixo_c),
        (direita_c, interno_baixo_c),
        (direita_c, base_c),
    ]

    for nome, novo in (('C', list(c)), ('G', novo_g), ('c', novo_c)):
        glifo = glyf[nome]
        glifo.coordinates = GlyphCoordinates(novo)
        glifo.endPtsOfContours = [len(novo) - 1]
        glifo.flags = bytearray([1] * len(novo))
        glifo.recalcBounds(glyf)

    opcoes = Options()
    opcoes.flavor = 'woff2'
    opcoes.layout_features = []
    opcoes.name_IDs = []
    sub = Subsetter(opcoes)
    sub.populate(unicodes=[ord('C'), ord('G'), ord('c')])
    sub.subset(fonte)

    nome = fonte['name']
    nome.names = []
    for id_, texto in (
        (0, 'Copyright 2021 The Pixelify Sans Project Authors (https://github.com/eifetx/Pixelify-Sans). '
            'Modified C, G and c glyphs for b4el.github.io.'),
        (1, NOME),
        (2, 'Regular'),
        (3, f'{NOME} {peso}'),
        (4, f'{NOME} {peso}'),
        (5, 'Version 1.000'),
        (6, f'b4elPixelCG-{peso}'),
        (13, 'This Font Software is licensed under the SIL Open Font License, Version 1.1.'),
        (14, 'https://openfontlicense.org'),
    ):
        nome.setName(texto, id_, 3, 1, 0x409)
    fonte['OS/2'].usWeightClass = peso

    os.makedirs(DESTINO, exist_ok=True)
    caminho = f'{DESTINO}/pixel-cg-{peso}.woff2'
    fonte.flavor = 'woff2'
    fonte.save(caminho)
    print(caminho, os.path.getsize(caminho), 'bytes', '| gancho', gancho, '| C baixo', baixo)


if __name__ == '__main__':
    for p in PESOS:
        gerar(p)
    sys.exit(0)
