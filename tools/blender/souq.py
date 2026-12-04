"""Dunia 0 (T12.2), rekonstruksi INTERPRETATIF: pasar kecil dan tempat singgah kafilah di tepi jalur, TANPA manusia dan TANPA hewan.

Isi: tujuh lapak beratap kain (tiang, atap miring, meja, barang), bal dan karung muatan yang diturunkan berderet, tiang tambat dengan
tali, timbangan dua piring di atas meja, kendi air, perapian batu, dan tikar. Warna kain dan bentuk ILUSTRATIF; tidak ada tulisan.
Tidak ada catatan arkeologis yang merinci pasar Makkah abad ke-6; ukuran dan susunan adalah tafsir (V-51, V-67).
Satuan: 1 unit = 1 m, z naik, pusat di (0, 0), dasar tanah z = 0.
Dijalankan: exec(open(path).read(), ns); ns["build_souq"]().
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix

def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0, tilt=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Rotation(tilt, 4, "Y") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, cx, cy, cz, r, h, mi, seg=8, r2=None):
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=Matrix.Translation((cx, cy, cz)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def blob(bm, cx, cy, cz, rx, ry, rz, mi, seg=10, rings=6):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((rx, ry, rz, 1.0)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def stall(bm, cx, cy, rot, cloth, rnd):
    """Lapak 4 x 3 m: empat tiang, atap kain miring, meja depan, tumpukan barang."""
    c, s = math.cos(rot), math.sin(rot)
    def at(x, y):
        return cx + x * c - y * s, cy + x * s + y * c
    for px, py, h in ((-2.0, -1.5, 2.6), (2.0, -1.5, 2.6), (-2.0, 1.5, 2.0), (2.0, 1.5, 2.0)):
        x, y = at(px, py)
        cyl(bm, x, y, h / 2, 0.06, h, 4, 6)
    x, y = at(0, 0)
    cube(bm, x, y, 2.35, 4.6, 3.4, 0.05, cloth, rot, tilt=math.radians(10))
    x, y = at(0, -1.2)
    cube(bm, x, y, 0.45, 3.4, 0.7, 0.9, 4, rot)
    for i in range(int(rnd.uniform(3, 6))):
        x, y = at(rnd.uniform(-1.4, 1.4), -1.2 + rnd.uniform(-0.15, 0.15))
        if rnd.random() < 0.5:
            blob(bm, x, y, 0.95, rnd.uniform(0.18, 0.3), rnd.uniform(0.18, 0.3), rnd.uniform(0.12, 0.22), rnd.choice((5, 6, 7)))
        else:
            cube(bm, x, y, 0.98, rnd.uniform(0.25, 0.45), rnd.uniform(0.2, 0.35), rnd.uniform(0.15, 0.3), rnd.choice((5, 6)), rnd.uniform(0, 1.5))
    x, y = at(0, 0.6)
    cube(bm, x, y, 0.07, 3.6, 1.6, 0.04, 8, rot)  # tikar

def bales(bm, x0, y0, rot, rnd, n=9):
    """Bal dan karung muatan kafilah yang diturunkan, bertumpuk dua tingkat."""
    c, s = math.cos(rot), math.sin(rot)
    for i in range(n):
        u = (i % 5) * 1.25 - 2.4
        v = (i // 5) * 1.0
        x, y = x0 + u * c - v * s, y0 + u * s + v * c
        cube(bm, x, y, 0.35, 1.05, 0.7, 0.7, rnd.choice((5, 6, 7)), rot + rnd.uniform(-0.12, 0.12))
        if rnd.random() < 0.55:
            cube(bm, x, y, 0.95, 0.9, 0.6, 0.5, rnd.choice((5, 6, 7)), rot + rnd.uniform(-0.2, 0.2))
        cube(bm, x, y, 0.37, 1.1, 0.06, 0.74, 4, rot)  # tali pengikat

def tether_line(bm, x0, y0, x1, y1, n):
    """Tiang tambat dan tali; ditinggalkan kosong (tidak ada hewan)."""
    L = math.hypot(x1 - x0, y1 - y0)
    ang = math.atan2(y1 - y0, x1 - x0)
    for i in range(n + 1):
        u = i / n
        cyl(bm, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0.6, 0.07, 1.2, 4, 6)
    cube(bm, (x0 + x1) / 2, (y0 + y1) / 2, 1.0, L, 0.03, 0.03, 9, ang)

def scale_table(bm, cx, cy):
    cube(bm, cx, cy, 0.4, 1.1, 0.6, 0.8, 4)
    cyl(bm, cx, cy, 1.15, 0.03, 0.7, 4, 6)
    cube(bm, cx, cy, 1.5, 0.9, 0.025, 0.025, 4)
    for dx in (-0.42, 0.42):
        cyl(bm, cx + dx, cy, 1.28, 0.16, 0.025, 8, 12)
        cube(bm, cx + dx, cy, 1.4, 0.01, 0.01, 0.2, 9)

def jar(bm, cx, cy, mi):
    blob(bm, cx, cy, 0.35, 0.3, 0.3, 0.35, mi, 10, 6)
    cyl(bm, cx, cy, 0.78, 0.1, 0.2, mi, 8, 0.14)

def hearth(bm, cx, cy, rnd):
    cyl(bm, cx, cy, 0.02, 0.75, 0.04, 10, 14)
    for i in range(10):
        a = i / 10 * math.tau
        blob(bm, cx + 0.8 * math.cos(a), cy + 0.8 * math.sin(a), 0.14, 0.16, 0.14, 0.12, 11, 6, 4)

def build_souq(seed=5):
    scene = bpy.context.scene
    rnd = random.Random(seed)
    mats = [
        mat("SqTanah", (0.62, 0.5, 0.36), 1.0),         # 0
        mat("SqKainOcher", (0.72, 0.5, 0.2), 0.95),     # 1
        mat("SqKainNila", (0.14, 0.2, 0.36), 0.95),     # 2
        mat("SqKainMerah", (0.5, 0.2, 0.14), 0.95),     # 3
        mat("SqKayu", (0.36, 0.25, 0.16), 0.8),         # 4
        mat("SqKarung", (0.66, 0.55, 0.38), 1.0),       # 5
        mat("SqBal", (0.5, 0.38, 0.26), 1.0),           # 6
        mat("SqKendi", (0.55, 0.3, 0.2), 0.8),          # 7
        mat("SqTikar", (0.7, 0.62, 0.42), 1.0),         # 8
        mat("SqTali", (0.45, 0.38, 0.28), 1.0),         # 9
        mat("SqAbu", (0.08, 0.07, 0.06), 1.0),          # 10
        mat("SqBatu", (0.4, 0.37, 0.33), 0.95),         # 11
    ]
    bm = bmesh.new()
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=36, radius1=19.0, radius2=19.0, depth=0.3, matrix=Matrix.Translation((0, 0, -0.15)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = 0
    cloths = (1, 2, 3, 1, 3, 2, 1)
    for i in range(7):
        a = math.radians(200 + i * 22)
        r = 13.0
        stall(bm, r * math.cos(a), r * math.sin(a), a + math.pi / 2 + math.pi, cloths[i], rnd)
    bales(bm, -3.5, 2.5, 0.25, rnd, 10)
    bales(bm, 4.0, 4.5, -0.4, rnd, 8)
    tether_line(bm, -6.5, -3.0, 0.5, -4.0, 6)
    scale_table(bm, 3.0, -1.0)
    for x, y, m in ((-1.5, -0.5, 7), (-0.9, -1.1, 7), (6.5, 0.5, 7), (-8.0, 4.0, 7)):
        jar(bm, x, y, m)
    hearth(bm, -1.0, 7.5, rnd)
    me = bpy.data.meshes.new("Souq")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Souq", me)
    scene.collection.objects.link(ob)
    print("segitiga:", sum(len(p.vertices) - 2 for p in me.polygons))
    return ob
