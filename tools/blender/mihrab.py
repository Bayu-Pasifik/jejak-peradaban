"""Mihrab dan kubah mihrab Mezquita (T4.3), rekonstruksi interpretatif high-poly.

Isi: dinding kiblat dengan bukaan lengkung tapal kuda, cincin batu lengkung bergantian bata dan batu putih, bingkai persegi (alfiz) dengan
pita mosaik emas berupa tesera kecil, panel relief stuko (bintang delapan) di kedua sisi, dua pasang kolom kecil di sisi bukaan, ruang
ceruk berdenah setengah-delapan sisi, dan kubah kerang beriga (gadroon) di atasnya.
Nilai ILUSTRATIF (bukan data sumber): lebar bukaan 1,9 m, tinggi bukaan sekitar 4,2 m, kedalaman ceruk 2,0 m, jumlah iga kubah, pola relief.
TIDAK ada tulisan/kaligrafi buatan: pita tulisan asli dibiarkan polos (lihat CONTENT.md §4).
Satuan: 1 unit = 1 m, z naik, muka dinding di y=0, ceruk menjorok ke +y.
Dijalankan di Blender: exec(open(path).read()); build_mihrab(export_path).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

W, H, D = 5.4, 7.2, 0.7          # dinding ILUSTRATIF
OPEN_W = 1.9                     # lebar bukaan
SPRING = 2.3                     # tinggi garis kaki lengkung
NICHE_D = 2.0                    # kedalaman ceruk
RIBS = 13                        # iga kubah kerang

def mat(name, rgb, rough=0.8, metal=0.0, emit=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def horseshoe(cx, cz, rad, n, extra=0.3):
    a0, a1 = math.pi + extra, -extra
    return [(cx + rad * math.cos(a0 + (a1 - a0) * i / n), cz + rad * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]

def box(bm, x0, x1, y0, y1, z0, z1, mi):
    m = Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @ Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def wall_front(bm, mi):
    """Muka dinding berlubang lengkung: segi-empat luar dengan lubang tapal kuda, tebal D (y 0..D)."""
    rad = OPEN_W / 2
    cz = SPRING
    arc = horseshoe(0.0, cz, rad, 40)
    left_foot, right_foot = arc[0], arc[-1]
    outline = [(-W / 2, 0.0), (-rad, 0.0)] + [(-rad, 0.0)]
    # kaki lurus ke tanah lalu busur: poligon lubang = kaki kiri (z=0) -> busur -> kaki kanan (z=0)
    hole = [(left_foot[0], 0.0)] + arc + [(right_foot[0], 0.0)]
    # bangun sebagai dua kolom samping + panel atas yang berlubang oleh busur
    def strip(xs0, xs1):
        box(bm, xs0, xs1, 0.0, D, 0.0, H, mi)
    strip(-W / 2, left_foot[0])
    strip(right_foot[0], W / 2)
    # bagian di atas lubang: batang vertikal per titik busur
    xs = [p[0] for p in arc]
    for i in range(len(arc) - 1):
        x0, x1 = xs[i], xs[i + 1]
        zt = min(arc[i][1], arc[i + 1][1])
        box(bm, min(x0, x1), max(x0, x1), 0.0, D, zt, H, mi)
    return arc

def voussoir_ring(bm, arc_c, r_in, r_out, extra, n, depth, y0):
    cx, cz = arc_c
    a0, a1 = math.pi + extra, -extra
    for k in range(n):
        s0 = a0 + (a1 - a0) * k / n
        s1 = a0 + (a1 - a0) * (k + 1) / n
        pts = [(cx + r_in * math.cos(s0), cz + r_in * math.sin(s0)), (cx + r_out * math.cos(s0), cz + r_out * math.sin(s0)),
               (cx + r_out * math.cos(s1), cz + r_out * math.sin(s1)), (cx + r_in * math.cos(s1), cz + r_in * math.sin(s1))]
        vs = [bm.verts.new((u, y, z)) for y in (y0, y0 + depth) for (u, z) in pts]
        for fi in [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]:
            f = bm.faces.new([vs[i] for i in fi])
            f.material_index = k % 2  # 0 bata merah, 1 batu putih

def lathe(bm, profile, seg, mi):
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)] for r, z in profile]
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i])).material_index = mi
    bm.faces.new(list(reversed(rings[0]))).material_index = mi
    bm.faces.new(rings[-1]).material_index = mi

def star8(bm, cx, cz, r, y, h, mi):
    """Bintang delapan (dua persegi bertumpuk) timbul setinggi h dari muka dinding."""
    for rot in (0.0, math.pi / 4):
        pts = [(cx + r * math.cos(rot + math.pi / 4 + k * math.pi / 2), cz + r * math.sin(rot + math.pi / 4 + k * math.pi / 2)) for k in range(4)]
        vs = [bm.verts.new((u, y - h, z)) for (u, z) in pts] + [bm.verts.new((u, y, z)) for (u, z) in pts]
        for fi in [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]:
            bm.faces.new([vs[i] for i in fi]).material_index = mi
    # titik tengah kecil tegak sebagai relief tambahan
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((cx, y - h * 1.4, cz)) @ Matrix.Diagonal((r * 0.28, h * 1.2, r * 0.28, 1.0)))

def scallop_dome(bm, mi_stucco, mi_gold):
    """Setengah kubah kerang di atas ceruk: iga radial dengan penampang bergelombang (gadroon), menghadap -y."""
    rad = NICHE_D * 0.55 + OPEN_W * 0.0
    rad = OPEN_W / 2 + 0.12
    z0 = SPRING + OPEN_W / 2 + 0.55
    rows, cols = 18, RIBS * 8
    grid = []
    for i in range(rows + 1):
        phi = (math.pi / 2) * i / rows  # 0 di pinggir bawah, pi/2 di puncak
        row = []
        for j in range(cols + 1):
            th = math.pi * j / cols       # setengah lingkaran 0..pi
            wob = 1.0 - 0.06 * (0.5 - 0.5 * math.cos(th * RIBS)) * math.sin(phi * 0.9 + 0.3)
            r = rad * math.cos(phi) * wob
            x = r * math.cos(th)
            y = r * math.sin(th) * (NICHE_D / rad) * 0.5
            z = z0 + rad * math.sin(phi) * 0.95
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for i in range(rows):
        for j in range(cols):
            f = bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
            f.material_index = mi_gold if (j // 4) % 2 == 0 and i % 3 == 1 else mi_stucco

def tesserae(bm, x0, x1, z, rows, size, y, mi, rnd):
    n = int((x1 - x0) / size)
    for r in range(rows):
        for c in range(n):
            jx, jz = rnd.uniform(-0.002, 0.002), rnd.uniform(-0.002, 0.002)
            cx = x0 + (c + 0.5) * size + jx
            cz = z + (r + 0.5) * size + jz
            m = Matrix.Translation((cx, y, cz)) @ Matrix.Diagonal((size * 0.92, size * 0.5, size * 0.92, 1.0))
            res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
            for f in {f for v in res["verts"] for f in v.link_faces}:
                f.material_index = mi

def niche(bm, mi):
    """Ruang ceruk: setengah-oktagon, dinding tegak sampai garis kaki kubah."""
    rad = OPEN_W / 2 + 0.12
    top = SPRING + OPEN_W / 2 + 0.55
    pts = []
    for k in range(5):
        a = math.pi * k / 4
        pts.append((rad * math.cos(a), D + rad * math.sin(a) * (NICHE_D - D) / rad * 0.5 + 0.0))
    for a, b in zip(pts, pts[1:]):
        vs = [bm.verts.new((a[0], a[1], 0.0)), bm.verts.new((b[0], b[1], 0.0)), bm.verts.new((b[0], b[1], top)), bm.verts.new((a[0], a[1], top))]
        bm.faces.new(vs).material_index = mi
    # lantai
    fl = [bm.verts.new((p[0], p[1], 0.0)) for p in pts]
    bm.faces.new(fl).material_index = mi

def build_mihrab(export_path=None, seed=3):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Mihrab"):
            bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(seed)
    mats = [
        mat("MihrabBata", (0.58, 0.2, 0.14), 0.9),                 # 0
        mat("MihrabBatuPutih", (0.82, 0.78, 0.68), 0.8),           # 1
        mat("MihrabStuko", (0.78, 0.72, 0.6), 0.7),                # 2
        mat("MihrabEmas", (0.83, 0.62, 0.2), 0.3, 0.9),            # 3
        mat("MihrabMarmer", (0.74, 0.71, 0.65), 0.5),              # 4
    ]
    bm = bmesh.new()
    arc = wall_front(bm, 2)
    # cincin batu lengkung di muka dinding, sedikit menonjol
    rad = OPEN_W / 2
    voussoir_ring(bm, (0.0, SPRING), rad, rad + 0.3, 0.3, 25, 0.12, -0.12)
    # bingkai persegi (alfiz) tiga lapis, menonjol bertahap
    fx0, fx1 = -(OPEN_W / 2 + 0.95), OPEN_W / 2 + 0.95
    ztop = SPRING + rad + 0.9
    for i, g in enumerate((0.0, 0.1, 0.2)):
        t = 0.08
        box(bm, fx0 - g, fx0 - g + t, -0.04 * (i + 1), 0.0, 0.0, ztop + g, 2)
        box(bm, fx1 + g - t, fx1 + g, -0.04 * (i + 1), 0.0, 0.0, ztop + g, 2)
        box(bm, fx0 - g, fx1 + g, -0.04 * (i + 1), 0.0, ztop + g - t, ztop + g, 2)
    # pita mosaik emas: dua baris tesera di tepi atas dan kiri/kanan alfiz (bidang kosong tanpa tulisan)
    tesserae(bm, fx0 + 0.15, fx1 - 0.15, ztop - 0.38, 3, 0.06, -0.14, 3, rnd)
    # pita emas melengkung mengikuti lengkung dalam
    a0, a1 = math.pi + 0.3, -0.3
    for k in range(60):
        a = a0 + (a1 - a0) * k / 59
        for ring in range(2):
            rr = rad + 0.34 + ring * 0.07
            m = Matrix.Translation((rr * math.cos(a), -0.13, SPRING + rr * math.sin(a))) @ Matrix.Rotation(-(a + math.pi / 2), 4, "Y") @ Matrix.Diagonal((0.055, 0.03, 0.055, 1.0))
            res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
            for f in {f for v in res["verts"] for f in v.link_faces}:
                f.material_index = 3
    # panel relief stuko: bintang delapan dalam kisi di kedua sisi
    for side in (-1, 1):
        for row in range(5):
            for col in range(2):
                cx = side * (OPEN_W / 2 + 0.38 + 0.0 + col * 0.0 + col * 0.0)
                cx = side * (rad + 0.45 + col * 0.55 + 0.55)
                cz = 0.7 + row * 0.95
                if abs(cx) < W / 2 - 0.2 and cz < H - 0.4:
                    star8(bm, cx, cz, 0.22, 0.0, 0.025, 2)
    # dua pasang kolom kecil di sisi bukaan
    for sx in (-1, 1):
        for off in (0.0, 0.3):
            col = bmesh.new()
            lathe(col, [(0.1, 0.0), (0.1, 0.1), (0.06, 0.16), (0.055, SPRING - 0.2), (0.07, SPRING - 0.1), (0.1, SPRING - 0.04), (0.1, SPRING)], 20, 4)
            bmesh.ops.translate(col, verts=col.verts, vec=(sx * (rad + 0.1 + off), -0.2, 0.0))
            me_c = bpy.data.meshes.new("c")
            col.to_mesh(me_c)
            col.free()
            bm.from_mesh(me_c)
            bpy.data.meshes.remove(me_c)
    niche(bm, 2)
    scallop_dome(bm, 2, 3)
    me = bpy.data.meshes.new("Mihrab")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Mihrab", me)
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
