"""Dunia 4 (Kairo dan Fez), T7.2, rekonstruksi INTERPRETATIF: Al-Azhar, al-Qarawiyyin, menara Mamluk, dan zellij.

Isi: (1) Al-Azhar: halaman persegi panjang beraskade, ruang salat berlorong dengan kubah rendah, dua menara persegi bertingkat;
(2) al-Qarawiyyin: halaman berpancuran dengan ruang salat berlorong beratap pelana ubin hijau dan satu ruang perpustakaan kecil;
(3) menara Mamluk bertiga tingkat (persegi, segi delapan, bundar berkubah kecil); (4) zellij BELUM dimodelkan sebagai mesh: akan berupa tekstur ubin geometris polos
(hanya pola bintang dan poligon) yang dipasang saat integrasi. Ukuran dan jumlah lengkung ILUSTRATIF (V-74..V-76).
TANPA tulisan, kaligrafi, manusia, atau hewan. Satuan: 1 unit = 1 m, z naik.
Dijalankan: exec(open(path).read(), ns); ns["build_azhar"](p); ns["build_qarawiyyin"](p); ns["build_minaret"](p).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.75, metal=0.0):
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

def dome(bm, cx, cy, z, r, mi, sz=1.0, seg=20, rings=8):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, z)) @ Matrix.Diagonal((r, r, r * sz, 1.0)))
    low = [v for v in res["verts"] if v.co.z < z - 1e-4]
    bmesh.ops.delete(bm, geom=low, context="VERTS")
    for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
        f.material_index = mi

def gable(bm, cx, cy, z0, w, d, h, mi):
    """Atap pelana, bubungan sejajar sumbu x."""
    p = [(cx - d / 2, cy - w / 2, z0), (cx + d / 2, cy - w / 2, z0), (cx + d / 2, cy + w / 2, z0), (cx - d / 2, cy + w / 2, z0), (cx - d / 2, cy, z0 + h), (cx + d / 2, cy, z0 + h)]
    vs = [bm.verts.new(q) for q in p]
    for f in ((0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)):
        bm.faces.new([vs[i] for i in f]).material_index = mi

def arcade_line(bm, x0, y0, x1, y1, n, h, mi_col, mi_beam, rows=1):
    L = math.hypot(x1 - x0, y1 - y0)
    ang = math.atan2(y1 - y0, x1 - x0)
    for r in range(rows):
        z = r * (h + 0.5)
        for i in range(n + 1):
            u = i / n
            cyl(bm, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z + h / 2, 0.3, h, mi_col, 8)
        cube(bm, (x0 + x1) / 2, (y0 + y1) / 2, z + h + 0.25, L, 0.6, 0.5, mi_beam, ang)

def minaret_body(bm, cx, cy, z0, mi_stone, mi_roof, mi_dark, scale=1.0):
    """Menara tiga tingkat: dasar persegi, tengah segi delapan, atas bundar dengan kubah kecil; balkon di antara tingkat."""
    s = scale
    cube(bm, cx, cy, z0 + 4.0 * s, 5.0 * s, 5.0 * s, 8.0 * s, mi_stone)
    cube(bm, cx, cy, z0 + 8.2 * s, 6.0 * s, 6.0 * s, 0.4 * s, mi_dark)
    cyl(bm, cx, cy, z0 + 13.0 * s, 2.2 * s, 9.0 * s, mi_stone, 8)
    cyl(bm, cx, cy, z0 + 17.7 * s, 3.0 * s, 0.4 * s, mi_dark, 8)
    cyl(bm, cx, cy, z0 + 21.0 * s, 1.5 * s, 6.5 * s, mi_stone, 12)
    cyl(bm, cx, cy, z0 + 24.6 * s, 2.0 * s, 0.4 * s, mi_dark, 12)
    cyl(bm, cx, cy, z0 + 26.5 * s, 1.2 * s, 3.4 * s, mi_stone, 12)
    dome(bm, cx, cy, z0 + 28.2 * s, 1.3 * s, mi_roof, 1.4, 12, 6)
    cyl(bm, cx, cy, z0 + 30.6 * s, 0.08 * s, 1.4 * s, mi_dark, 6)
    for k in range(4):   # jendela gelap pada tingkat persegi
        a = k * math.pi / 2
        cube(bm, cx + 2.55 * s * math.cos(a), cy + 2.55 * s * math.sin(a), z0 + 5.5 * s, 0.1, 1.1 * s, 2.0 * s, mi_dark, a)

def finish(bm, name, mats, export_path):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [Vector(c) for c in ob.bound_box]
    print(name, "segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 2))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob

def _clear(prefix):
    for o in list(bpy.data.objects):
        if o.name.startswith(prefix):
            bpy.data.objects.remove(o, do_unlink=True)

def build_azhar(export_path=None):
    _clear("Azhar")
    stone = mat("AzharBatu", (0.78, 0.7, 0.55), 0.85)       # 0
    floor = mat("AzharLantai", (0.65, 0.58, 0.46), 0.8)     # 1
    roof = mat("AzharAtap", (0.55, 0.5, 0.42), 0.9)         # 2
    dark = mat("AzharCelah", (0.12, 0.1, 0.08), 0.8)        # 3
    bm = bmesh.new()
    CW, CD = 40.0, 28.0
    cube(bm, 0, 0, -0.1, CW + 40, CD + 50, 0.2, 1)
    # halaman beraskade tiga sisi dan ruang salat (selatan) berlorong lima, kiblat ke -y
    arcade_line(bm, -CW / 2, CD / 2, CW / 2, CD / 2, 12, 4.0, 0, 0, 2)
    arcade_line(bm, -CW / 2, -CD / 2, -CW / 2, CD / 2, 8, 4.0, 0, 0, 2)
    arcade_line(bm, CW / 2, -CD / 2, CW / 2, CD / 2, 8, 4.0, 0, 0, 2)
    HY = -CD / 2 - 12.0
    cube(bm, 0, HY, 4.0, CW + 4, 24.0, 8.0, 0)
    for k in range(-2, 3):
        gable(bm, 0, HY + k * 4.6, 8.0, 4.6, CW + 4, 2.4, 2)
    cube(bm, 0, -CD / 2 + 0.05, 4.0, 10.0, 0.2, 7.0, 3)
    dome(bm, 0, HY, 8.0, 5.0, 2, 1.0, 20, 8)
    # dua menara persegi bertingkat di sudut utara fasad (ilustratif, bukan lokasi sebenarnya)
    for sx in (-1, 1):
        minaret_body(bm, sx * (CW / 2 + 4.0), CD / 2 + 4.0, 0.0, 0, 2, 3, 0.7)
    return finish(bm, "Azhar", (stone, floor, roof, dark), export_path)

def build_qarawiyyin(export_path=None):
    _clear("Qarawiyyin")
    stone = mat("QarBatu", (0.84, 0.8, 0.7), 0.85)           # 0
    tileg = mat("QarUbinHijau", (0.1, 0.42, 0.3), 0.35)      # 1
    floor = mat("QarLantai", (0.75, 0.7, 0.58), 0.8)         # 2
    wood = mat("QarKayu", (0.38, 0.26, 0.16), 0.8)           # 3
    water = mat("QarAir", (0.2, 0.5, 0.55), 0.05)            # 4
    dark = mat("QarCelah", (0.1, 0.09, 0.07), 0.8)           # 5
    bm = bmesh.new()
    CW, CD = 24.0, 16.0
    cube(bm, 0, 0, -0.1, CW + 30, CD + 40, 0.2, 2)
    # halaman dan pancuran (kolam segi delapan di tengah)
    cyl(bm, 0, 0, 0.1, 2.6, 0.5, 0, 8)
    cyl(bm, 0, 0, 0.32, 2.2, 0.1, 4, 8)
    # arkade pendek di utara, barat, timur
    arcade_line(bm, -CW / 2, CD / 2, CW / 2, CD / 2, 8, 3.6, 0, 0, 1)
    arcade_line(bm, -CW / 2, -CD / 2, -CW / 2, CD / 2, 6, 3.6, 0, 0, 1)
    arcade_line(bm, CW / 2, -CD / 2, CW / 2, CD / 2, 6, 3.6, 0, 0, 1)
    # ruang salat berlorong dengan atap pelana ubin hijau (lorong sejajar x), selatan
    HY = -CD / 2 - 10.0
    cube(bm, 0, HY, 3.5, CW + 6, 20.0, 7.0, 0)
    for k in range(-2, 3):
        gable(bm, 0, HY + k * 4.0, 7.0, 4.0, CW + 6, 2.6, 1)
    cube(bm, 0, -CD / 2 + 0.05, 3.5, 7.0, 0.2, 6.0, 5)
    # ruang perpustakaan kecil di barat halaman: ruang persegi beratap datar, rak kayu di dinding dalam (balok)
    cube(bm, -CW / 2 - 7.0, 0, 3.0, 10.0, 12.0, 6.0, 0)
    for k in range(5):
        cube(bm, -CW / 2 - 2.1, -4.0 + k * 2.0, 2.6, 0.5, 1.6, 4.4, 3)
    cube(bm, -CW / 2 - 7.0, 0, 6.2, 10.4, 12.4, 0.4, 3)
    # menara persegi sederhana
    cube(bm, CW / 2 + 5.0, CD / 2 + 3.0, 8.0, 4.0, 4.0, 16.0, 0)
    cube(bm, CW / 2 + 5.0, CD / 2 + 3.0, 16.4, 4.6, 4.6, 0.8, 1)
    gable(bm, CW / 2 + 5.0, CD / 2 + 3.0, 16.8, 3.4, 3.4, 2.0, 1)
    return finish(bm, "Qarawiyyin", (stone, tileg, floor, wood, water, dark), export_path)

def build_minaret(export_path=None):
    _clear("Minaret")
    stone = mat("MinStone", (0.8, 0.72, 0.58), 0.85)    # 0
    roof = mat("MinKubah", (0.45, 0.5, 0.48), 0.5)      # 1
    dark = mat("MinCelah", (0.14, 0.12, 0.1), 0.8)      # 2
    bm = bmesh.new()
    cube(bm, 0, 0, -0.5, 12.0, 12.0, 1.0, 0)
    minaret_body(bm, 0, 0, 0.0, 0, 1, 2, 1.0)
    return finish(bm, "Minaret", (stone, roof, dark), export_path)
