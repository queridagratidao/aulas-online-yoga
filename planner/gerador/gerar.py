"""Gera o planner Acessivel Yoga (A4, campos preenchiveis). Posicoes em mm."""
import fitz, subprocess, pathlib, html

BASE = pathlib.Path(__file__).resolve().parent
CHROME = r'C:/Program Files/Google/Chrome/Application/chrome.exe'
PURPLE, PINK, INK = '#75519c', '#c2577f', '#2c2c2c'
LILAS, MENTA, OLIVA, OURO = '#B794D4', '#D9FBE9', '#4A6741', '#C8A96E'
LILAC, BLUSH, BUTTER, SAGE, CREAM = '#eee4f6', '#fbe6ed', '#f8efd9', '#e3f7ec', '#FAF8F4'
TINTS = [(BLUSH, PINK), (LILAC, PURPLE), (SAGE, OLIVA), (BUTTER, '#94732f')]
DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']


class Page:
    tipo = ''
    def __init__(self, bg=CREAM):
        self.h, self.fields, self.links, self.bg = [], [], [], bg

    def box(self, x, y, w, h, fill='none', r=0, stroke=None, extra=''):
        b = f'border:{stroke};' if stroke else ''
        self.h.append(f'<div style="left:{x}mm;top:{y}mm;width:{w}mm;height:{h}mm;background:{fill};border-radius:{r}mm;{b}{extra}"></div>')

    def text(self, x, y, w, s, size=10, color=INK, script=False, align='left', weight=None, extra=''):
        fam = "'Dancing Script'" if script else "'Quicksand'"
        wt = weight or (700 if script else 500)
        self.h.append(f'<div style="left:{x}mm;top:{y}mm;width:{w}mm;font:{wt} {size}pt/1.25 {fam};color:{color};text-align:{align};{extra}">{s}</div>')

    def line(self, x, y, w, color='#e9c3d3'):
        self.box(x, y, w, 0, extra=f'border-top:.25mm solid {color};')

    def write(self, x, y, w, color='#e9c3d3', h=6.4, value='', name=None):
        """linha de escrever com campo digitavel"""
        self.line(x, y, w, color)
        self.fields.append(('text', x, y - h, w, h, value, name))

    def check(self, x, y, s=4.2, color=PINK, round_=True, name=None):
        self.box(x, y, s, s, '#fff', s / 2 if round_ else .8, f'.35mm solid {color}')
        self.fields.append(('check', x, y, s, s, '', name))

    def svg(self, x, y, w, h, vb, body):
        self.h.append(f'<svg style="position:absolute;left:{x}mm;top:{y}mm;width:{w}mm;height:{h}mm;overflow:visible" viewBox="{vb}">{body}</svg>')

    def flower(self, x, y, s, petal=PINK, core=BUTTER, op=1):
        p = ''.join(f'<ellipse cx="0" cy="-27" rx="17" ry="25" fill="{petal}" transform="rotate({a})"/>' for a in range(0, 360, 60))
        self.svg(x, y, s, s, '-55 -55 110 110', f'<g opacity="{op}">{p}<circle r="15" fill="{core}"/></g>')

    def lotus(self, x, y, w, color=PINK, op=1):
        petals = ''.join(f'<path d="M0 0 C-16 -18 -13 -38 0 -52 C13 -38 16 -18 0 0Z" transform="rotate({a})" fill="{color}" opacity="{.95 - abs(a) / 220}"/>' for a in (-78, 78, -44, 44, 0))
        self.svg(x, y, w, w * .55, '-56 -56 112 62', f'<g opacity="{op}">{petals}</g>')

    def heart(self, x, y, s, color=PINK):
        self.svg(x, y, s, s, '0 0 32 30', f'<path d="M16 29C-8 13 2-4 16 7C30-4 40 13 16 29Z" fill="{color}"/>')

    def tape(self, x, y, w, color, ang=-3):
        self.box(x, y, w, 6, color, 0, extra=f'opacity:.75;transform:rotate({ang}deg);background-image:repeating-linear-gradient(45deg,transparent 0 1.5mm,rgba(255,255,255,.55) 1.5mm 3mm);')

    def footer(self):
        self.text(10, 289, 190, 'Querida Gratidão Yoga &nbsp;♡&nbsp; Acessível Yoga', 7.5, '#a58ba0', align='center')


