"""Astrolab planisferis (T3.9), model kerja interpretatif. Tanpa tulisan apa pun (aturan adab: tidak ada kaligrafi buatan AI).

Geometri berdasar proyeksi stereografis dari kutub langit selatan ke bidang ekuator (cara astrolab planisferis):
  rho(dec) = R * tan(45 deg - dec/2); bola langit -> pelat. R_EQ = jari-jari lingkaran ekuator pada pelat.
- Pelat (tympan): lingkaran horizon, almukantar tiap 10 derajat, azimut tiap 30 derajat, ekuator dan dua titik balik, garis meridian
  dan timur-barat, untuk lintang LAT = 33,3 derajat LU (perkiraan Baghdad; belum diverifikasi ke sumber).
- Rete: cincin ekliptika (miring 23,5 derajat) dan 12 penunjuk bintang terang. Posisi bintang dari katalog Hipparcos yang sudah
  diberi presesi ke epos 1000 M (tools/stars/astrolabe-stars.mjs), disimpan di tools/blender/data/astrolabe-stars.json.
- Bagian bergerak dipisah menjadi simpul bernama: Mater, Tympan, Rete (berputar mengelilingi sumbu Z), Rule (berputar), Pin, Throne.
Satuan model: jari-jari mater 1,0 (skala bebas; astrolab nyata sekitar 10 sampai 20 cm). Sumbu Z Blender = sumbu putar, depan menghadap +Z.
Orientasi pelat: zenit di atas (sumbu +Y), timur di kiri (sumbu -X), sama dengan tampilan astrolab biasa.
Dijalankan di Blender: exec(open(path).read()); build_astrolabe(stars_json, export_path).
"""
import json
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

LAT = 33.3  # derajat LU
EPS = 23.5  # kemiringan ekliptika (derajat)
R_EQ = 0.54
PLATE_R = 0.865
LIMB_IN = 0.90
LIMB_OUT = 1.0

def rho(dec_deg):
    return R_EQ * math.tan(math.radians(45.0 - dec_deg / 2.0))

