"""Masjid Sulaymaniyah dan kulliye (T5.3), rekonstruksi interpretatif tingkat massa dan bentuk.

Isi: ruang salat dengan kubah utama (diameter sekitar 26,5 m, puncak sekitar 53 m: Wikipedia, Britannica; V-65) di atas pendentif bola,
dua setengah-kubah di sumbu kiblat, kubah-kubah kecil lorong samping, halaman (avlu) berserambi dengan kubah-kubah kecil dan pancuran,
empat menara dengan total sepuluh balkon (dua menara tinggi tiga balkon di pertemuan halaman dan ruang salat, dua menara lebih rendah
dua balkon di sudut jauh halaman; 3+3+2+2 = 10, sesuai sumber), empat madrasah, rumah sakit, dapur umum (halaman dengan sel berkubah),
dan dua makam berkubah segi delapan di sisi kiblat.
NILAI ILUSTRATIF (bukan data sumber): denah dan letak semua bangunan, ukuran halaman, tinggi menara selain sekitar 76 m untuk yang tinggi
(satu infobox), jumlah sel, jumlah jendela tambur, bentuk jendela. Tanpa tulisan dan tanpa kaligrafi.
Satuan: 1 unit = 1 m, z naik, sumbu kiblat ke +y. Dijalankan di Blender: exec(open(path).read()); build_sulay(export_path).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

SIDE = 26.5          # sisi persegi pusat = diameter kubah (ILUSTRATIF sama dengan diameter)
H = SIDE / 2
ZB = 22.0
RING_Z = ZB + H      # 35.25
DOME_TOP = 53.0
WALL, STONE, LEAD, MIN, FLOOR, COL, INNER = range(7)

def mat(name, rgb, rough=0.85, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def box(bm, x0, x1, y0, y1, z0, z1, mi):
    if x1 <= x0 or y1 <= y0 or z1 <= z0:
        return
    m = Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @ Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def surface(bm, grid, mi, flip=False):
    for i in range(len(grid) - 1):
        for j in range(len(grid[0]) - 1):
            q = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]]
            uq = []
            for v in q:
                if v not in uq:
                    uq.append(v)
            if len(uq) < 3:
                continue
            bm.faces.new(list(reversed(uq)) if flip else uq).material_index = mi

def revolve(bm, profile, cx, cy, a0, a1, seg, mi, flip=False):
    grid = [[bm.verts.new((cx + r * math.cos(a0 + (a1 - a0) * k / seg), cy + r * math.sin(a0 + (a1 - a0) * k / seg), z)) for k in range(seg + 1)] for r, z in profile]
    surface(bm, grid, mi, flip)

def cap_profile(r0, h, z0, n):
    R = (r0 * r0 + h * h) / (2 * h)
    zc = z0 + h - R
    return [(R * math.sin(math.asin(r0 / R) * (1 - i / n)), zc + R * math.cos(math.asin(r0 / R) * (1 - i / n))) for i in range(n + 1)]

def dome(bm, cx, cy, r, h, z0, seg, mi_out=LEAD, mi_in=INNER, th=0.6):
    outer = cap_profile(r, h, z0, 16)
    inner = [(max(rr - th, 0.0), z - th) for rr, z in outer]
    revolve(bm, list(reversed(outer)), cx, cy, 0, 2 * math.pi, seg, mi_out, flip=True)
    revolve(bm, list(reversed(inner)), cx, cy, 0, 2 * math.pi, seg, mi_in)

def drum(bm, cx, cy, r, z0, z1, n, mi, win=0.45):
    for k in range(n):
        a = 2 * math.pi * (k + 0.5) / n
        w = 2 * math.pi * r / n * (1 - win)
        m = Matrix.Translation((cx + r * math.cos(a), cy + r * math.sin(a), (z0 + z1) / 2)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Diagonal((0.9, w, z1 - z0, 1.0))
        res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
        for f in {f for v in res["verts"] for f in v.link_faces}:
            f.material_index = mi

def column(bm, x, y, h, r, mi, seg=12):
    prof = [(r * 1.4, 0.0), (r, 0.3), (r, h - 0.6), (r * 1.4, h - 0.3), (r * 1.6, h)]
    rings = [[bm.verts.new((x + rr * math.cos(2 * math.pi * k / seg), y + rr * math.sin(2 * math.pi * k / seg), zz)) for k in range(seg)] for rr, zz in prof]
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            j = (k + 1) % seg
            bm.faces.new((a[k], a[j], b[j], b[k])).material_index = mi
    bm.faces.new(list(reversed(rings[0]))).material_index = mi
    bm.faces.new(rings[-1]).material_index = mi

def minaret(bm, cx, cy, height, balconies):
    box(bm, cx - 2.6, cx + 2.6, cy - 2.6, cy + 2.6, 0, 9, MIN)
    prof = [(2.0, 9), (1.8, 10)]
    z = 10.0
    span = height - 14.0
    for b in range(balconies):
        zb = 10.0 + span * (b + 1) / (balconies + 0.5)
        prof += [(1.7 - 0.05 * b, zb - 0.2), (2.8, zb), (2.8, zb + 0.7), (1.8, zb + 1.0)]
    prof += [(1.5, height - 12)]
    revolve(bm, prof, cx, cy, 0, 2 * math.pi, 40, MIN)
    revolve(bm, [(1.6, height - 12), (1.2, height - 8), (0.6, height - 4), (0.05, height)], cx, cy, 0, 2 * math.pi, 40, LEAD)

def arcade_court(bm, x0, x1, y0, y1, hgt, step, cell_dome=True, fountain=False):
    """Halaman berserambi: tiang di keliling, atap datar, kubah kecil di tiap petak, dinding luar rendah."""
    nx = max(2, int(round((x1 - x0) / step)))
    ny = max(2, int(round((y1 - y0) / step)))
    sx = (x1 - x0) / nx
    sy = (y1 - y0) / ny
    for i in range(nx + 1):
        for (yy, ysg) in ((y0, 1), (y1, -1)):
            column(bm, x0 + i * sx, yy + ysg * 3.0, hgt, 0.35, COL)
    for j in range(1, ny):
        for (xx, xsg) in ((x0, 1), (x1, -1)):
            column(bm, xx + xsg * 3.0, y0 + j * sy, hgt, 0.35, COL)
    # dinding luar dan atap serambi
    box(bm, x0 - 0.5, x1 + 0.5, y0 - 0.5, y0 + 0.0, 0, hgt + 1.0, WALL)
    box(bm, x0 - 0.5, x1 + 0.5, y1, y1 + 0.5, 0, hgt + 1.0, WALL)
    box(bm, x0 - 0.5, x0, y0, y1, 0, hgt + 1.0, WALL)
    box(bm, x1, x1 + 0.5, y0, y1, 0, hgt + 1.0, WALL)
    box(bm, x0, x1, y0, y0 + 6.0, hgt, hgt + 0.6, STONE)
    box(bm, x0, x1, y1 - 6.0, y1, hgt, hgt + 0.6, STONE)
    box(bm, x0, x0 + 6.0, y0 + 6.0, y1 - 6.0, hgt, hgt + 0.6, STONE)
    box(bm, x1 - 6.0, x1, y0 + 6.0, y1 - 6.0, hgt, hgt + 0.6, STONE)
    if cell_dome:
        for i in range(nx):
            for (yy, ysg) in ((y0, 1), (y1, -1)):
                dome(bm, x0 + (i + 0.5) * sx, yy + ysg * 3.0, min(sx, 6.0) * 0.45, 1.6, hgt + 0.6, 16)
        for j in range(1, ny - 1):
            for (xx, xsg) in ((x0, 1), (x1, -1)):
                dome(bm, xx + xsg * 3.0, y0 + (j + 0.5) * sy, min(sy, 6.0) * 0.45, 1.6, hgt + 0.6, 16)
    if fountain:
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        revolve(bm, [(3.6, 0.0), (3.6, 1.3), (3.2, 1.3)], cx, cy, 0, 2 * math.pi, 16, STONE)
        revolve(bm, [(0.7, 0.0), (0.7, 3.2), (2.3, 3.3), (2.3, 3.6), (1.2, 3.8), (0.0, 4.2)], cx, cy, 0, 2 * math.pi, 16, STONE)

def cell_court(bm, cx, cy, w, d, rows=2):
    """Madrasah, rumah sakit, atau dapur: halaman tengah dikelilingi sel berkubah satu lantai."""
    x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - d / 2, cy + d / 2
    cs = 4.6
    for i in range(int(w // cs)):
        for (yy, sg) in ((y0, 1), (y1 - 4.6, 1)):
            xa = x0 + i * cs
            box(bm, xa, xa + cs - 0.3, yy, yy + 4.6, 0, 4.2, WALL)
            dome(bm, xa + (cs - 0.3) / 2, yy + 2.3, 2.0, 1.4, 4.2, 12)
    for j in range(1, int(d // cs) - 1):
        for xx in (x0, x1 - 4.6):
            ya = y0 + j * cs
            box(bm, xx, xx + 4.6, ya, ya + cs - 0.3, 0, 4.2, WALL)
            dome(bm, xx + 2.3, ya + (cs - 0.3) / 2, 2.0, 1.4, 4.2, 12)
    # ruang kuliah berkubah lebih besar di satu sisi
    box(bm, cx - 4.5, cx + 4.5, y1 - 4.6 - 0.0, y1, 0, 6.0, STONE)
    dome(bm, cx, y1 - 2.3, 4.2, 2.6, 6.0, 24)
    box(bm, x0 + 4.6, x1 - 4.6, y0 + 4.6, y1 - 4.6, -0.05, 0.05, FLOOR)

def build_sulay(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Sulay"):
            bpy.data.objects.remove(o, do_unlink=True)
    mats = [mat("SulayDinding", (0.78, 0.72, 0.6), 0.9), mat("SulayBatu", (0.84, 0.8, 0.7), 0.8), mat("SulayTimah", (0.4, 0.43, 0.48), 0.5, 0.5),
            mat("SulayMenara", (0.92, 0.9, 0.85), 0.7), mat("SulayLantai", (0.6, 0.55, 0.47), 0.6), mat("SulayTiang", (0.6, 0.62, 0.56), 0.4),
            mat("SulayDalam", (0.8, 0.74, 0.6), 0.9)]
    bm = bmesh.new()
    box(bm, -110, 110, -100, 70, -0.6, 0, FLOOR)

    # --- ruang salat: dinding luar tiga lapis jendela, pilar, pendentif, kubah utama
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(bm, sx * H - 3.5, sx * H + 3.5, sy * H - 3.5, sy * H + 3.5, 0, ZB, STONE)
    # dinding keliling 60 x 56
    HX, HY = 30.0, 28.0
    thick = 1.4
    for wx in ((-HX, -HX + thick), (HX - thick, HX)):
        box(bm, wx[0], wx[1], -HY, HY, 0, 20.0, WALL)
    for wy in ((-HY, -HY + thick), (HY - thick, HY)):
        box(bm, -HX, HX, wy[0], wy[1], 0, 20.0, WALL)
    # tiga baris jendela sebagai alur dalam: kotak gelap kecil ditempel
    for sy in (-1, 1):
        for k in range(12):
            xx = -HX + 4 + k * ((2 * HX - 8) / 11)
            for zrow in (4.0, 9.5, 15.0):
                box(bm, xx - 0.7, xx + 0.7, sy * (HY - thick) - (0.2 if sy < 0 else -0.2) - 0.1, sy * (HY - thick) - (0.2 if sy < 0 else -0.2) + 0.1, zrow, zrow + 3.2, INNER)
    # atap ruang salat dan lorong
    box(bm, -HX, HX, -HY, HY, 20.0, 20.6, LEAD)
    # pendentif bola (potongan bola R = H akar2) luar dan dalam
    R = H * math.sqrt(2)
    for q in range(4):
        base = q * math.pi / 2
        for shell, flip, mi in ((0.0, False, STONE), (0.9, True, INNER)):
            grid = []
            for i in range(41):
                a = base + (math.pi / 2) * i / 40
                rmax = H / max(abs(math.cos(a)), abs(math.sin(a)))
                row = []
                for j in range(21):
                    r = H + (rmax - H) * j / 20
                    z = ZB + math.sqrt(max(R * R - r * r, 0.0))
                    row.append(bm.verts.new(((r - shell * r / R) * math.cos(a), (r - shell * r / R) * math.sin(a), z - shell * (z - ZB) / R)))
                grid.append(row)
            surface(bm, grid, mi, flip)
    # tambur 32 jendela dan kubah utama
    drum(bm, 0, 0, H - 0.3, RING_Z, RING_Z + 4.5, 32, STONE)
    for z0 in (RING_Z - 0.3, RING_Z + 4.2):
        revolve(bm, [(H + 0.4, z0), (H + 0.4, z0 + 0.6)], 0, 0, 0, 2 * math.pi, 128, STONE)
    dome(bm, 0, 0, H - 0.3, DOME_TOP - (RING_Z + 4.5), RING_Z + 4.5, 160, th=0.8)
    # dua setengah-kubah di sumbu kiblat (y) dan tambur kecil
    for sy in (-1, 1):
        cy = sy * H
        a0, a1 = (0.0, math.pi) if sy > 0 else (math.pi, 2 * math.pi)
        sd = list(reversed([(H * math.cos(math.pi / 2 * i / 24), ZB + H * math.sin(math.pi / 2 * i / 24)) for i in range(25)]))
        sd_in = [(max(r - 0.8, 0.0), z - 0.8) for r, z in sd]
        revolve(bm, sd, 0, cy, a0, a1, 64, LEAD, flip=(sy < 0))
        revolve(bm, sd_in, 0, cy, a0, a1, 64, INNER, flip=(sy > 0))
        revolve(bm, [(H, 0.0), (H, ZB)], 0, cy, a0, a1, 64, WALL, flip=(sy < 0))
        for k in range(9):
            a = a0 + (a1 - a0) * (k + 0.5) / 9
            m = Matrix.Translation((H * math.cos(a), cy + H * math.sin(a), 13)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Diagonal((0.5, 1.5, 5.0, 1.0))
            res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
            for f in {f for v in res["verts"] for f in v.link_faces}:
                f.material_index = INNER
    # kubah kecil lorong samping (dua tiap sisi x)
    for sx in (-1, 1):
        for cy in (-14.0, 14.0):
            cx = sx * 21.5
            drum(bm, cx, cy, 5.0, 20.6, 23.0, 12, STONE)
            dome(bm, cx, cy, 5.0, 3.6, 23.0, 24)
    # tiang lorong
    for sx in (-1, 1):
        for cy in (-18, -6, 6, 18):
            column(bm, sx * 14.5, cy, 11.0, 0.8, COL)

    # --- halaman (avlu) di sisi -y, 54 x 54 dengan pancuran
    arcade_court(bm, -27, 27, -HY - 54.0, -HY, 7.5, 4.8, True, True)
    # gerbang halaman: menara portal sederhana
    box(bm, -4, 4, -HY - 56.0, -HY - 54.0, 0, 10, STONE)
    dome(bm, 0, -HY - 55.0, 3.6, 2.4, 10, 20)

    # --- empat menara: 3+3+2+2 = 10 balkon (sumber), tinggi ILUSTRATIF (menara tinggi sekitar 76 m dari satu infobox)
    for sx in (-1, 1):
        minaret(bm, sx * (HX + 3.0), -HY, 76.0, 3)
        minaret(bm, sx * 29.0, -HY - 56.0, 62.0, 2)

    # --- kulliye: empat madrasah, rumah sakit, dapur umum (ILUSTRATIF letaknya)
    cell_court(bm, -62, 8, 30, 30)
    cell_court(bm, 62, 8, 30, 30)
    cell_court(bm, -62, -30, 30, 30)
    cell_court(bm, 62, -30, 30, 30)
    cell_court(bm, -70, -78, 34, 28)   # rumah sakit
    cell_court(bm, 70, -78, 34, 28)    # dapur umum
    # --- dua makam segi delapan berkubah di sisi kiblat
    for mx in (-12.0, 12.0):
        for k in range(8):
            a = math.pi / 8 + k * math.pi / 4
            nx, ny = mx + 5.5 * math.cos(a), HY + 14.0 + 5.5 * math.sin(a)
            m = Matrix.Translation((nx, ny, 4.0)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Diagonal((0.8, 4.6, 8.0, 1.0))
            res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
            for f in {f for v in res["verts"] for f in v.link_faces}:
                f.material_index = WALL
        drum(bm, mx, HY + 14.0, 5.0, 8.0, 10.0, 8, STONE)
        dome(bm, mx, HY + 14.0, 5.2, 4.0, 10.0, 32)

    me = bpy.data.meshes.new("Sulay")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Sulay", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [Vector(c) for c in ob.bound_box]
    print("segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 1), "x:", round(max(v.x for v in bb) - min(v.x for v in bb), 1), "y:", round(max(v.y for v in bb) - min(v.y for v in bb), 1))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
