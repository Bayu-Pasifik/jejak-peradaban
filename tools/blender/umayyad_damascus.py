"""Masjid Umayyah Damaskus (T7.1), rekonstruksi INTERPRETATIF.

Dibangun 706–715 (sumber lain 705–715/711) oleh al-Walid I di bekas gereja Yohanes Pembaptis. Ciri yang dipakai: halaman persegi panjang
berarkade dua tingkat, ruang salat memanjang di sisi selatan dengan atap pelana dan transep tengah berkubah (Kubah Elang/Nisr, tinggi
sekitar 36 m menurut satu sumber), Kubah Perbendaharaan berdiri di atas delapan tiang di halaman, empat menara sudut persegi (asal dari
menara temenos). Ukuran lain (halaman, tinggi arkade, jumlah lengkung) ILUSTRATIF, belum terkonfirmasi (V-73). Pita emas polos tanpa
gambar; TANPA tulisan, TANPA manusia atau hewan. Satuan: 1 unit = 1 m, z naik, kiblat ke selatan (-y).
Dijalankan: exec(open(path).read(), ns); ns["build_umayyad"](export_path).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.7, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, cx, cy, cz, r, h, mi, seg=12, r2=None):
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=Matrix.Translation((cx, cy, cz)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def dome(bm, cx, cy, z, r, mi, sz=1.0, seg=24, rings=10):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, z)) @ Matrix.Diagonal((r, r, r * sz, 1.0)))
    low = [v for v in res["verts"] if v.co.z < z - 1e-4]
    bmesh.ops.delete(bm, geom=low, context="VERTS")
    for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
        f.material_index = mi

def gable(bm, cx, cy, z0, w, d, h, mi, along="x"):
    """Atap pelana: bentang w melintang, panjang d, tinggi h; along 'x' berarti bubungan sejajar sumbu x."""
    if along == "x":
        p = [(cx - d / 2, cy - w / 2, z0), (cx + d / 2, cy - w / 2, z0), (cx + d / 2, cy + w / 2, z0), (cx - d / 2, cy + w / 2, z0), (cx - d / 2, cy, z0 + h), (cx + d / 2, cy, z0 + h)]
        faces = [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)]
    else:
        p = [(cx - w / 2, cy - d / 2, z0), (cx + w / 2, cy - d / 2, z0), (cx + w / 2, cy + d / 2, z0), (cx - w / 2, cy + d / 2, z0), (cx, cy - d / 2, z0 + h), (cx, cy + d / 2, z0 + h)]
        faces = [(0, 1, 4), (2, 3, 5), (1, 2, 5, 4), (3, 0, 4, 5)]
    vs = [bm.verts.new(q) for q in p]
    for f in faces:
        bm.faces.new([vs[i] for i in f]).material_index = mi

def arcade(bm, x0, y0, x1, y1, z, rows, n, mi_col, mi_beam, h=4.0):
    L = math.hypot(x1 - x0, y1 - y0)
    ang = math.atan2(y1 - y0, x1 - x0)
    for r in range(rows):
        zz = z + r * (h + 0.6)
        for i in range(n + 1):
            u = i / n
            cyl(bm, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, zz + h / 2, 0.35, h, mi_col, 8)
        cube(bm, (x0 + x1) / 2, (y0 + y1) / 2, zz + h + 0.3, L, 0.7, 0.6, mi_beam, ang)

def build_umayyad(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Umayyad"):
            bpy.data.objects.remove(o, do_unlink=True)
    stone = mat("UmayBatu", (0.8, 0.74, 0.62), 0.85)           # 0
    lead = mat("UmayTimah", (0.45, 0.47, 0.5), 0.5)            # 1
    gold = mat("UmayEmas", (0.86, 0.64, 0.18), 0.3, 0.8)       # 2
    floor = mat("UmayLantai", (0.7, 0.64, 0.52), 0.8)          # 3
    dark = mat("UmayCelah", (0.12, 0.1, 0.08), 0.8)            # 4
    bm = bmesh.new()
    CW, CD = 122.0, 50.0     # halaman x, y
    # lantai halaman dan landasan
    cube(bm, 0, 0, -0.1, CW + 14, CD + 40, 0.2, 3)
    # arkade di tiga sisi halaman (barat, timur, utara), dua tingkat
    arcade(bm, -CW / 2, CD / 2, CW / 2, CD / 2, 0.0, 2, 30, 0, 0)       # utara
    arcade(bm, -CW / 2, -CD / 2, -CW / 2, CD / 2, 0.0, 2, 12, 0, 0)     # barat
    arcade(bm, CW / 2, -CD / 2, CW / 2, CD / 2, 0.0, 2, 12, 0, 0)       # timur
    # ruang salat memanjang di selatan: lebar 36, panjang CW, tinggi dinding 12; tiga lorong beratap pelana sejajar x
    HY = -CD / 2 - 18.0
    cube(bm, 0, HY, 6.0, CW, 36.0, 12.0, 0)
    for k, yy in enumerate((-(CD / 2 + 6.0), -(CD / 2 + 18.0), -(CD / 2 + 30.0))):
        gable(bm, 0, yy, 12.0, 12.0, CW, 5.0, 1, "x")
    # transep tengah (bentang tegak lurus kiblat) dengan atap pelana tinggi dan fasad lengkung gelap di sisi halaman
    gable(bm, 0, HY, 12.0, 16.0, 36.0, 11.0, 1, "y")
    cube(bm, 0, -CD / 2 + 0.05, 7.0, 14.0, 0.3, 11.0, 4)
    # kubah elang (Nisr): drum segi delapan dan kubah, tinggi total sekitar 36 m
    cyl(bm, 0, HY, 12.0 + 6.0, 9.0, 12.0, 0, 8)
    for k in range(8):
        a = 2 * math.pi * k / 8 + math.pi / 8
        cube(bm, 9.05 * math.cos(a), HY + 9.05 * math.sin(a), 20.0, 0.2, 1.4, 3.6, 4, a)
    dome(bm, 0, HY, 24.0, 9.2, 1, 1.1)
    cyl(bm, 0, HY, 36.0, 0.2, 3.0, 2, 8, 0.05)
    # Kubah Perbendaharaan: delapan tiang menopang kubah di halaman barat
    for k in range(8):
        a = 2 * math.pi * k / 8
        cyl(bm, -38.0 + 2.8 * math.cos(a), 0.0 + 2.8 * math.sin(a), 4.0, 0.3, 8.0, 0, 8)
    cube(bm, -38.0, 0.0, 8.0, 7.5, 7.5, 0.5, 3)
    cyl(bm, -38.0, 0.0, 9.5, 3.4, 3.0, 0, 8)
    dome(bm, -38.0, 0.0, 11.0, 3.6, 1, 1.0, 16, 8)
    cyl(bm, -38.0, 0.0, 15.0, 0.1, 1.2, 2, 6, 0.04)
    # empat menara sudut persegi
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx = sx * (CW / 2 + 3.0)
            cy = CD / 2 + 3.0 if sy > 0 else -CD / 2 - 36.0 - 3.0
            cube(bm, cx, cy, 12.0, 7.0, 7.0, 24.0, 0)
            cube(bm, cx, cy, 24.6, 8.0, 8.0, 1.2, 3)
            cube(bm, cx, cy, 28.0, 5.0, 5.0, 6.0, 0)
            gable(bm, cx, cy, 31.0, 5.5, 5.5, 3.0, 1, "x")
    # pita emas polos pada dinding ruang salat sisi halaman
    cube(bm, 0, -CD / 2 - 0.02, 10.5, CW, 0.2, 1.0, 2)
    me = bpy.data.meshes.new("Umayyad")
    bm.to_mesh(me)
    bm.free()
    for m in (stone, lead, gold, floor, dark):
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Umayyad", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [Vector(c) for c in ob.bound_box]
    print("segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 2))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