def get_mat(name, rgb, rough=0.35, metal=1.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def horizon_to_plate(az_deg, alt_deg):
    """Azimut (dari utara ke timur) dan tinggi -> koordinat pelat (x, y)."""
    a, h, ph = math.radians(az_deg), math.radians(alt_deg), math.radians(LAT)
    e = math.sin(a) * math.cos(h)
    n = math.cos(a) * math.cos(h)
    u = math.sin(h)
    x_eq = -n * math.sin(ph) + u * math.cos(ph)  # ke titik ekuator di meridian (selatan)
    z_eq = n * math.cos(ph) + u * math.sin(ph)  # ke kutub utara langit
    y_west = -e
    s = R_EQ / (1.0 + z_eq)
    return (y_west * s, x_eq * s)

def sky_to_plate(ra_deg, dec_deg):
    """Posisi bintang pada rete saat sudut sidereal 0: (-rho sin a, rho cos a)."""
    r = rho(dec_deg)
    a = math.radians(ra_deg)
    return (-r * math.sin(a), r * math.cos(a))

def ribbon_bm(bm, pts, width, z, h=0.004, closed=False):
    """Pita tipis (kotak memanjang) mengikuti polyline di bidang z, tinggi h."""
    n = len(pts)
    segs = n if closed else n - 1
    for i in range(segs):
        p0 = Vector((*pts[i], 0))
        p1 = Vector((*pts[(i + 1) % n], 0))
        d = p1 - p0
        L = d.length
        if L < 1e-6:
            continue
        mid = (p0 + p1) / 2
        ang = math.atan2(d.y, d.x)
        m = Matrix.Translation((mid.x, mid.y, z + h / 2)) @ Matrix.Rotation(ang, 4, "Z") @ Matrix.Diagonal((L + width * 0.6, width, h, 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)

def circle_pts(cx, cy, r, n=96):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]

def make_obj(name, bm, mat, coll, loc=(0, 0, 0)):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    coll.objects.link(ob)
    return ob

def disc(bm, r, z0, z1, seg=128, hole=0.0):
    """Cakram (atau cincin bila hole > 0) dengan tebal z0..z1."""
    outer0, outer1, inner0, inner1 = [], [], [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        c, s = math.cos(a), math.sin(a)
        outer0.append(bm.verts.new((r * c, r * s, z0)))
        outer1.append(bm.verts.new((r * c, r * s, z1)))
        if hole:
            inner0.append(bm.verts.new((hole * c, hole * s, z0)))
            inner1.append(bm.verts.new((hole * c, hole * s, z1)))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((outer0[i], outer0[j], outer1[j], outer1[i]))
        if hole:
            bm.faces.new((inner1[i], inner1[j], inner0[j], inner0[i]))
            bm.faces.new((outer1[i], outer1[j], inner1[j], inner1[i]))
            bm.faces.new((inner0[i], inner0[j], outer0[j], outer0[i]))
    if not hole:
        bm.faces.new(list(reversed(outer0)))
        bm.faces.new(outer1)

def build_astrolabe(stars_json, export_path=None):
    scene = bpy.context.scene
    parts = ("Mater", "Tympan", "Rete", "Rule", "Pin", "Throne")
    for o in list(bpy.data.objects):
        if o.name.split(".")[0] in parts:
            bpy.data.objects.remove(o, do_unlink=True)
    for c in list(bpy.data.collections):
        if c.name == "ASTROLAB":
            bpy.data.collections.remove(c)
    for m in list(bpy.data.meshes):
        if m.users == 0:
            bpy.data.meshes.remove(m)
    coll = bpy.data.collections.new("ASTROLAB")
    scene.collection.children.link(coll)
    brass = get_mat("AstrolabKuningan", (0.78, 0.58, 0.24), 0.32)
    dark = get_mat("AstrolabKuninganGelap", (0.55, 0.38, 0.14), 0.45)

    # --- Mater: cakram dasar dengan tepi (limb) berskala derajat ---
    bm = bmesh.new()
    disc(bm, LIMB_OUT, 0.0, 0.07, seg=192)            # dasar
    # cekungan: cincin tepi tinggi, bagian tengah lebih rendah lewat cakram lebih kecil di atas
    disc(bm, LIMB_OUT, 0.07, 0.12, seg=192, hole=LIMB_IN)  # tepi
    for deg in range(360):
        a = math.radians(deg)
        long_tick = deg % 10 == 0
        mid_tick = deg % 5 == 0
        r0 = LIMB_IN + 0.012
        r1 = LIMB_IN + (0.06 if long_tick else 0.045 if mid_tick else 0.03)
        w = 0.004 if long_tick else 0.0028
        m = Matrix.Rotation(a, 4, "Z") @ Matrix.Translation(((r0 + r1) / 2, 0, 0.12 + 0.0015)) @ Matrix.Diagonal((r1 - r0, w, 0.003, 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    mater = make_obj("Mater", bm, brass, coll)

    # --- Throne (kursi) dan cincin gantung di atas ---
    bm = bmesh.new()
    pts = [(-0.22, 0.93), (0.22, 0.93), (0.15, 1.22), (-0.15, 1.22)]
    top = [bm.verts.new((x, y, 0.12)) for x, y in pts]
    bot = [bm.verts.new((x, y, 0.0)) for x, y in pts]
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bm.faces.new(top)
    bm.faces.new(list(reversed(bot)))
    throne = make_obj("Throne", bm, dark, coll)
    bm = bmesh.new()
    seg_major, seg_minor = 48, 12
    Rm, rm = 0.1, 0.022
    verts = []
    for i in range(seg_major):
        a = 2 * math.pi * i / seg_major
        row = []
        for k in range(seg_minor):
            b = 2 * math.pi * k / seg_minor
            row.append(bm.verts.new(((Rm + rm * math.cos(b)) * math.cos(a), 1.22 + 0.12 + (Rm + rm * math.cos(b)) * math.sin(a), rm * math.sin(b) + 0.06)))
        verts.append(row)
    for i in range(seg_major):
        for k in range(seg_minor):
            bm.faces.new((verts[i][k], verts[(i + 1) % seg_major][k], verts[(i + 1) % seg_major][(k + 1) % seg_minor], verts[i][(k + 1) % seg_minor]))
    # cincin digabung ke Throne agar satu simpul
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    tmp = bpy.data.meshes.new("cincin")
    bm.to_mesh(tmp)
    bm.free()
    bt = bmesh.new()
    bt.from_mesh(throne.data)
    bt.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)
    bt.to_mesh(throne.data)
    bt.free()

    # --- Tympan: pelat bergaris untuk lintang LAT ---
    bm = bmesh.new()
    disc(bm, PLATE_R, 0.075, 0.095, seg=160)
    zt = 0.095
    wl = 0.005
    # ekuator dan dua titik balik (lingkaran konsentris)
    for dec in (0.0, EPS, -EPS):
        ribbon_bm(bm, circle_pts(0, 0, rho(dec), 160), wl * (1.3 if dec == 0 else 1.0), zt, closed=True)
    # meridian dan timur-barat
    ribbon_bm(bm, [(0, -PLATE_R * 0.97), (0, PLATE_R * 0.97)], wl, zt)
    ribbon_bm(bm, [(-PLATE_R * 0.97, 0), (PLATE_R * 0.97, 0)], wl, zt)
    # horizon dan almukantar
    for alt in [0, 10, 20, 30, 40, 50, 60, 70, 80]:
        line = [horizon_to_plate(a, alt) for a in range(0, 361, 3)]
        line = [p for p in line if math.hypot(*p) < PLATE_R * 0.99]
        # potong bagian di luar pelat (garis horizon dapat keluar dari Capricorn)
        ribbon_bm(bm, line, wl * (1.5 if alt == 0 else 1.0), zt, closed=False)
    # azimut tiap 30 derajat dari horizon sampai zenit
    for az in range(0, 360, 30):
        line = [horizon_to_plate(az, h) for h in range(0, 91, 3)]
        line = [p for p in line if math.hypot(*p) < PLATE_R * 0.99]
        ribbon_bm(bm, line, wl * 0.8, zt)
    tympan = make_obj("Tympan", bm, dark, coll)

    # --- Rete: cincin ekliptika, cincin luar, palang, dan penunjuk bintang ---
    data = json.load(open(stars_json, encoding="utf-8"))
    bm = bmesh.new()
    zr = 0.115
    wr = 0.014
    h = 0.012
    outer_r = rho(-EPS) * 0.99
    ribbon_bm(bm, circle_pts(0, 0, outer_r, 160), wr * 1.2, zr, h, closed=True)
    ecl = []
    for lam in range(0, 360, 2):
        l = math.radians(lam)
        dec = math.degrees(math.asin(math.sin(math.radians(EPS)) * math.sin(l)))
        ra = math.degrees(math.atan2(math.cos(math.radians(EPS)) * math.sin(l), math.cos(l)))
        ecl.append(sky_to_plate(ra % 360, dec))
    ribbon_bm(bm, ecl, wr * 1.2, zr, h, closed=True)
    # tanda 12 bagian pada ekliptika (tanpa nama)
    for k in range(12):
        l = math.radians(k * 30)
        dec = math.degrees(math.asin(math.sin(math.radians(EPS)) * math.sin(l)))
        ra = math.degrees(math.atan2(math.cos(math.radians(EPS)) * math.sin(l), math.cos(l)))
        px, py = sky_to_plate(ra % 360, dec)
        r = math.hypot(px, py)
        ux, uy = px / r, py / r
        ribbon_bm(bm, [(px - ux * 0.035, py - uy * 0.035), (px + ux * 0.035, py + uy * 0.035)], wr * 0.7, zr, h)
    # palang tengah: dari titik ekliptika 0 deg lewat pusat ke 180 deg
    a0 = sky_to_plate(0.0, 0.0)
    a1 = sky_to_plate(180.0, 0.0)
    ribbon_bm(bm, [a0, (0, 0), a1], wr, zr, h)
    ribbon_bm(bm, [sky_to_plate(90.0, 0.0), (0, 0), sky_to_plate(270.0, 0.0)], wr, zr, h)
    # penunjuk bintang: batang dari titik ekliptika terdekat ke bintang, ujung runcing
    ecl_pts = [Vector((*p, 0)) for p in ecl]
    for s in data["stars"]:
        p = Vector((*sky_to_plate(s["ra"], s["dec"]), 0))
        if p.length > outer_r:
            continue
        near = min(ecl_pts, key=lambda q: (q - p).length)
        ribbon_bm(bm, [(near.x, near.y), (p.x, p.y)], wr * 0.6, zr, h)
        d = (p - near)
        d = d.normalized() if d.length > 1e-6 else Vector((0, 1, 0))
        base = Vector((p.x, p.y, zr))
        side = Vector((-d.y, d.x, 0)) * 0.018
        tip = base + d * 0.05
        # ujung runcing berupa prisma tipis: segitiga atas dan bawah (simpul terpisah) lalu sisinya
        up = [bm.verts.new((q.x, q.y, zr + h)) for q in (base - side, base + side, tip)]
        dn = [bm.verts.new((q.x, q.y, zr)) for q in (base - side, base + side, tip)]
        bm.faces.new(up)
        bm.faces.new(list(reversed(dn)))
        for i in range(3):
            j = (i + 1) % 3
            bm.faces.new((dn[i], dn[j], up[j], up[i]))
    rete = make_obj("Rete", bm, brass, coll)

    # --- Rule (penggaris) di atas rete ---
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0, 0.5 * (LIMB_OUT - 0.02), 0.135)) @ Matrix.Diagonal((0.03, LIMB_OUT - 0.02, 0.012, 1.0)))
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0, -0.5 * (LIMB_OUT - 0.02), 0.135)) @ Matrix.Diagonal((0.03, LIMB_OUT - 0.02, 0.012, 1.0)))
    rule = make_obj("Rule", bm, dark, coll)

    # --- Pin dan kuda (wedge) di tengah ---
    bm = bmesh.new()
    disc(bm, 0.034, 0.0, 0.17, seg=24)
    disc(bm, 0.05, 0.17, 0.185, seg=24)
    pin = make_obj("Pin", bm, brass, coll)

    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in coll.objects)
    print("objek:", [o.name for o in coll.objects], "segitiga:", tris)
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        for o in coll.objects:
            o.select_set(True)
        bpy.context.view_layer.objects.active = coll.objects[0]
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=False, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return coll
