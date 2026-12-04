"""Dunia 10 dan 11 (T13.7/T13.10), rekonstruksi INTERPRETATIF yang sangat disederhanakan: mesin cetak tangan dan masjid nasional bergaya modern.

Isi: (1) mesin cetak tangan bersekrup kayu (diorama di atas plinth; BUKAN replika mesin Bulaq tertentu); (2) masjid nasional bergaya modern ala Istiqlal:
alas, aula persegi bertingkat dengan balkon berundak dan sirip fasad, kubah besar berdrum, satu menara tinggi tegak dan plaza berkolam. Ukuran dan detail
ILUSTRATIF (V-08); tanpa tulisan, tanpa manusia atau hewan, tanpa foto bidang berlisensi. 1 unit = 1 m, z naik.
Dijalankan: exec(open(path).read(), ns); ns["build_press"](); ns["build_national"]().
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

def cyl(bm, cx, cy, cz, r, h, mi, seg=16, r2=None):
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=Matrix.Translation((cx, cy, cz)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def dome(bm, cx, cy, z, r, mi, sz=1.0, seg=40, rings=14):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, z)) @ Matrix.Diagonal((r, r, r * sz, 1.0)))
    low = [v for v in res["verts"] if v.co.z < z - 1e-4]
    bmesh.ops.delete(bm, geom=low, context="VERTS")
    for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
        f.material_index = mi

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
    print(name, "segitiga:", sum(len(p.vertices) - 2 for p in me.polygons))
    return ob

def _clear(prefix):
    for o in list(bpy.data.objects):
        if o.name.startswith(prefix):
            bpy.data.objects.remove(o, do_unlink=True)

def _mats():
    return (mat("MdBeton", (0.78, 0.77, 0.74), 0.85),    # 0
            mat("MdPutih", (0.93, 0.92, 0.88), 0.6),     # 1
            mat("MdKubah", (0.7, 0.72, 0.74), 0.35, 0.6),# 2
            mat("MdKaca", (0.18, 0.26, 0.3), 0.15),      # 3
            mat("MdKolam", (0.25, 0.45, 0.55), 0.15),    # 4
            mat("MdLantai", (0.66, 0.62, 0.55), 0.9),    # 5
            mat("MdKayu", (0.4, 0.27, 0.16), 0.8),       # 6
            mat("MdBesi", (0.16, 0.16, 0.17), 0.5, 0.7), # 7
            mat("MdKertas", (0.9, 0.86, 0.74), 0.95))    # 8

def build_press(export_path=None):
    """Mesin cetak tangan bersekrup: rangka kayu, sekrup dan tuas besi, meja cetak, tumpukan kertas, pelat tinta; di atas plinth."""
    _clear("Press")
    ms = _mats()
    bm = bmesh.new()
    cube(bm, 0, 0, 0.1, 3.2, 2.4, 0.2, 5)
    # rangka: dua tiang, balok atas, alas
    for sx in (-1, 1):
        cube(bm, sx * 0.55, 0, 1.0, 0.18, 0.5, 1.6, 6)
    cube(bm, 0, 0, 1.95, 1.4, 0.55, 0.22, 6)
    cube(bm, 0, 0, 0.35, 1.4, 0.7, 0.3, 6)
    # sekrup, plat penekan, dan tuas
    cyl(bm, 0, 0, 1.45, 0.08, 1.2, 7, 10)
    cube(bm, 0, 0, 0.88, 0.7, 0.55, 0.06, 7)
    cube(bm, 0, 0, 1.0, 1.4, 0.06, 0.06, 7, math.radians(20))
    cyl(bm, 0.65, 0.12, 1.0, 0.07, 0.1, 7, 8)
    # meja cetak bergeser dan tumpukan kertas
    cube(bm, 0.95, 0, 0.62, 1.1, 0.6, 0.12, 6)
    cube(bm, 0, 0, 0.55, 0.62, 0.45, 0.04, 8)
    cube(bm, -0.85, 0.5, 0.35, 0.5, 0.4, 0.25, 8)
    # papan huruf (kotak abu-abu tanpa huruf terbaca)
    cube(bm, -0.9, -0.6, 0.28, 0.7, 0.4, 0.1, 7)
    return finish(bm, "Press", ms, export_path)

def build_national(export_path=None):
    """Masjid nasional bergaya modern: aula persegi 80 m bertingkat, kubah di atas drum, menara tegak di pojok, kolam di plaza."""
    _clear("National")
    ms = _mats()
    bm = bmesh.new()
    cube(bm, 0, -20, -0.1, 260, 280, 0.2, 5)
    # plaza dan kolam
    cube(bm, 0, -70, 0.1, 120.0, 60.0, 0.2, 5)
    cube(bm, 0, -70, 0.2, 40.0, 30.0, 0.3, 4)
    # alas, tangga, dan aula bertingkat (lima balkon berundak)
    cube(bm, 0, 0, 2.0, 110.0, 110.0, 4.0, 0)
    for i in range(5):
        s = 80.0 - i * 4.0
        cube(bm, 0, 0, 4.0 + i * 4.2 + 2.0, s, s, 4.0, 1)
        cube(bm, 0, 0, 4.0 + i * 4.2 + 4.1, s + 1.2, s + 1.2, 0.5, 0)
    # sirip fasad vertikal pada sisi depan (tanpa tulisan)
    for i in range(-18, 19):
        cube(bm, i * 2.1, -40.6, 12.0, 0.5, 1.0, 22.0, 0)
    cube(bm, 0, -40.0, 12.0, 76.0, 0.2, 22.0, 3)
    # drum dan kubah besar
    top = 4.0 + 5 * 4.2 + 2.0
    cyl(bm, 0, 0, top + 4.0, 24.5, 8.0, 1, 40)
    cyl(bm, 0, 0, top + 8.3, 25.2, 0.7, 0, 40)
    dome(bm, 0, 0, top + 8.6, 24.0, 2, 0.95, 56, 18)
    cyl(bm, 0, 0, top + 8.6 + 24.0 * 0.95 + 2.0, 0.4, 5.0, 7, 8, 0.12)
    # menara tegak (tinggi sekitar 90 m, penampang segi delapan menyempit) di pojok depan
    cyl(bm, 62.0, -48.0, 40.0, 5.0, 80.0, 1, 8, 3.6)
    cyl(bm, 62.0, -48.0, 80.5, 6.4, 1.2, 0, 8)
    cyl(bm, 62.0, -48.0, 88.0, 3.0, 14.0, 1, 8, 1.6)
    cyl(bm, 62.0, -48.0, 96.5, 0.3, 6.0, 7, 6, 0.1)
    return finish(bm, "National", ms, export_path)
