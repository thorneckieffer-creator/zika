#!/usr/bin/env python3
"""Which strokes of a character are its radical, on Taiwan's strokes.

The Ministry of Education's stroke data (assets/strokes.json) says nothing about radicals, and its licence allows no
change to it. The app still colours the radical, so the answer is a file of our own, assets/radicals.json:
{character: [numbers of its radical strokes, from 0]}. js/chars.js puts the two together when it draws.

It is worked out by laying the character over the same one in hanzi-writer-data, which does mark the radical
(`radStrokes`): every stroke of one is paired with the stroke of the other that lies nearest, all pairs chosen
together so that the whole distance is least. A stroke left over (Taiwan writes 艹 and 辶 in four, 阝 in three) goes
with the stroke it lies on. Used by tools/add_characters.py.
"""
import math

BY_HAND = {'嚐': [0, 1, 2], '汙': [0, 1, 2], '崁': [0, 1, 2],     # not in hanzi-writer-data; each begins with its radical (口 氵 山)
           '殺': [7, 8, 9, 10], '及': [2, 3],                     # Taiwan's extra stroke is not the radical's (殳, 又), though it lies nearest to it
           '阿': [0, 1, 2], '蔬': [0, 1, 2, 3],                   # here it is (阝, 艹), though another lies nearer
           '興': [6, 7, 8, 9, 10, 11, 12], '營': [0, 1, 2, 3]}    # not 興's long horizontal; one 火 of 營's two
FAR = .33      # further apart than this, in parts of the character's size, two strokes are not the same one


def _even(line, n=12):
    """n points at equal steps along a stroke's centre line"""
    if len(line) < 2: return [tuple(line[0])] * n
    at = [0]
    for a, b in zip(line, line[1:]): at.append(at[-1] + math.dist(a, b))
    out, j = [], 0
    for i in range(n):
        t = at[-1] * i / (n - 1)
        while j < len(at) - 2 and at[j + 1] < t: j += 1
        s = (t - at[j]) / ((at[j + 1] - at[j]) or 1)
        out.append(tuple(line[j][k] + (line[j + 1][k] - line[j][k]) * s for k in (0, 1)))
    return out


def _boxed(lines):
    """the centre lines moved into a square of side 1; a side much shorter than the other keeps its proportion (一)"""
    xs, ys = [p[0] for l in lines for p in l], [p[1] for l in lines for p in l]
    w, h = max(max(xs) - min(xs), 1), max(max(ys) - min(ys), 1); k = max(w, h)
    sx, sy = (w if w > .4 * k else k), (h if h > .4 * k else k)
    return [_even([((x - min(xs)) / sx, (y - min(ys)) / sy) for x, y in l]) for l in lines]


def _apart(a, b):
    """the mean distance between two strokes; one drawn the other way round costs a little more"""
    mean = lambda q: sum(map(math.dist, a, q)) / len(a)
    return min(mean(b), mean(b[::-1]) + .15)


def _pairs(cost):
    """for each row the column it is paired with, the sum of the costs least (the Hungarian method); -1 for a row left over"""
    n, m = len(cost), len(cost[0])
    if n > m:
        out = [-1] * n
        for j, i in enumerate(_pairs([list(c) for c in zip(*cost)])): out[i] = j
        return out
    u, v, p, way = [0] * (n + 1), [0] * (m + 1), [0] * (m + 1), [0] * (m + 1)
    for i in range(1, n + 1):
        p[0], j0, low, used = i, 0, [math.inf] * (m + 1), [False] * (m + 1)
        while True:
            used[j0] = True; i0, d, j1 = p[j0], math.inf, 0
            for j in range(1, m + 1):
                if used[j]: continue
                c = cost[i0 - 1][j - 1] - u[i0] - v[j]
                if c < low[j]: low[j], way[j] = c, j0
                if low[j] < d: d, j1 = low[j], j
            for j in range(m + 1):
                if used[j]: u[p[j]] += d; v[j] -= d
                else: low[j] -= d
            j0 = j1
            if not p[j0]: break
        while j0: p[j0], j0 = p[way[j0]], way[j0]
    out = [-1] * n
    for j in range(1, m + 1):
        if p[j]: out[p[j] - 1] = j - 1
    return out


def radical_strokes(char, taiwan, marked):
    """the numbers of the radical's strokes in `taiwan`, from `marked` (hanzi-writer-data); [] when it marks none"""
    if char in BY_HAND: return BY_HAND[char]
    rad = set((marked or {}).get('radStrokes') or [])
    if not rad: return []
    a, b = _boxed(taiwan['medians']), _boxed(marked['medians'])
    cost = [[_apart(x, y) for y in b] for x in a]
    out = []
    for i, j in enumerate(_pairs(cost)):
        if j < 0 or cost[i][j] > FAR: j = min(range(len(b)), key=cost[i].__getitem__)
        if j in rad: out.append(i)
    return out