def title(p, big, small, color=PURPLE):
    p.text(10, 9, 190, big, 30, color, script=True, align='center')
    if small:
        p.text(10, 25, 190, small, 9.5, '#8a7391', align='center')
    p.flower(12, 11, 13, '#f7a8c4'); p.flower(22, 22, 7, '#c4b1f2')
    p.flower(185, 11, 13, '#c4b1f2', '#fff'); p.flower(181, 23, 7, '#f7a8c4')


# ---------- paginas ----------
COMPRA = {3: 'https://pay.hotmart.com/J75377831O?off=akd9l4xh&checkoutMode=10',
          6: 'https://pay.hotmart.com/U104666125L?off=ery1synj&checkoutMode=10&bid=1798255520186',
          12: 'https://pay.hotmart.com/J104666129D?off=qukbjx40&checkoutMode=10'}


def dur(m):
    return '1 ano' if m == 12 else f'{m} meses'


def logo(p, nome, x, y, w):
    p.h.append(f'<img src="logo/{nome}.svg" style="left:{x}mm;top:{y}mm;width:{w}mm">')


def title(p, big, small, color=PURPLE):
    p.text(10, 9, 190, big, 29, color, script=True, align='center')
    if small:
        p.text(20, 25, 170, small, 9.5, '#7d6f85', align='center')
    p.flower(12, 11, 12, '#f0b4c8'); p.flower(21, 21, 7, LILAS)
    logo(p, 'simbolo_lilas', 184, 9, 15)


def linhas(p, x, y, w, n, passo=8.4, cor='#dccbe8', nome=None):
    for i in range(n):
        p.write(x, y + i * passo, w, cor, name=f'{nome}_{i}' if nome else None)


def etiqueta(p, texto, cor=PURPLE):
    p.box(62, 2.2, 86, 5.6, MENTA, 2.8)
    p.text(62, 3.2, 86, texto, 7.5, OLIVA, align='center', weight=700)


def capa(meses, badge, nome='', ia=False):
    p = Page(LILAS)
    p.box(9, 9, 192, 279, 'none', 8, f'.6mm solid {CREAM}')
    for x, y, s, c in [(20, 22, 7, MENTA), (178, 30, 9, CREAM), (30, 66, 5, CREAM), (170, 76, 6, MENTA), (22, 206, 6, CREAM), (183, 190, 7, MENTA)]:
        p.svg(x, y, s, s, '-10 -10 20 20', f'<path d="M0-10Q1.5-1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5-10 0Q-1.5-1.5 0-10Z" fill="{c}"/>')
    p.text(10, 25, 190, 'Meu Planner IA' if ia else 'Meu Planner', 70, '#fff', True, 'center')
    p.text(10, 56, 190, 'de prática e evolução', 17, MENTA, align='center', extra="font-family:'Playfair Display';")
    p.box(42, 74, 126, 142, CREAM, 0, extra='border-radius:63mm 63mm 6mm 6mm;')
    p.box(46, 78, 118, 134, 'none', 0, f'.4mm solid {OURO}', 'border-radius:59mm 59mm 4mm 4mm;')
    logo(p, 'vertical_lilas', 67, 98, 76)
    p.flower(33, 188, 20, '#f0b4c8', '#fff'); p.flower(49, 205, 11, MENTA, '#fff')
    p.flower(158, 186, 22, CREAM, OURO); p.flower(151, 207, 10, '#f0b4c8', '#fff')
    p.box(72, 222, 66, 12, MENTA, 6)
    p.text(72, 224.8, 66, f'Jornada de {dur(meses)}', 13, OLIVA, align='center', weight=700)
    p.box(30, 238, 150, 34, CREAM, 6)
    p.text(30, 243, 150, badge, 10.5 if len(badge) > 45 else 12.5, PURPLE, align='center', weight=700)
    p.text(40, 256, 40, 'Este planner é de:', 10, INK, weight=700)
    p.write(78, 261, 92, '#cdb6de', 7, nome, 'nome')
    p.text(10, 276, 190, 'Amanda Moraes ♡ Querida Gratidão', 16, '#fff', True, 'center')
    return p


