# Κόβει τα φύλλα εικόνων σε sprites με διάφανο φόντο και φτιάχνει το items.webp.
# python3 cut_icons.py relics.jpg weapons.jpg garb.jpg έξοδος.webp
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
CELL, COLS = 160, 12
def cut(path, cols, rows):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32); H, W, _ = im.shape
    lo = im.min(2); white = lo >= 243
    lab, n = nd.label(white); ids = np.arange(1, n + 1)
    area = nd.sum(white, lab, ids); pure = nd.median(lo, lab, ids)
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    cell = lambda c: int(c[0] / H * rows) * cols + int(c[1] / W * cols)
    shine = {i for i, c in zip(ids, nd.center_of_mass(white, lab, ids)) if rows == 12 and cell(c) in (6, 10, 12, 43, 58)}  # μαργαριτάρια: η γυαλάδα δεν είναι τρύπα
    keep = [i for i in ids if i in edge or (area[i-1] > 24 and pure[i-1] >= (250 if i in shine else 245.5)) or (area[i-1] > 5 and pure[i-1] >= 247 and i not in shine)]
    bg = np.isin(lab, keep)
    solid = ~bg; dist = nd.distance_transform_edt(solid)
    core = dist > 3
    # χρώμα του κοντινότερου εσωτερικού σημείου, για να φύγει το λευκό από τις άκρες
    ix = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
    inner = im[ix[0], ix[1]]
    a = np.where(solid, 1., 0.); band = solid & (dist <= 2.5)
    den = np.maximum(255 - inner, 12); est = ((255 - im) * den).sum(2) / (den * den).sum(2)
    a[band] = np.clip(est[band], 0, 1)
    rgb = im.copy(); A = np.maximum(a, .08)[..., None]
    rgb[band] = np.clip((im - (1 - A) * 255) / A, 0, 255)[band]
    rgb[band] = (rgb[band] * a[band][:, None] + inner[band] * (1 - a[band][:, None]))
    rgba = np.dstack([rgb, a * 255]).astype(np.uint8)
    L, m = nd.label(a > .04, np.ones((3, 3))); sz = nd.sum(a > .04, L, np.arange(1, m + 1)); cen = nd.center_of_mass(a > .04, L, np.arange(1, m + 1))
    out = []; own = [[] for _ in range(cols * rows)]
    for i, (s, c) in enumerate(zip(sz, cen)):
        if s >= 25: own[min(rows-1, int(c[0] / H * rows)) * cols + min(cols-1, int(c[1] / W * cols))].append(i + 1)
    for o in own:
        M = np.isin(L, o); ys, xs = np.where(M); t = rgba.copy(); t[..., 3][~M] = 0
        c = Image.fromarray(t[ys.min():ys.max()+1, xs.min():xs.max()+1])
        k = (CELL - 8) / max(c.size); c = c.convert('RGBa').resize((max(1, round(c.width*k)), max(1, round(c.height*k))), Image.LANCZOS).convert('RGBA')
        q = Image.new('RGBA', (CELL, CELL)); q.paste(c, ((CELL-c.width)//2, (CELL-c.height)//2)); out.append(q)
    return out
if __name__ == '__main__':
    r, w, g, dst = sys.argv[1:5]; I = cut(r, 6, 12) + cut(w, 6, 4) + cut(g, 6, 4)
    S = Image.new('RGBA', (COLS * CELL, -(-len(I) // COLS) * CELL))
    for i, q in enumerate(I): S.paste(q, (i % COLS * CELL, i // COLS * CELL))
    S.save(dst, quality=90, alpha_quality=95, method=6); print(len(I), S.size)
