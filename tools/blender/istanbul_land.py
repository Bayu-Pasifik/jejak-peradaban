"""Lanskap Tanduk Emas dan Bosphorus, rumah kayu, dan kapal (T5.4), rekonstruksi interpretatif.

Isi: medan bukit berbentuk semenanjung, selat Bosphorus (alur berkelok ke arah sumbu y) dan Tanduk Emas (teluk sempit ke arah barat),
bidang air, 260 rumah kayu (dua lantai, lantai atas menjorok, atap pelana berbahan sirap) di lereng dekat pantai menghadap air,
dan kapal: perahu kecil (kayik) di alur dan kapal layar lateen lebih besar, galai berdayung.
NILAI ILUSTRATIF (bukan data sumber): bentuk garis pantai, lebar selat dan teluk, tinggi bukit, letak dan jumlah rumah dan kapal, bentuk
lambung dan layar. Bentuk garis pantai disederhanakan dan bukan peta Istanbul sungguhan. Tanpa tulisan.
Satuan: 1 unit = 1 m, z naik. Muka air di z = 0. Dijalankan di Blender: exec(open(path).read()); build_land(export_path).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

X0, X1, Y0, Y1 = -700.0, 1000.0, -600.0, 900.0
NX, NY = 170, 150
LAND, SAND, WATER, WOOD, ROOF, HULL, SAIL, SEABED = range(8)

def mat(name, rgb, rough=0.85, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def strait_cx(y):
    return 650.0 + 90.0 * math.sin(y / 320.0) + 30.0 * math.sin(y / 110.0 + 1.0)

def horn_cy(x):
    return 560.0 + 55.0 * math.sin(x / 210.0) + 15.0 * math.sin(x / 70.0)

def horn_half(x):
    return 22.0 + 60.0 * max(0.0, min(1.0, (x + 700.0) / 1000.0))

STRAIT_HALF = 260.0

def d_water(x, y):
    """Jarak bertanda ke air: negatif di dalam air. Selat sepanjang y, Tanduk Emas ke arah barat dari selat sampai x = -650."""
    ds = abs(x - strait_cx(y)) - STRAIT_HALF
    dh = abs(y - horn_cy(x)) - horn_half(x) if x < strait_cx(horn_cy(x)) else 9e9
    if x < -650:
        dh = max(dh, (-650 - x))
    return min(ds, dh)

def hill(x, y):
    return 26.0 * (0.55 + 0.22 * math.sin(x / 190.0 + 0.6) + 0.18 * math.sin(y / 140.0 + 1.3) + 0.12 * math.sin((x + y) / 95.0))

# landasan rata untuk Hagia Sophia dan Sulaymaniyah: (pusat x, pusat y, setengah x, setengah y). Tinggi landasan = tinggi bukit di pusat.
PLATFORMS = {"hagia": (-150.0, 100.0, 60.0, 52.0), "sulay": (-380.0, -60.0, 122.0, 98.0)}

def base_height(x, y):
    d = d_water(x, y)
    if d < 0:
        return -6.0 + 5.0 * max(0.0, 1 + d / 40.0)
    t = min(1.0, d / 70.0)
    t = t * t * (3 - 2 * t)
    return 0.35 + t * hill(x, y)

def platform_z(name):
    cx, cy, hx, hy = PLATFORMS[name]
    return round(base_height(cx, cy) + 0.6, 2)

def height(x, y):
    h = base_height(x, y)
    for name, (cx, cy, hx, hy) in PLATFORMS.items():
        d = max(abs(x - cx) - hx, abs(y - cy) - hy, 0.0)
        w = 1.0 - min(1.0, d / 45.0)
        w = w * w * (3 - 2 * w)
        h = h * (1 - w) + platform_z(name) * w
    return h

def tri_hull(bm, length, beam, depth, mi, bow_up=1.4, stations=14, rings=5):
    """Lambung dari penampang: x sepanjang, y lebar, z naik; dasar lunas runcing, haluan dan buritan naik."""
    grid = []
    for i in range(stations + 1):
        s = i / stations
        x = (s - 0.5) * length
        w = beam / 2 * (math.sin(math.pi * (0.08 + 0.84 * s)) ** 0.7)
        top = depth * (1.0 + bow_up * max(0.0, (s - 0.8) / 0.2) ** 2 + 0.5 * max(0.0, (0.2 - s) / 0.2) ** 2)
        row = []
        for j in range(rings + 1):
            u = -1.0 + 2.0 * j / rings
            z = top - (depth * 0.9) * (1 - u * u) ** 0.5 * 1.0 if False else top - depth * (1 - abs(u) ** 1.6) * 0.9
            row.append(bm.verts.new((x, u * w, z)))
        grid.append(row)
    for i in range(stations):
        for j in range(rings):
            f = bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
            f.material_index = mi
    # geladak
    for i in range(stations):
        a, b = grid[i], grid[i + 1]
        f = bm.faces.new((a[0], a[-1], b[-1], b[0]))
        f.material_index = WOOD
    # penutup haluan dan buritan sempit
    return grid

def cyl(bm, p0, p1, r, mi, seg=8):
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length, matrix=Matrix.Translation((p0 + p1) / 2) @ rot)
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = WOOD

def lateen_sail(bm, base, x_len, height):
    """Layar lateen: segitiga lengkung di bidang xz, sedikit melengkung ke y."""
    bx, by, bz = base
    rows, cols = 6, 8
    grid = []
    for i in range(rows + 1):
        v = i / rows
        row = []
        for j in range(cols + 1):
            u = j / cols
            x = bx - x_len * 0.45 + x_len * u * (1 - 0.1 * v)
            z = bz + height * v * (1 - 0.65 * u)
            y = by + 0.9 * math.sin(math.pi * u) * math.sin(math.pi * v * 0.9 + 0.1)
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for i in range(rows):
        for j in range(cols):
            bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j])).material_index = SAIL

def ship(bm, x, y, rot, size, kind, rnd):
    tmp = bmesh.new()
    L = size
    if kind == "kayik":
        tri_hull(tmp, L, L * 0.17, L * 0.07, HULL, bow_up=2.2, stations=10, rings=4)
        cyl(tmp, (-L * 0.15, 0, L * 0.05), (-L * 0.15, 0, L * 0.05), 0.01, WOOD)
    elif kind == "galai":
        tri_hull(tmp, L, L * 0.12, L * 0.06, HULL, bow_up=1.5, stations=16, rings=4)
        for k in range(12):  # dayung
            px = -L * 0.3 + k * L * 0.05
            for sy in (-1, 1):
                cyl(tmp, (px, sy * L * 0.06, L * 0.06), (px + L * 0.02, sy * L * 0.2, -L * 0.02), 0.07, WOOD, 6)
        cyl(tmp, (0, 0, L * 0.05), (0, 0, L * 0.38), 0.18, WOOD)
        lateen_sail(tmp, (0, 0, L * 0.3), L * 0.5, L * 0.28)
    else:  # kapal layar
        tri_hull(tmp, L, L * 0.26, L * 0.11, HULL, bow_up=1.2, stations=14, rings=5)
        for mx, mh in ((-L * 0.18, L * 0.6), (L * 0.15, L * 0.52)):
            cyl(tmp, (mx, 0, L * 0.08), (mx, 0, mh), 0.28, WOOD)
            lateen_sail(tmp, (mx, 0, mh * 0.35), L * 0.55, mh * 0.62)
    m = Matrix.Translation((x, y, 0.1)) @ Matrix.Rotation(rot, 4, "Z")
    bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
    me = bpy.data.meshes.new("t")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)

def timber_house(bm, x, y, z, rot, w, d, rnd):
    """Rumah kayu dua lantai, lantai atas menjorok, atap pelana. Pusat (x,y), tinggi dasar z."""
    h1, h2 = 3.0, 2.8
    ov = 0.8
    tmp = bmesh.new()
    def cube(cx, cy, cz, sx, sy, sz, mi):
        r = bmesh.ops.create_cube(tmp, size=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0)))
        for f in {f for v in r["verts"] for f in v.link_faces}:
            f.material_index = mi
    cube(0, 0, h1 / 2, w, d, h1, WOOD)
    cube(0, ov / 2, h1 + h2 / 2, w + 0.4, d + ov, h2, WOOD)
    # atap pelana
    top = h1 + h2
    rw, rd = w + 0.8, d + ov + 0.6
    v = [tmp.verts.new(p) for p in ((-rw / 2, -rd / 2 + ov / 2, top), (rw / 2, -rd / 2 + ov / 2, top), (rw / 2, rd / 2 + ov / 2, top), (-rw / 2, rd / 2 + ov / 2, top),
                                    (-rw / 2, ov / 2, top + 1.6), (rw / 2, ov / 2, top + 1.6))]
    for fi in ((0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)):
        tmp.faces.new([v[i] for i in fi]).material_index = ROOF
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, "Z")
    bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
    me = bpy.data.meshes.new("t")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)

def build_land(export_path=None, seed=21):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Istanbul"):
            bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(seed)
    mats = [mat("IstTanah", (0.46, 0.4, 0.26), 0.95), mat("IstPasir", (0.7, 0.62, 0.45), 0.95), mat("IstAir", (0.16, 0.36, 0.45), 0.08),
            mat("IstKayu", (0.55, 0.38, 0.25), 0.85), mat("IstAtap", (0.5, 0.2, 0.15), 0.8), mat("IstLambung", (0.35, 0.22, 0.14), 0.8),
            mat("IstLayar", (0.92, 0.88, 0.78), 0.9), mat("IstDasar", (0.2, 0.25, 0.22), 0.95)]
    bm = bmesh.new()
    # medan
    verts = []
    hts = {}
    for j in range(NY + 1):
        row = []
        for i in range(NX + 1):
            x = X0 + (X1 - X0) * i / NX
            y = Y0 + (Y1 - Y0) * j / NY
            h = height(x, y)
            hts[(i, j)] = h
            row.append(bm.verts.new((x, y, h)))
        verts.append(row)
    for j in range(NY):
        for i in range(NX):
            q = (verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i])
            zavg = sum(v.co.z for v in q) / 4
            f = bm.faces.new(q)
            f.material_index = SEABED if zavg < -0.5 else (SAND if zavg < 1.6 else LAND)
    # air: bidang lebar di z=0 (hanya tampak di mana tanah di bawahnya)
    wv = [bm.verts.new(p) for p in ((X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0))]
    bm.faces.new(wv).material_index = WATER
    # rumah kayu: lereng dekat pantai (jarak 30..260 dari air), menghadap air
    placed = 0
    tries = 0
    while placed < 260 and tries < 20000:
        tries += 1
        x = rnd.uniform(X0 + 40, X1 - 40)
        y = rnd.uniform(Y0 + 40, Y1 - 40)
        d = d_water(x, y)
        if not (35 < d < 260):
            continue
        if any(abs(x - c[0]) < c[2] + 30 and abs(y - c[1]) < c[3] + 30 for c in PLATFORMS.values()):
            continue
        # arah ke air: gradien d
        e = 4.0
        gx = d_water(x + e, y) - d_water(x - e, y)
        gy = d_water(x, y + e) - d_water(x, y - e)
        rot = math.atan2(-gy, -gx) - math.pi / 2  # +y lokal (jorokan) menghadap air
        timber_house(bm, x, y, height(x, y) - 0.4, rot, rnd.uniform(5.5, 8.0), rnd.uniform(5.0, 7.0), rnd)
        placed += 1
    # kapal
    ships = 0
    for k in range(26):
        y = Y0 + 60 + k * (Y1 - Y0 - 120) / 25 + rnd.uniform(-20, 20)
        x = strait_cx(y) + rnd.uniform(-200, 200)
        kind = "kayik" if k % 3 else ("galai" if k % 2 else "layar")
        size = {"kayik": rnd.uniform(7, 10), "galai": rnd.uniform(26, 34), "layar": rnd.uniform(22, 30)}[kind]
        ship(bm, x, y, math.pi / 2 + rnd.uniform(-0.4, 0.4) + (math.pi if k % 2 else 0), size, kind, rnd)
        ships += 1
    for k in range(7):  # di Tanduk Emas
        x = -500 + k * 120
        y = horn_cy(x) + rnd.uniform(-8, 8)
        ship(bm, x, y, rnd.uniform(-0.3, 0.3) + (math.pi if k % 2 else 0), rnd.uniform(8, 24), "kayik" if k % 3 else "layar", rnd)
        ships += 1
    me = bpy.data.meshes.new("Istanbul")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Istanbul", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    print("segitiga:", tris, "rumah:", placed, "kapal:", ships, "landasan z:", {k: platform_z(k) for k in PLATFORMS})
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
