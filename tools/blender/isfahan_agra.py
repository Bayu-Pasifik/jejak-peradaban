"""Dunia 8 (Isfahan dan Agra), T13.2/T13.3, rekonstruksi INTERPRETATIF yang disederhanakan: Masjid Imam di Naqsh-e Jahan dan Taj Mahal.

Isi: (1) Masjid Imam (Isfahan, 1611-1629): portal iwan besar di ujung selatan lapangan, dua menara, kubah biru berdrum yang diputar menghadap kiblat
di belakang portal, dan arkade dua lantai di sisi lapangan; (2) Taj Mahal (Agra, sekitar 1632-1653): lantai dasar marmer, mausoleum berpojok miring dengan
iwan di tiap sisi, kubah bawang berdrum, empat chhatri, empat menara di sudut alas, kolam memanjang taman charbagh, serta dua bangunan batu pasir merah di sisi.
Ukuran ILUSTRATIF; ubin haft-rangi, pietra dura, dan kaligrafi TIDAK dimodelkan (tanpa tulisan). Tanpa manusia dan hewan. 1 unit = 1 m, z naik.
Dijalankan: exec(open(path).read(), ns); ns["build_imam"](); ns["build_taj"]().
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

def dome(bm, cx, cy, z, r, mi, sz=1.0, seg=32, rings=12, onion=0.0):
    """Setengah bola; onion > 0 menggembungkan bagian bawah lalu meruncing ke puncak (kubah bawang)."""
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, z)) @ Matrix.Diagonal((r, r, r * sz, 1.0)))
    low = [v for v in res["verts"] if v.co.z < z - 1e-4]
    bmesh.ops.delete(bm, geom=low, context="VERTS")
    if onion:
        for v in bm.verts:
            if not v.is_valid:
                continue
            u = (v.co.z - z) / (r * sz)
            if u > 0:
                k = 1.0 + onion * math.sin(min(1.0, u * 1.6) * math.pi) * (1.0 - u * 0.5) - 0.6 * u ** 3
                v.co.x = cx + (v.co.x - cx) * k
                v.co.y = cy + (v.co.y - cy) * k
    for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
        f.material_index = mi

def iwan(bm, cx, cy, z0, w, d, h, ang, mi, mi_dark, mi_tile):
    """Portal beriwan: dua pilar, ceruk gelap, pita ubin, menghadap arah ang."""
    ca, sa = math.cos(ang), math.sin(ang)
    def p(lx, ly):
        return cx + lx * ca - ly * sa, cy + lx * sa + ly * ca
    for sx in (-1, 1):
        x, y = p(sx * (w / 2 - w * 0.12), 0)
        cube(bm, x, y, z0 + h / 2, w * 0.24, d, h, mi, ang)
    x, y = p(0, -d * 0.2)
    cube(bm, x, y, z0 + h * 0.42, w * 0.52, d * 0.4, h * 0.84, mi_dark, ang)
    x, y = p(0, 0)
    cube(bm, x, y, z0 + h * 0.95, w, d, h * 0.1, mi, ang)
    cube(bm, x, y, z0 + h * 0.88, w + 0.1, d + 0.1, 0.9, mi_tile, ang)

def minaret(bm, cx, cy, z0, r, h, mi, mi_band, mi_cap, balconies=3):
    cyl(bm, cx, cy, z0 + h / 2, r, h, mi, 16, r * 0.85)
    for i in range(balconies):
        z = z0 + h * (0.45 + i * 0.25)
        cyl(bm, cx, cy, z, r * 1.6, 0.5, mi_band, 16)
    cyl(bm, cx, cy, z0 + h + 1.2, r * 1.2, 2.4, mi_band, 12)
    dome(bm, cx, cy, z0 + h + 2.4, r * 1.3, mi_cap, 1.2, 12, 6)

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
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
    return ob

def _clear(prefix):
    for o in list(bpy.data.objects):
        if o.name.startswith(prefix):
            bpy.data.objects.remove(o, do_unlink=True)

def _mats():
    return (mat("IsBata", (0.72, 0.52, 0.36), 0.9),        # 0
            mat("IsUbinBiru", (0.08, 0.3, 0.52), 0.35),    # 1
            mat("IsUbinTurkuaz", (0.12, 0.55, 0.6), 0.35), # 2
            mat("IsCeruk", (0.09, 0.08, 0.07), 0.8),       # 3
            mat("IsLantai", (0.74, 0.66, 0.5), 0.9),       # 4
            mat("IsMarmer", (0.92, 0.9, 0.84), 0.4),       # 5
            mat("IsBatuMerah", (0.62, 0.28, 0.2), 0.85),   # 6
            mat("IsKolam", (0.25, 0.45, 0.55), 0.15),      # 7
            mat("IsTaman", (0.25, 0.4, 0.2), 1.0),         # 8
            mat("IsEmas", (0.82, 0.62, 0.2), 0.3, 0.8))    # 9

def build_imam(export_path=None):
    """Lapangan 80 x 220 m (dipendekkan), portal Masjid Imam di ujung selatan, kubah berdrum diputar 45 derajat di belakangnya."""
    _clear("Imam")
    ms = _mats()
    bm = bmesh.new()
    cube(bm, 0, 60, -0.1, 150, 260, 0.2, 4)
    # arkade dua lantai di tiga sisi lapangan
    for sx in (-1, 1):
        cube(bm, sx * 38.0, 60, 4.0, 8.0, 200.0, 8.0, 0)
        cube(bm, sx * 38.0, 60, 8.2, 8.6, 200.0, 0.5, 1)
        for i in range(-12, 13):
            cube(bm, sx * 34.0, 60 + i * 8.0, 2.5, 0.4, 3.0, 5.0, 3)
    cube(bm, 0, 162, 4.0, 76.0, 8.0, 8.0, 0)
    for i in range(-8, 9):
        cube(bm, i * 4.4, 158.0, 2.5, 3.0, 0.4, 5.0, 3)
    # Masjid Imam: portal besar di ujung selatan (y = -40), dua menara, kubah berdrum diputar di belakang
    cube(bm, 0, -36, 11.0, 44.0, 6.0, 22.0, 0)
    iwan(bm, 0, -39, 0.0, 26.0, 4.0, 27.0, 0.0, 0, 3, 1)
    for sx in (-1, 1):
        minaret(bm, sx * 14.0, -38.0, 27.0, 2.0, 16.0, 0, 1, 2)
    rot = math.radians(45)
    cube(bm, 0, -62, 10.0, 34.0, 34.0, 20.0, 0, rot)
    cyl(bm, 0, -62, 20.0 + 5.0, 15.0, 10.0, 2, 24)
    cyl(bm, 0, -62, 20.0 + 10.4, 15.6, 0.8, 9, 24)
    dome(bm, 0, -62, 20.0 + 10.8, 15.0, 1, 1.35, 40, 14, onion=0.12)
    cyl(bm, 0, -62, 20.0 + 33.0, 0.3, 4.0, 9, 8, 0.1)
    # pintu kedua dan gerbang pasar di sisi utara lapangan
    iwan(bm, 0, 160, 0.0, 16.0, 4.0, 16.0, math.pi, 0, 3, 1)
    # kolam di tengah lapangan
    cube(bm, 0, 60, 0.15, 10.0, 70.0, 0.3, 7)
    return finish(bm, "Imam", ms, export_path)

def build_taj(export_path=None):
    """Alas marmer 96 m, mausoleum berpojok miring dengan iwan, kubah bawang, empat chhatri, empat menara, kolam charbagh, dan dua bangunan batu merah."""
    _clear("Taj")
    ms = _mats()
    bm = bmesh.new()
    cube(bm, 0, -40, -0.1, 260, 360, 0.2, 4)
    # taman charbagh: empat petak hijau, kolam memanjang di sumbu tengah
    for sx in (-1, 1):
        for sy in (0, 1):
            cube(bm, sx * 50.0, -60.0 - sy * 90.0, 0.1, 80.0, 80.0, 0.2, 8)
    cube(bm, 0, -105, 0.2, 6.0, 190.0, 0.4, 7)
    cube(bm, 0, -105, 0.15, 60.0, 6.0, 0.3, 7)
    cube(bm, 0, -22.0, 0.3, 24.0, 24.0, 0.6, 7)
    # alas marmer dan teras
    cube(bm, 0, 0, 3.5, 96.0, 96.0, 7.0, 5)
    cube(bm, 0, 0, 7.15, 58.0, 58.0, 0.3, 5)
    # mausoleum: blok persegi dengan pojok miring (blok kedua diputar 45 derajat)
    cube(bm, 0, 0, 7.3 + 12.0, 52.0, 52.0, 24.0, 5)
    cube(bm, 0, 0, 7.3 + 12.0, 52.0, 52.0, 24.0, 5, math.radians(45))
    for k in range(4):
        a = k * math.pi / 2
        iwan(bm, -26.0 * math.sin(a), -26.0 * math.cos(a), 7.3, 24.0, 4.0, 24.0, a, 5, 3, 7)
    # kubah bawang berdrum, empat chhatri di sudut atap
    cyl(bm, 0, 0, 7.3 + 24.0 + 5.0, 14.0, 10.0, 5, 32)
    cyl(bm, 0, 0, 7.3 + 24.0 + 10.3, 14.6, 0.6, 5, 32)
    dome(bm, 0, 0, 7.3 + 24.0 + 10.6, 14.5, 5, 1.25, 48, 16, onion=0.22)
    cyl(bm, 0, 0, 7.3 + 24.0 + 10.6 + 18.2, 0.25, 4.5, 9, 8, 0.08)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 17.0, sy * 17.0
            cyl(bm, x, y, 7.3 + 24.0 + 3.0, 2.0, 6.0, 5, 12)
            dome(bm, x, y, 7.3 + 24.0 + 6.0, 2.6, 5, 1.1, 14, 6)
    # empat menara di sudut alas (tinggi sekitar 40 m)
    for sx in (-1, 1):
        for sy in (-1, 1):
            minaret(bm, sx * 46.0, sy * 46.0, 7.0, 2.6, 36.0, 5, 5, 5)
    # dua bangunan batu pasir merah di kiri dan kanan dengan tiga kubah
    for sx in (-1, 1):
        cube(bm, sx * 84.0, 0, 6.0, 32.0, 90.0, 12.0, 6)
        for sy in (-1, 0, 1):
            dome(bm, sx * 84.0, sy * 28.0, 12.0, 7.0, 5, 1.0, 20, 8)
            cube(bm, sx * 84.0 - sx * 16.2, sy * 28.0, 5.0, 0.6, 12.0, 10.0, 3)
    return finish(bm, "Taj", ms, export_path)
