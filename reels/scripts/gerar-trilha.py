"""Gera uma trilha instrumental original (livre de direitos) para testes.

Batida estilo lo-fi a 100 BPM com a progressão Am - F - C - G.
Uso: python3 scripts/gerar-trilha.py [segundos] [saida.wav]
"""
import math
import random
import struct
import sys
import wave

SEGUNDOS = float(sys.argv[1]) if len(sys.argv) > 1 else 45
SAIDA = sys.argv[2] if len(sys.argv) > 2 else "public/trilha-teste.wav"
TAXA = 44100
BPM = 100
BATIDA = 60 / BPM
N = int(SEGUNDOS * TAXA)

random.seed(7)
som = [0.0] * N


def nota(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def somar(inicio, amostras):
    i0 = int(inicio * TAXA)
    for k, v in enumerate(amostras):
        if i0 + k < N:
            som[i0 + k] += v


def bumbo():
    dur = int(0.35 * TAXA)
    fase, out = 0.0, []
    for k in range(dur):
        t = k / TAXA
        freq = 45 + 90 * math.exp(-t * 30)
        fase += 2 * math.pi * freq / TAXA
        out.append(math.sin(fase) * math.exp(-t * 9) * 0.9)
    return out


def caixa():
    dur = int(0.22 * TAXA)
    return [(random.uniform(-1, 1) * 0.35 + math.sin(2 * math.pi * 190 * k / TAXA) * 0.2) * math.exp(-k / TAXA * 22) for k in range(dur)]


def chimbal(forte):
    dur = int(0.05 * TAXA)
    prev, out = 0.0, []
    for k in range(dur):
        r = random.uniform(-1, 1)
        out.append((r - prev) * (0.12 if forte else 0.07) * math.exp(-k / TAXA * 70))
        prev = r
    return out


def acorde(midis, dur):
    n = int(dur * TAXA)
    out = []
    for k in range(n):
        t = k / TAXA
        env = min(1, t / 0.4) * min(1, (dur - t) / 0.5)
        v = sum(math.sin(2 * math.pi * nota(m) * t) + 0.3 * math.sin(4 * math.pi * nota(m) * t) for m in midis)
        out.append(v * env * 0.045)
    return out


def baixo(midi, dur):
    n = int(dur * TAXA)
    return [math.sin(2 * math.pi * nota(midi) * k / TAXA) * math.exp(-k / TAXA * 1.5) * 0.28 for k in range(n)]


# Am, F, C, G (um compasso de 4 tempos cada)
PROGRESSAO = [([57, 60, 64, 67], 45), ([53, 57, 60, 64], 41), ([48, 55, 60, 64], 36), ([55, 59, 62, 67], 43)]
COMPASSO = 4 * BATIDA

compasso = 0
while compasso * COMPASSO < SEGUNDOS:
    t0 = compasso * COMPASSO
    notas, raiz = PROGRESSAO[compasso % 4]
    somar(t0, acorde(notas, COMPASSO))
    somar(t0, baixo(raiz, 2 * BATIDA))
    somar(t0 + 2.5 * BATIDA, baixo(raiz, 1.5 * BATIDA))
    for b in range(4):
        tb = t0 + b * BATIDA
        if b in (0, 2) or (b == 3 and compasso % 2):
            somar(tb + (0.5 * BATIDA if b == 3 else 0), bumbo())
        if b in (1, 3):
            somar(tb, caixa())
        somar(tb, chimbal(True))
        somar(tb + BATIDA / 2 + 0.02, chimbal(False))  # leve "swing"
    compasso += 1

pico = max(abs(v) for v in som) or 1
with wave.open(SAIDA, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(TAXA)
    w.writeframes(b"".join(struct.pack("<h", int(v / pico * 0.9 * 32767)) for v in som))
print(f"Trilha salva em {SAIDA} ({SEGUNDOS:.0f} s)")
