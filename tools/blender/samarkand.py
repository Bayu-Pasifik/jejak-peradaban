"""Dunia 5 (Samarkand), T7.3, rekonstruksi INTERPRETATIF: Registan, observatorium Ulugh Beg (sextant), dan Gur-e-Amir.

Isi: (1) Registan: lapangan dengan tiga madrasah mengelilingi (Ulugh Beg 1417–1420, Sher-Dor 1619–1636, Tilya-Kori 1646–1660), masing-masing
berfasad portal besar (pishtaq) berlengkung, halaman dalam beraskade, menara pendek di ujung fasad, dan kubah berusuk biru; (2) observatorium:
bangunan silinder tiga tingkat (ILUSTRATIF, bentuk asli tidak terawetkan) dan parit lengkung tempat sextant (Fakhri, jari-jari sekitar 40 m menurut satu
sumber informal) dengan dua rel marmer; (3) Gur-e-Amir: kubah berusuk turkuaz di atas drum tinggi, portal, halaman, empat menara sudut.
TANPA tulisan, kaligrafi, atau figur; TIDAK ada mosaik harimau pada Sher-Dor. Ukuran dan tahun ILUSTRATIF (V-77..V-79). Satuan: 1 unit = 1 m, z naik.
Dijalankan: exec(open(path).read(), ns); ns["build_registan"](p); ns["build_observatory"](p); ns["build_gur_emir"](p).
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

def ribbed_dome(bm, cx, cy, z, r, mi, mi_rib, ribs=24, sz=1.15, seg=48, rings=14, rib_h=0.25):
    """Kubah berusuk: kubah bulat dengan 'usuk' alur dengan membuat jari-jari ke tepi berselang tipis."""
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, z)) @ Matrix.Diagonal((r, r, r * sz, 1.0)))
    low = [v for v in res["verts"] if v.co.z < z - 1e-4]
    bmesh.ops.delete(bm, geom=low, context="VERTS")
    for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
        cen = f.calc_center_median()
        ang = math.atan2(cen.y - cy, cen.x - cx)
        f.material_index = mi_rib if int((ang + math.pi) / (2 * math.pi) * ribs) % 2 == 0 else mi
    # beri kedalaman pada usuk: dorong titik-titik pada tiap sudut usuk keluar sedikit
    for v in bm.verts:
        if not v.is_valid:
            continue
        d = v.co - Vector((cx, cy, z))
        if d.z > 0.05 and abs(d.length - r) < r * 0.3:
            ang = math.atan2(d.y, d.x)
            k = int((ang + math.pi) / (2 * math.pi) * seg)
            if k % (seg // ribs) == 0:
                v.co += d.normalized() * rib_h

def pishtaq(bm, cx, cy, z0, w, d, h, ang, mi, mi_dark, mi_tile):
    """Portal besar: dua pilar dengan lengkung ceruk gelap di tengah dan pita ubin di atas, menghadap arah ang (radian dari +x)."""
    ca, sa = math.cos(ang), math.sin(ang)
    def p(lx, ly):
        return cx + lx * ca - ly * sa, cy + lx * sa + ly * ca
    for sx in (-1, 1):
        x, y = p(sx * (w / 2 - 1.3), 0)
        cube(bm, x, y, z0 + h / 2, 2.6, d, h, mi, ang)
    x, y = p(0, -d * 0.2)
    cube(bm, x, y, z0 + h * 0.4, w - 5.0, d * 0.4, h * 0.8, mi_dark, ang)
    x, y = p(0, 0)
    cube(bm, x, y, z0 + h * 0.95, w, d, h * 0.2, mi, ang)
    cube(bm, x, y, z0 + h * 0.85, w + 0.2, d + 0.2, 1.0, mi_tile, ang)

def tower(bm, cx, cy, z0, r, h, mi, mi_tile, mi_cap):
    cyl(bm, cx, cy, z0 + h / 2, r, h, mi, 16)
    cyl(bm, cx, cy, z0 + h * 0.8, r + 0.15, 1.0, mi_tile, 16)
    cyl(bm, cx, cy, z0 + h + 0.5, r * 1.2, 1.0, mi_cap, 16)
    cyl(bm, cx, cy, z0 + h + 1.9, r * 0.7, 1.8, mi, 12, r * 0.4)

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

def _mats():
    return (mat("SamBata", (0.78, 0.62, 0.42), 0.85),        # 0
            mat("SamUbinBiru", (0.08, 0.34, 0.5), 0.35),     # 1
            mat("SamTurkuaz", (0.1, 0.55, 0.58), 0.35),      # 2
            mat("SamCelah", (0.1, 0.09, 0.08), 0.8),         # 3
            mat("SamLantai", (0.72, 0.65, 0.5), 0.85),       # 4
            mat("SamEmas", (0.82, 0.62, 0.2), 0.3, 0.8),     # 5
            mat("SamMarmer", (0.88, 0.86, 0.8), 0.45))       # 6

def madrasa(bm, cx, cy, ang, W, D, H, towers, dome_mi):
    """Madrasah: massa persegi panjang dengan halaman, fasad menghadap lapangan ke arah ang; menara di dua sudut depan; kubah di belakang."""
    ca, sa = math.cos(ang), math.sin(ang)
    def p(lx, ly):
        return cx + lx * ca - ly * sa, cy + lx * sa + ly * ca
    # massa: depan di lx = +D/2 (menghadap lapangan arah +x lokal)
    x, y = p(0, 0)
    cube(bm, x, y, H / 2, D, W, H, 0, ang)
    # halaman dalam (kolam rata gelap sedikit turun)
    x, y = p(-D * 0.05, 0)
    cube(bm, x, y, H + 0.02, D * 0.5, W * 0.55, 0.06, 4, ang)
    # fasad: portal besar di tengah depan
    x, y = p(D / 2 + 0.1, 0)
    pishtaq(bm, x, y, 0.0, W * 0.34, 2.0, H * 1.35, ang + math.pi / 2, 0, 3, 1)
    # sayap fasad dengan dua tingkat ceruk gelap
    for sy in (-1, 1):
        for j in range(3):
            for r in range(2):
                x, y = p(D / 2 + 0.05, sy * (W * 0.26 + j * W * 0.07))
                cube(bm, x, y, H * 0.28 + r * H * 0.36, 0.2, W * 0.04, H * 0.25, 3, ang)
    if towers:
        for sy in (-1, 1):
            x, y = p(D / 2 - 2.0, sy * (W / 2 + 1.0))
            tower(bm, x, y, 0.0, 2.4, H * 1.5, 0, 1, 2)
    # kubah berusuk di belakang massa
    x, y = p(-D * 0.28, 0)
    cyl(bm, x, y, H + 3.0, 5.0, 6.0, 0, 16)
    ribbed_dome(bm, x, y, H + 6.0, 5.4, dome_mi, 1, 16, 1.2, 32, 10)

def build_registan(export_path=None):
    _clear("Registan")
    ms = _mats()
    bm = bmesh.new()
    cube(bm, 0, 0, -0.1, 150, 140, 0.2, 4)
    # tiga madrasah: Ulugh Beg (barat, menghadap timur), Sher-Dor (timur, menghadap barat), Tilya-Kori (utara, menghadap selatan)
    madrasa(bm, -46.0, 0.0, 0.0, 56.0, 32.0, 17.0, True, 2)
    madrasa(bm, 46.0, 0.0, math.pi, 56.0, 32.0, 17.0, True, 2)
    madrasa(bm, 0.0, 55.0, -math.pi / 2, 70.0, 28.0, 14.0, False, 5)
    return finish(bm, "Registan", ms, export_path)

def build_observatory(export_path=None):
    _clear("Observatory")
    ms = _mats()
    bm = bmesh.new()
    cube(bm, 0, 0, -0.1, 160, 140, 0.2, 4)
    # bangunan silinder tiga tingkat (ilustratif): diameter 46 m, tinggi 30 m, dengan cincin balkon dan atap datar
    for k in range(3):
        cyl(bm, 0, 0, 5.0 + k * 10.0, 23.0 - k * 1.2, 10.0, 0, 48)
        cyl(bm, 0, 0, 10.0 + k * 10.0, 23.5 - k * 1.2, 0.6, 6, 48)
    for k in range(16):
        a = 2 * math.pi * k / 16
        cube(bm, 22.8 * math.cos(a), 22.8 * math.sin(a), 15.0, 0.2, 2.0, 4.0, 3, a)
    # parit sextant: busur 70 derajat sejajar meridian, jari-jari 40 m (ILUSTRATIF), dua rel marmer di dasar parit
    R = 40.0
    n = 28
    for k in range(n):
        a0 = math.radians(-35 + 70 * k / n) + math.pi / 2
        a1 = math.radians(-35 + 70 * (k + 1) / n) + math.pi / 2
        for rr, w in ((R, 0.8), (R - 1.6, 0.8)):
            p0 = (rr * math.cos(a0), rr * math.sin(a0) - 30.0)
            p1 = (rr * math.cos(a1), rr * math.sin(a1) - 30.0)
            cube(bm, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0.05, math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 1.02, w, 0.2, 6, math.atan2(p1[1] - p0[1], p1[0] - p0[0]))
        # dinding pagar parit
        mid = (a0 + a1) / 2
        for rr in (R + 1.2, R - 2.8):
            cube(bm, rr * math.cos(mid), rr * math.sin(mid) - 30.0, 0.6, 3.8 * 0.9, 0.5, 1.4, 0, mid + math.pi / 2)
    return finish(bm, "Observatory", ms, export_path)

def build_gur_emir(export_path=None):
    _clear("GurEmir")
    ms = _mats()
    bm = bmesh.new()
    cube(bm, 0, 0, -0.1, 90, 90, 0.2, 4)
    # halaman dan pagar rendah
    cube(bm, 0, -24.0, 1.0, 40.0, 24.0, 2.0, 0)
    # mausoleum: blok persegi 20 m, drum 16 sisi, kubah berusuk turkuaz, portal di selatan
    cube(bm, 0, 0, 6.0, 20.0, 20.0, 12.0, 0)
    pishtaq(bm, 0, -10.3, 0.0, 12.0, 2.0, 11.0, 0.0, 0, 3, 1)
    cyl(bm, 0, 0, 12.0 + 4.5, 7.8, 9.0, 1, 16)
    cyl(bm, 0, 0, 12.0 + 9.2, 8.2, 0.8, 5, 16)
    ribbed_dome(bm, 0, 0, 12.0 + 9.6, 8.6, 2, 1, 32, 1.3, 64, 16, 0.3)
    cyl(bm, 0, 0, 12.0 + 22.0, 0.25, 4.5, 5, 8, 0.08)
    # empat menara sudut berukuran sedang
    for sx in (-1, 1):
        for sy in (-1, 1):
            tower(bm, sx * 11.5, sy * 11.5, 0.0, 1.8, 15.0, 0, 1, 2)
    # dinding pagar halaman dengan portal kecil
    for sx in (-1, 1):
        cube(bm, sx * 20.0, -24.0, 2.8, 0.8, 24.0, 1.6, 0)
    cube(bm, 0, -36.0, 2.8, 40.0, 0.8, 1.6, 0)
    return finish(bm, "GurEmir", ms, export_path)
