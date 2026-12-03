"""Pelataran Singa Alhambra (T4.4), rekonstruksi interpretatif.

Isi: lantai pelataran, galeri tiang ramping di keempat sisi (tiang berkelompok, kepala tiang, balok, lengkung datar berlubang),
dua paviliun di ujung pendek dengan kanopi muqarnas (tingkat korbel bersusun), pancuran tengah: kolam bulat, dua belas singa
(bentuk sederhana dari balok dan silinder, bukan patung rinci) mengelilingi pangkal, mangkuk atas dan pancuran, serta empat
saluran air ke arah mata angin. Tidak ada tulisan; hiasan dinding hanya pola geometris.
Nilai ILUSTRATIF (bukan data sumber): ukuran pelataran 18 x 11 m, jumlah tiang, bentuk singa, jumlah tingkat muqarnas.
Satu-satunya angka yang berasal dari rujukan: dua belas singa (CONTENT.md §4); Pelataran Singa dari masa Muhammad V.
Satuan: 1 unit = 1 m, z naik. Dijalankan di Blender: exec(open(path).read()); build_court(export_path).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

LX, LY = 18.0, 11.0     # ukuran pelataran ILUSTRATIF
COL_H = 3.0
GAL = 2.2               # lebar galeri

def mat(name, rgb, rough=0.8, metal=0.0, alpha=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if alpha is not None:
        b.inputs["Alpha"].default_value = alpha
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def lathe(bm, profile, seg, mi, at=(0.0, 0.0, 0.0), cap=True):
    ax, ay, az = at
    rings = [[bm.verts.new((ax + r * math.cos(2 * math.pi * i / seg), ay + r * math.sin(2 * math.pi * i / seg), az + z)) for i in range(seg)] for r, z in profile]
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i])).material_index = mi
    if cap:
        bm.faces.new(list(reversed(rings[0]))).material_index = mi
        bm.faces.new(rings[-1]).material_index = mi

def column(bm, x, y, mi):
    r = 0.07
    prof = [(r * 1.8, 0.0), (r * 1.8, 0.08), (r * 1.2, 0.12), (r, 0.16), (r, COL_H - 0.38), (r * 1.3, COL_H - 0.34), (r * 1.7, COL_H - 0.26),
            (r * 2.0, COL_H - 0.14), (r * 2.1, COL_H)]
    lathe(bm, prof, 14, mi, (x, y, 0.0))

def flat_arch(bm, x0, x1, fixed, z0, along_x, mi, thick=0.08):
    """Lengkung datar berlubang antara dua tiang: pelat dengan setengah elips dibuang (dibangun dari batang vertikal)."""
    n = 14
    w = x1 - x0
    for i in range(n):
        u0 = x0 + w * i / n
        u1 = x0 + w * (i + 1) / n
        um = (u0 + u1) / 2
        t = (um - (x0 + x1) / 2) / (w / 2)
        drop = 0.5 * math.sqrt(max(0.0, 1 - t * t)) * 0.95
        h = 0.62 - drop * 1.0
        zc = z0 - h / 2
        if along_x:
            cube(bm, um, fixed, zc, u1 - u0, thick, h, mi)
        else:
            cube(bm, fixed, um, zc, thick, u1 - u0, h, mi)

def gallery_side(bm, p0, p1, mi_col, mi_wall):
    (x0, y0), (x1, y1) = p0, p1
    along_x = abs(y1 - y0) < 1e-6
    length = abs(x1 - x0) if along_x else abs(y1 - y0)
    n = int(length / 0.8)
    step = length / n
    for i in range(n + 1):
        t = i * step
        # tiang berkelompok: satu, dua, satu (pola ritmis)
        for off in ((0.0,) if i % 3 != 1 else (-0.1, 0.1)):
            if along_x:
                column(bm, min(x0, x1) + t, y0 + off, mi_col)
            else:
                column(bm, x0 + off, min(y0, y1) + t, mi_col)
    # balok di atas tiang
    if along_x:
        cube(bm, (x0 + x1) / 2, y0, COL_H + 0.06, length, 0.34, 0.12, mi_wall)
        for i in range(n):
            flat_arch(bm, min(x0, x1) + i * step, min(x0, x1) + (i + 1) * step, y0, COL_H, True, mi_wall)
    else:
        cube(bm, x0, (y0 + y1) / 2, COL_H + 0.06, 0.34, length, 0.12, mi_wall)
        for i in range(n):
            flat_arch(bm, min(y0, y1) + i * step, min(y0, y1) + (i + 1) * step, x0, COL_H, False, mi_wall)

def muqarnas(bm, cx, cy, z0, mi, tiers=6, base=1.8):
    """Kanopi muqarnas: tingkat persegi yang diputar bergantian, tiap tingkat berisi prisma korbel kecil, menyempit ke atas."""
    for t in range(tiers):
        s = base * (1 - t / (tiers + 0.5))
        rot = (math.pi / 4) * (t % 2)
        z = z0 + t * 0.16
        k = 4 + t
        for side in range(4):
            a = side * math.pi / 2 + rot
            for q in range(k):
                u = (q + 0.5) / k - 0.5
                px = cx + (s / 2) * math.cos(a) - u * s * math.sin(a)
                py = cy + (s / 2) * math.sin(a) + u * s * math.cos(a)
                cube(bm, px, py, z, s / k * 0.9, 0.16, 0.14, mi, rotz=a + math.pi / 2)
                cube(bm, px, py, z + 0.1, s / k * 0.5, 0.1, 0.07, mi, rotz=a + math.pi / 2)
    cube(bm, cx, cy, z0 + tiers * 0.16, 0.18, 0.18, 0.14, mi)

def lion(bm, cx, cy, angle, mi, base_z):
    """Singa sederhana menghadap keluar dari pusat: badan, dada, kepala dengan surai, empat kaki, ekor."""
    ca, sa = math.cos(angle), math.sin(angle)
    def p(fwd, side, z):
        return (cx + fwd * ca - side * sa, cy + fwd * sa + side * ca, base_z + z)
    def b(fwd, side, z, sx, sy, sz):
        x, y, zz = p(fwd, side, z)
        cube(bm, x, y, zz, sx, sy, sz, mi, rotz=angle)
    b(0.0, 0.0, 0.52, 0.62, 0.32, 0.34)            # badan
    b(0.28, 0.0, 0.66, 0.24, 0.30, 0.34)           # dada
    b(0.46, 0.0, 0.78, 0.22, 0.26, 0.26)           # kepala
    b(0.52, 0.0, 0.76, 0.12, 0.2, 0.18)            # moncong
    b(0.4, 0.0, 0.74, 0.1, 0.4, 0.4)               # surai
    for fx in (-0.22, 0.24):
        for sy in (-0.11, 0.11):
            b(fx, sy, 0.17, 0.12, 0.12, 0.34)      # kaki
    b(-0.38, 0.0, 0.5, 0.18, 0.06, 0.06)           # ekor
    b(-0.48, 0.0, 0.42, 0.06, 0.06, 0.2)

def fountain(bm, mi_stone, mi_water):
    # kolam bulat rendah dengan bibir
    lathe(bm, [(0.0, 0.0), (2.0, 0.0), (2.0, 0.2), (1.9, 0.2)], 48, mi_stone, cap=False)
    lathe(bm, [(1.9, 0.2), (1.9, 0.1), (0.0, 0.1)], 48, mi_water, cap=False)
    # lantai kolam atas dan pangkal
    lathe(bm, [(1.2, 0.2), (1.2, 0.3), (0.0, 0.3)], 36, mi_stone)
    # dua belas singa mengelilingi pangkal
    for i in range(12):
        a = 2 * math.pi * i / 12
        lion(bm, 0.78 * math.cos(a), 0.78 * math.sin(a), a, mi_stone, 0.3)
    # tabung bawah dan mangkuk atas
    lathe(bm, [(0.0, 0.3), (0.55, 0.3), (0.55, 0.9), (0.62, 1.0), (0.62, 1.2), (0.0, 1.2)], 36, mi_stone)
    lathe(bm, [(0.0, 1.2), (0.95, 1.2), (1.0, 1.28), (0.9, 1.32), (0.0, 1.32)], 36, mi_stone)
    lathe(bm, [(0.0, 1.32), (0.4, 1.32), (0.28, 1.5), (0.14, 1.62), (0.0, 1.7)], 24, mi_stone)
    # saluran air ke empat arah
    for a in (0.0, math.pi / 2, math.pi, 3 * math.pi / 2):
        for k in range(2):
            d = 2.0 + k * 0.0
        cube(bm, 4.0 * math.cos(a), 4.0 * math.sin(a), 0.03, 4.0 if abs(math.cos(a)) > 0.5 else 0.14, 4.0 if abs(math.sin(a)) > 0.5 else 0.14, 0.06, mi_water)

def build_court(export_path=None, seed=5):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("LionCourt"):
            bpy.data.objects.remove(o, do_unlink=True)
    stone = mat("CourtPualam", (0.82, 0.8, 0.74), 0.45)      # 0
    stucco = mat("CourtStuko", (0.8, 0.74, 0.62), 0.75)      # 1
    floor = mat("CourtLantai", (0.66, 0.6, 0.5), 0.85)       # 2
    water = mat("CourtAir", (0.3, 0.5, 0.55), 0.05, 0.0)     # 3
    bm = bmesh.new()
    cube(bm, 0, 0, -0.05, LX + 2 * GAL, LY + 2 * GAL, 0.1, 2)
    hx, hy = LX / 2, LY / 2
    gallery_side(bm, (-hx, -hy), (hx, -hy), 0, 1)
    gallery_side(bm, (-hx, hy), (hx, hy), 0, 1)
    gallery_side(bm, (-hx, -hy), (-hx, hy), 0, 1)
    gallery_side(bm, (hx, -hy), (hx, hy), 0, 1)
    # paviliun di dua ujung pendek: empat tiang sudut dan kanopi muqarnas
    for sx in (-1, 1):
        cx = sx * (hx - 1.4)
        for dx in (-0.9, 0.9):
            for dy in (-0.9, 0.9):
                column(bm, cx + dx, dy, 0)
        cube(bm, cx, 0, COL_H + 0.08, 2.1, 2.1, 0.16, 1)
        muqarnas(bm, cx, 0, COL_H + 0.18, 1)
    fountain(bm, 0, 3)
    me = bpy.data.meshes.new("LionCourt")
    bm.to_mesh(me)
    bm.free()
    for m in (stone, stucco, floor, water):
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("LionCourt", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [Vector(c) for c in ob.bound_box]
    print("segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 2), "lebar:", round(max(v.x for v in bb) - min(v.x for v in bb), 2))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
                                  export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