def boas_vindas(meses):
    p = Page()
    title(p, 'Que bom ter você aqui!', f'{dur(meses)} para construir a sua prática, um dia de cada vez')
    p.text(20, 37, 170, 'Este planner acompanha o curso <b>Acessível Yoga</b>. Antes da primeira prática, assista ao módulo <b>Comece Aqui</b> e a pelo menos uma aula do módulo <b>Aulas Teóricas</b>.', 11, align='center')
    mods = [('Comece Aqui', 'O seu ponto de partida no curso.'), ('Aulas Teóricas', 'Para entender o que você está praticando.'),
            ('Pranayama', 'Técnicas respiratórias, da mais fácil à mais complexa.'), ('Asanas', 'Posturas, da mais fácil à mais complexa.'),
            ('Yoga Nidra', 'Meditação e relaxamento, por temática e por tempo.'), ('Aulas completas curtas', 'Até 10 minutos. Perfeitas para os dias corridos.'),
            ('Aulas completas longas', 'Respiração, postura e meditação juntas.'), ('Bônus', 'Um carinho extra para a sua jornada.')]
    for i, (n, d) in enumerate(mods):
        x, y = 15 + (i % 2) * 93, 58 + (i // 2) * 31
        bg, fg = TINTS[(i + i // 2) % 4]
        p.box(x, y, 87, 26, bg, 5)
        p.flower(x + 4, y + 4, 8, fg, '#fff', .85)
        p.text(x + 15, y + 5, 70, n, 11.5, fg, weight=700)
        p.text(x + 6, y + 14, 77, d, 9)
    p.box(15, 188, 180, 92, '#fff', 6, f'.4mm solid {LILAS}')
    p.tape(82, 185, 46, BUTTER)
    p.text(15, 196, 180, 'Como usar o seu planner', 21, PINK, True, 'center')
    y = 211
    for d in ['No começo de cada mês, escreva a sua intenção e olhe a meta.',
              'No começo de cada semana, escolha as aulas e anote o módulo e o número de cada uma.',
              'Marque a bolinha do dia depois de praticar.',
              'Uma vez por semana, escreva os seus insights.',
              'Uma vez por mês, volte às páginas anteriores e faça o resumo do mês.',
              'Ao completar 3, 6 e 12 meses, releia tudo e veja o quanto você evoluiu.']:
        p.heart(22, y + .8, 3.4)
        p.text(29, y, 162, d, 9.5)
        y += 10.6
    p.footer()
    return p


def guia():
    p = Page()
    title(p, 'Como montar a sua semana', 'o porquê de cada sugestão')
    blocos = [('Pranayama: a mesma aula o mês todo', 'Assim você se acostuma, aprende bem a técnica e sente o resultado da respiração mais rápido.'),
              ('Yoga Nidra: varie por semana ou por dia', 'Uma semana pode pedir calma, outra foco, outra relaxamento. Se você tem vários objetivos, pode trocar de meditação a cada dia.'),
              ('Asanas: no seu ritmo de aprendizado', 'Vá evoluindo conforme aprende cada postura. Você pode variar por semana ou por dia.'),
              ('Aulas completas: uma por semana', 'Escolha uma aula rápida ou uma longa e vá alternando. Aulas novas continuam chegando.')]
    for i, (t, d) in enumerate(blocos):
        y = 38 + i * 33
        bg, fg = TINTS[i]
        p.box(15, y, 180, 28, bg, 6)
        p.flower(20, y + 8, 12, fg, '#fff')
        p.text(37, y + 5, 152, t, 12, fg, weight=700)
        p.text(37, y + 13, 152, d, 10)
    p.box(15, 174, 180, 58, '#fff', 6, f'.4mm solid {LILAS}')
    p.tape(82, 171, 46, MENTA)
    p.text(15, 181, 180, 'Como anotar a aula', 20, PURPLE, True, 'center')
    p.text(20, 193, 170, 'Escreva o módulo e o número, para encontrar rápido na hora de praticar:', 9.5, align='center')
    for i, ex in enumerate(['Pranayama, aula 2', 'Asanas, aula 5', 'Completa rápida, aula 2', 'Completa longa, aula 3']):
        x, y = 25 + (i % 2) * 85, 202 + (i // 2) * 13
        p.box(x, y, 75, 10, TINTS[i][0], 5)
        p.text(x, y + 2.4, 75, ex, 10.5, TINTS[i][1], align='center', weight=700)
    p.box(15, 240, 180, 36, SAGE, 8)
    p.text(20, 245, 170, 'Não fez a aula no dia planejado?', 19, OLIVA, True, 'center')
    p.text(25, 258, 160, 'Não tem problema, está tudo certo. Faça em outro dia. O importante é continuar.', 10.5, align='center')
    p.footer()
    return p


def rotina():
    p = Page()
    title(p, 'A minha rotina', 'preencha antes de começar: o seu plano precisa caber na sua vida')

    def grupo(x, y, w, h, t, itens, bg, fg, ch):
        p.box(x, y, w, h, bg, 5)
        p.text(x + 5, y + 2.5, w - 8, t, 16, fg, True)
        for i, it in enumerate(itens):
            p.check(x + 5, y + 12.5 + i * 6.8, 4, fg, name=f'{ch}{i}')
            p.text(x + 11.5, y + 12.5 + i * 6.8, w - 13, it, 9)

    grupo(15, 35, 87, 56, 'O que quero melhorar', ['Ansiedade e estresse', 'Dormir melhor', 'Flexibilidade e força', 'Dores e tensões no corpo', 'Foco e autoconhecimento', 'Relação comigo e com os outros'], BLUSH, PINK, 'obj')
    grupo(108, 35, 87, 33, 'Minha experiência', ['Nunca pratiquei', 'Já pratiquei um pouco', 'Pratico com frequência'], LILAC, PURPLE, 'exp')
    p.box(108, 71, 87, 20, MENTA, 5)
    p.text(112, 73.5, 80, 'Quer melhorar os relacionamentos ou os desafios do dia a dia? Escolha meditações sobre <b>paciência</b>, <b>impermanência</b> e <b>como lidar com desafios</b>.', 8, OLIVA)
    grupo(15, 95, 87, 41, 'Melhor período', ['De manhã', 'À tarde', 'À noite', 'Varia bastante'], SAGE, OLIVA, 'per')
    grupo(108, 95, 87, 41, 'Meditar para mim é', ['Difícil, a mente não para', 'Possível, com algum esforço', 'Fácil e gostoso'], BUTTER, '#94732f', 'med')

    p.text(15, 139, 180, 'Quanto tempo livre eu tenho', 20, PINK, True, 'center')
    p.box(15, 150, 180, 33, BUTTER, 5)
    p.tape(19, 147.5, 24, '#f0b4c8', -6)
    p.text(20, 153, 170, '<b>Exemplo:</b> a Maria tem 30 minutos livres na segunda, 1 hora na terça e na quarta, nenhum na quinta, 15 minutos na sexta, e no fim de semana não quer praticar. Ela preenche assim:', 8.8)
    for i, (d, t) in enumerate(zip(DIAS, ['30 min', '1 h', '1 h', 'sem tempo', '15 min', 'não vou', 'não vou'])):
        x = 19 + i * 24.8
        p.box(x, 166.5, 23, 13, '#fff', 3)
        p.text(x, 167.5, 23, d, 8, '#94732f', align='center', weight=700)
        p.text(x, 172.5, 23, t, 10.5, PURPLE, True, 'center')
    p.box(15, 188, 180, 72, '#fff', 4, f'.4mm solid {LILAS}')
    for j, c in enumerate(['Semana A', 'Semana B', 'Semana C']):
        p.text(48 + j * 49, 191, 46, c, 10, PURPLE, align='center', weight=700)
    for i, d in enumerate(['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']):
        y = 204 + i * 8.4
        p.text(21, y - 4.6, 28, d, 9.5, weight=700)
        for j in range(3):
            p.write(50 + j * 49, y, 42, name=f't{j}_{i}')
    p.text(15, 264, 180, 'Se todas as semanas são iguais, preencha só a coluna A. Se a sua rotina muda, use as colunas B e C.', 8.5, '#7d6f85', align='center')
    p.text(15, 274, 30, 'Começo em:', 10, weight=700); p.write(38, 279, 55)
    p.footer()
    return p


def intencao(meses):
    p = Page()
    periodo = 'este ano' if meses == 12 else f'estes {meses} meses'
    title(p, f'A minha intenção para {periodo}', 'escreva sem pressa e volte aqui sempre que precisar lembrar o porquê')
    for i, (t, n) in enumerate([('O que eu quero sentir', 6), ('O que eu quero aprender ou conquistar', 6), ('Como o yoga vai entrar na minha vida', 6)]):
        y = 37 + i * 82
        bg, fg = TINTS[i]
        p.box(15, y, 180, 76, bg, 7)
        p.text(22, y + 5, 165, t, 18, fg, True)
        linhas(p, 22, y + 24, 166, n, 8.8, '#fff', f'int{i}')
    p.footer()
    return p


def jornada(meses):
    p = Page()
    title(p, 'A minha jornada de yoga', 'a cada mês concluído, pinte a flor e marque o quadradinho')
    cols = 3 if meses < 12 else 4
    w, h = (56, 52) if meses < 12 else (42, 46)
    for m in range(meses):
        x, y = 15 + (m % cols) * (w + (6 if cols == 3 else 4)), 37 + (m // cols) * (h + 5)
        bg, fg = TINTS[m % 4]
        p.box(x, y, w, h, bg, 6)
        petals = ''.join(f'<ellipse cx="0" cy="-27" rx="17" ry="25" fill="#fff" stroke="{fg}" stroke-width="2.2" transform="rotate({a})"/>' for a in range(0, 360, 60))
        p.svg(x + w / 2 - 13, y + 5, 26, 26, '-55 -55 110 110', petals + f'<circle r="15" fill="#fff" stroke="{fg}" stroke-width="2.2"/>')
        p.text(x, y + h - 16, w, f'{m + 1}º mês', 15, fg, True, 'center')
        p.check(x + w / 2 - 2.4, y + h - 7, 4.8, fg, False)
    y = {3: 100, 6: 156, 12: 192}[meses]
    p.box(15, y, 180, 46, '#fff', 6, f'.4mm solid {LILAS}')
    p.tape(82, y - 3, 46, LILAS)
    p.text(20, y + 6, 170, 'Fechou um mês? Tem presente!', 20, PURPLE, True, 'center')
    p.text(25, y + 19, 160, 'Depois de pintar a sua flor, vá até o módulo <b>Minhas Vitórias</b>, na sala de aula, e conte como foi o seu mês. Ao enviar, você recebe um <b>presente surpresa</b> por mais um mês de prática e evolução.', 10, align='center')
    p.box(15, y + 52, 180, 33, BLUSH, 6)
    p.text(20, y + 55, 170, 'Compartilhe e ganhe mais um mimo', 17, PINK, True, 'center')
    p.text(25, y + 66, 160, 'Poste nos stories uma foto do seu planner ou da sua evolução e marque <b>@queridagratidaoyoga</b>. Assim que eu receber a sua marcação, eu envio o presente no seu privado.', 9.5, align='center')
    p.footer()
    return p


def meta(m):
    itens = [('Pranayama', 'a mesma aula o mês todo'), ('Yoga Nidra', 'varie por semana ou por dia'),
             ('Asanas', 'varie por semana ou por dia'), ('Aula completa', 'uma por semana, curta ou longa')]
    if m >= 2:
        itens.append(('Aula teórica', 'uma por semana'))
    return itens


def mensal(m, plano=None):
    p = Page()
    p.tipo = 'mensal'
    title(p, 'Planejamento mensal', None)
    p.box(86, 23.5, 38, 8, PURPLE, 4)
    p.text(86, 25, 38, f'{m}º mês', 11, '#fff', align='center', weight=700)
    p.box(10, 35, 190, 29, '#fff', 5, f'.4mm solid {LILAS}')
    p.tape(14, 32.5, 28, BUTTER, -5)
    p.text(16, 37.5, 60, 'Meta do mês', 15, PURPLE, True)
    p.text(64, 39, 132, 'Anote o módulo e o número da aula. Ex.: Asanas, aula 5.', 8, '#7d6f85', align='right')
    for i, (k, v) in enumerate(meta(m)):
        x, y = 16 + (i % 3) * 62, 48 + (i // 3) * 7.5
        p.heart(x, y + .6, 2.8, TINTS[i % 4][1])
        p.text(x + 4, y, 60, f'<b>{k}:</b><br>' if False else f'<b>{k}:</b> {v}', 8)
    p.text(12, 67, 70, 'A minha intenção para este mês:', 9, PURPLE, weight=700)
    p.write(70, 71.6, 128, '#cdb6de', 6, name=f'm{m}int')
    for w in range(4):
        x, y = 10 + (w % 2) * 97, 75 + (w // 2) * 105
        bg, fg = TINTS[w]
        p.box(x, y, 93, 103, '#fff', 5, f'.5mm solid {bg}')
        p.box(x, y, 93, 13, bg, 0, extra='border-radius:5mm 5mm 0 0;')
        p.text(x + 5, y + 1.8, 45, f'{w + 1}ª semana', 17, fg, True)
        p.text(x + 52, y + 4.8, 10, 'de', 7.5, fg); p.write(x + 56, y + 9, 14, fg, 5.5)
        p.text(x + 71, y + 4.8, 8, 'a', 7.5, fg); p.write(x + 74, y + 9, 14, fg, 5.5)
        p.text(x + 4, y + 16, 20, 'Intenção:', 8, fg, weight=700)
        p.write(x + 20, y + 20, 69, bg, 5.5, name=f'm{m}s{w}int')
        for i, d in enumerate(DIAS):
            yy = y + 30 + i * 9.3
            p.box(x + 3.5, yy - 5.6, 10, 6, bg, 3)
            p.text(x + 3.5, yy - 4.7, 10, d, 7.5, fg, align='center', weight=700)
            p.write(x + 15.5, yy, 66, '#e6dde8', 6.4, plano[w][i] if plano else '', f'm{m}s{w}d{i}')
            p.check(x + 84, yy - 5, 4.8, fg)
        p.text(x + 4, y + 93.5, 40, 'Como me senti:', 8, fg, weight=700)
        p.write(x + 30, y + 98, 59, '#e6dde8', 5.5)
    p.text(10, 283.5, 190, 'Perdeu um dia? Está tudo certo, faça no outro. ♡', 12, PINK, True, 'center')
    return p


def carinhas(p, y, fg):
    for i, (face, nome) in enumerate([('M13 25Q20 33 27 25', 'leve'), ('M14 26Q20 30 26 26', 'bem'), ('M14 27H26', 'normal'), ('M14 29Q20 24 26 29', 'difícil')]):
        x = 82 + i * 30
        p.svg(x, y, 9.5, 9.5, '0 0 40 40', f'<circle cx="20" cy="20" r="18" fill="#fff" stroke="{fg}" stroke-width="2"/><circle cx="14" cy="16" r="2.2" fill="{fg}"/><circle cx="26" cy="16" r="2.2" fill="{fg}"/><path d="{face}" fill="none" stroke="{fg}" stroke-width="2.4" stroke-linecap="round"/>')
        p.text(x - 5, y + 10, 20, nome, 7.5, fg, align='center')


def diario(m, w):
    p = Page()
    bg, fg = TINTS[w - 1]
    p.box(10, 10, 190, 26, bg, 6)
    p.text(17, 12.5, 160, 'Quais os insights das aulas da semana?', 20, fg, True)
    p.text(18, 25.5, 70, f'{m}º mês ♡ {w}ª semana', 9, fg, weight=700)
    p.text(130, 25.5, 14, 'Data:', 9, fg, weight=700)
    p.write(142, 30.5, 14, fg, 6); p.text(157, 25.5, 4, '/', 11, fg); p.write(161, 30.5, 14, fg, 6)
    p.text(176, 25.5, 4, '/', 11, fg); p.write(180, 30.5, 14, fg, 6)
    logo(p, 'simbolo_lilas', 185, 12, 11)
    p.text(12, 41, 70, 'Como foi a minha semana:', 10, weight=700)
    carinhas(p, 38.5, fg)
    p.box(10, 54, 190, 17, '#fff', 4, f'.4mm solid {bg}')
    p.text(15, 56, 60, 'Aulas que eu fiz (módulo e número)', 8, fg, weight=700)
    p.write(15, 68, 180, bg)
    linhas(p, 12, 82, 186, 19, 8.6, '#e6dde8')
    p.box(10, 244, 190, 42, bg, 6)
    p.text(17, 246.5, 120, 'Esta semana eu agradeço por...', 17, fg, True)
    for i in range(3):
        p.heart(17, 260 + i * 8.4, 3.6, fg)
        p.write(24, 263.6 + i * 8.4, 138, '#fff')
    p.lotus(166, 262, 28, fg, .55)
    p.footer()
    return p


def area(p, x, y, w, h, nome, pergunta, bg, fg, nota=False):
    p.box(x, y, w, h, bg, 5)
    p.text(x + 5, y + 2.5, w - 8, nome, 15, fg, True)
    p.text(x + 5, y + 10.5, w - 8, pergunta, 7.6)
    ini = y + (28.5 if len(pergunta) > 100 else 23)
    p.text(x + w - 33, y + 4.6, 19, 'Nota 0 a 10:', 8, fg, align='right', weight=700)
    p.box(x + w - 13, y + 3, 9, 7, '#fff', 2)
    p.fields.append(('text', x + w - 13, y + 3, 9, 7, '', None))
    y2 = ini
    while y2 <= y + h - 3:
        p.write(x + 5, y2, w - 10, '#fff', 6)
        y2 += 7.4


def resumo_mes(m):
    p = Page()
    title(p, f'O meu {m}º mês de yoga', 'faça o seu resumão e dê uma nota de 0 a 10 para o quanto você evoluiu em cada área')
    a = [('Respiração', 'O que notei de evolução na minha respiração?', False),
         ('Posturas', 'Qual postura aprendi ou evoluí?', False),
         ('Meditação e mente', 'Consegui acalmar a mente? Fiquei menos ansiosa?', False),
         ('Corpo físico', 'Dores, flexibilidade, equilíbrio: o que mudou?', False),
         ('Sono', 'Como está a minha qualidade de sono? O quanto melhorou?', True),
         ('Emocional', 'Estou mais equilibrada? Como estão as coisas?', True),
         ('Espiritual', 'Para quem acredita: estou dando mais espaço à intuição?', False),
         ('Relacionamentos', 'Como está o meu relacionamento comigo mesma e com as pessoas ao meu redor? Ex.: estou me valorizando mais, aprendendo a me posicionar, tendo mais paciência.', False)]
    for i, (n, q, nota) in enumerate(a):
        bg, fg = TINTS[(i + i // 2) % 4]
        area(p, 10 + (i % 2) * 97, 35 + (i // 2) * 52, 93, 49, n, q, bg, fg, nota)
    p.box(10, 245, 190, 25, '#fff', 5, f'.4mm solid {LILAS}')
    p.text(15, 247, 120, 'As minhas vitórias deste mês', 15, PURPLE, True)
    linhas(p, 15, 260, 180, 2, 7, '#e6dde8')
    p.check(15, 275, 5, PINK)
    p.text(23, 275.3, 175, '<b>Agora envie no módulo Minhas Vitórias</b> e receba o presente surpresa deste mês.', 9.5)
    p.footer()
    return p


def marco(m):
    p = Page()
    nome = '1 ano' if m == 12 else f'{m} meses'
    title(p, f'{nome} de yoga!', 'releia os seus resumos mensais e compare com o primeiro dia')
    logo(p, 'simbolo_lilas-menta', 92, 33, 26)
    vitoria = 'neste último ano' if m == 12 else f'nestes últimos {m} meses'
    for i, t in enumerate(['Como eu estava quando comecei', 'Como eu estou hoje', f'A minha maior vitória {vitoria}', 'O que eu quero evoluir?']):
        y = 63 + i * 55
        bg, fg = TINTS[i]
        p.box(15, y, 180, 51, bg, 6)
        p.text(22, y + 3, 165, t, 17, fg, True)
        if i == 3:
            p.text(22, y + 12.5, 166, 'Ex.: mental (ter mais foco), emocional (reagir com mais calma), físico (ganhar equilíbrio), espiritual (ouvir a minha intuição), relacional (me posicionar melhor).', 8)
            linhas(p, 22, y + 30, 166, 3, 8.2, '#fff')
        else:
            linhas(p, 22, y + 20, 166, 4, 8.6, '#fff')
    p.footer()
    return p


def botao(p, x, y, w, t, url, cor=PURPLE):
    p.box(x, y, w, 13, cor, 6.5)
    p.text(x, y + 3.6, w, t, 11, '#fff', align='center', weight=700)
    p.links.append((x, y, w, 13, url))


def parabens(meses):
    p = Page(LILAS)
    p.box(9, 9, 192, 279, CREAM, 9)
    logo(p, 'vertical_lilas', 78, 17, 54)
    p.text(20, 80, 170, 'Parabéns, Yogini / Yogui!', 33, PINK, True, 'center')
    quanto = '1 ano' if meses == 12 else f'{meses} meses'
    p.text(25, 100, 160, f'Você completou {quanto} de prática de yoga e já evoluiu um monte!', 14, PURPLE, align='center', weight=700)
    p.text(32, 119, 146, 'Espero que você tenha percebido o quanto evoluiu a cada dia e a cada mês.<br><br>O seu certificado está na sala de aula virtual.', 11.5, align='center')
    p.box(22, 150, 166, 98, '#fff', 8, f'.6mm dashed {LILAS}')
    p.tape(80, 147, 50, MENTA)
    if meses == 12:
        p.text(30, 158, 150, 'Sempre em evolução', 22, PURPLE, True, 'center')
        p.text(34, 173, 142, 'Estamos sempre adicionando aulas novas, então de um ano para o outro há novidades. Renove o seu acesso por mais 1 ano e continue a sua jornada.', 10.5, align='center')
        botao(p, 55, 198, 100, 'Renovar por mais 1 ano', COMPRA[12])
        p.text(34, 218, 142, 'Parabéns por continuar!', 12, OLIVA, align='center', weight=700)
    else:
        p.text(30, 158, 150, 'Quer continuar?', 22, PURPLE, True, 'center')
        p.text(34, 173, 142, 'Renove ou faça o seu upgrade para continuar praticando e evoluindo.', 10.5, align='center')
        if meses == 3:
            botao(p, 40, 191, 130, 'Acessível Yoga 3 meses · R$ 17', COMPRA[3], OLIVA)
            botao(p, 40, 208, 130, 'Acessível Yoga 6 meses · R$ 47', COMPRA[6])
            botao(p, 40, 225, 130, 'Acessível Yoga 1 ano · R$ 97', COMPRA[12], PINK)
        else:
            botao(p, 40, 200, 130, 'Acessível Yoga 1 ano · R$ 97', COMPRA[12])
    p.text(30, 254, 150, 'Com carinho,<br>Amanda.', 22, PINK, True, 'center')
    for x, y, s, c in [(18, 140, 17, '#f0b4c8'), (176, 232, 18, LILAS), (20, 252, 20, LILAS), (170, 262, 15, '#f0b4c8')]:
        p.flower(x, y, s, c, '#fff')
    return p


def planner(meses, badge, nome='', plano=None, ia=False):
    pages = [capa(meses, badge, nome, ia), boas_vindas(meses), guia(), rotina(), intencao(meses), jornada(meses)]
    for m in range(1, meses + 1):
        pages.append(mensal(m, plano))
        pages += [diario(m, w) for w in range(1, 5)]
        pages.append(resumo_mes(m))
        if m in (3, 6, 12):
            pages.append(marco(m))
    pages.append(parabens(meses))
    if ia:
        meu = 'Aqui é você que preenche ♡'
        etiqueta(pages[3], 'Preenchido pela IA com as suas respostas ♡')
        etiqueta(pages[4], 'A IA começou, você pode completar ♡')
        for i, p in enumerate(pages[5:-1], 5):
            tipo = p.tipo
            etiqueta(p, 'Plano feito pela IA. Marcar é com você ♡' if tipo == 'mensal' else meu)
    return pages


def gerar(pages, saida):
    body = ''.join(f'<section style="background:{p.bg}">{"".join(p.h)}</section>' for p in pages)
    doc = ('<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Playfair+Display:wght@600;700&family=Quicksand:wght@500;700&display=block" rel="stylesheet">'
           '<style>@page{size:A4;margin:0}*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
           'section{width:210mm;height:296.8mm;position:relative;overflow:hidden;page-break-after:always}section>div,section>img{position:absolute}</style>' + body)
    src, tmp = BASE / 'planner.html', BASE / 'base.pdf'
    src.write_text(doc, encoding='utf-8')
    subprocess.run([CHROME, '--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=20000',
                    f'--user-data-dir={BASE / "chrome"}', f'--print-to-pdf={tmp}', src.as_uri()], check=True, capture_output=True, timeout=300)
    pdf = fitz.open(tmp)
    assert len(pdf) == len(pages), (len(pdf), len(pages))
    k = 72 / 25.4
    n = 0
    for page, p in zip(pdf, pages):
        for x, y, w, h, url in p.links:
            page.insert_link({'kind': fitz.LINK_URI, 'uri': url, 'from': fitz.Rect(x * k, y * k, (x + w) * k, (y + h) * k)})
        for kind, x, y, w, h, value, nome in p.fields:
            n += 1
            wg = fitz.Widget()
            wg.field_name = nome or f'c{n}'
            wg.rect = fitz.Rect(x * k, y * k, (x + w) * k, (y + h) * k)
            wg.border_width = 0
            if kind == 'text':
                wg.field_type = fitz.PDF_WIDGET_TYPE_TEXT
                wg.text_font, wg.text_fontsize, wg.text_color = 'Helv', 0 if value else 9, (.24, .18, .31)
                wg.field_value = value
            else:
                wg.field_type = fitz.PDF_WIDGET_TYPE_CHECKBOX
                wg.text_color = (.91, .16, .42)
                wg.field_value = False
            page.add_widget(wg)
    pdf.save(BASE / saida, garbage=3, deflate=True)
    print(saida, len(pdf), 'paginas,', n, 'campos,', (BASE / saida).stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for meses in (3, 6, 12):
        gerar(planner(meses, 'Planner limpo para você preencher'), f'Planner-Acessivel-Yoga-{meses}-meses.pdf')
        gerar(planner(meses, 'Planner preenchido e personalizado pela IA, com a sua rotina', ia=True), f'Planner-IA-Acessivel-Yoga-{meses}-meses.pdf')
