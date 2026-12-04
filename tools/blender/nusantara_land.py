"""Pelabuhan Nusantara abad ke-15 (T6.8): pantai, muara sungai, dermaga, kapal dagang, rumah panggung, dan hutan tropis. INTERPRETATIF.

Isi: medan pantai dengan muara sungai berkelok, bidang air, dermaga kayu dan gudang, 150 rumah panggung beratap atap curam
di tepi sungai dan pantai, kapal layar besar bertiang tiga (jong, layar tanja berbilah) dan perahu kecil, serta hutan (pohon bertajuk
bulat dan kelapa) tersebar di perbukitan. NILAI ILUSTRATIF (bukan data sumber): garis pantai, letak dan jumlah bangunan, bentuk lambung
dan layar jong (T6.6: pinisi TIDAK dipakai karena asal-usulnya belum terkonfirmasi). Tanpa tulisan, tanpa manusia atau hewan.
Satuan: 1 unit = 1 m, z naik. Muka air di z = 0. Dijalankan di Blender: exec(open(path).read(), ns); ns["build_nusantara"](export_path).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

X0, X1, Y0, Y1 = -600.0, 600.0, -400.0, 800.0
NX, NY = 150, 150
LAND, SAND, WATER, WOOD, ATAP, HULL, SAIL, SEABED, DAUN, BATANG = range(10)

def mat(name, rgb, rough=0.9, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def coast_y(x):
    return 40.0 * math.sin(x / 130.0) + 18.0 * math.sin(x / 47.0 + 1.0)

def river_cx(y):
    return 40.0 * math.sin(y / 150.0) + 15.0 * math.sin(y / 53.0 + 2.0)

def d_water(x, y):
    """Jarak bertanda ke air: negatif di air (laut di selatan garis pantai, sungai selebar ~40 m)."""
    sea = y - coast_y(x)
    river = abs(x - river_cx(y)) - (24.0 - 12.0 * min(1.0, max(0.0, y / 700.0)))
    if y < 0:
        river = 1e9
    return min(sea, river)

def hill(x, y):
    return 8.0 + 95.0 * (max(0.0, y - 150.0) / 650.0) ** 1.3 * (0.7 + 0.3 * math.sin(x / 90.0 + y / 140.0)) + 4.0 * math.sin(x / 33.0) * math.cos(y / 29.0)

# landasan rata untuk Masjid Agung Demak: (pusat x, pusat y, setengah x, setengah y)
PAD = (170.0, 210.0, 34.0, 28.0)

def base_height(x, y):
    d = d_water(x, y)
    if d < 0:
        return -5.0 + 4.0 * max(0.0, 1 + d / 30.0)
    t = min(1.0, d / 60.0)
    t = t * t * (3 - 2 * t)
    return 0.4 + t * hill(x, y)

def pad_z():
    return round(base_height(PAD[0], PAD[1]) + 0.3, 2)

def height(x, y):
    h = base_height(x, y)
    d = max(abs(x - PAD[0]) - PAD[2], abs(y - PAD[1]) - PAD[3], 0.0)
    w = 1.0 - min(1.0, d / 40.0)
    w = w * w * (3 - 2 * w)
    return h * (1 - w) + pad_z() * w

def tri_hull(bm, length, beam, depth, bow_up=1.3, stations=12, rings=4):
    grid = []
    for i in range(stations + 1):
        s = i / stations
        x = (s - 0.5) * length
        w = beam / 2 * (math.sin(math.pi * (0.08 + 0.84 * s)) ** 0.7)
        top = depth * (1.0 + bow_up * max(0.0, (s - 0.8) / 0.2) ** 2 + 0.6 * max(0.0, (0.15 - s) / 0.15) ** 2)
        row = []
        for j in range(rings + 1):
            u = -1.0 + 2.0 * j / rings
            row.append(bm.verts.new((x, u * w, top - depth * (1 - abs(u) ** 1.6) * 0.9)))
        grid.append(row)
    for i in range(stations):
        for j in range(rings):
            bm.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1])).material_index = HULL
        a, b = grid[i], grid[i + 1]
        bm.faces.new((a[0], a[-1], b[-1], b[0])).material_index = WOOD

def cyl(bm, p0, p1, r, mi, seg=6):
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length, matrix=Matrix.Translation((p0 + p1) / 2) @ rot)
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def sphere(bm, cx, cy, cz, rx, ry, rz, mi, seg=7, rings=4):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((rx, ry, rz, 1.0)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def tanja_sail(bm, bx, bz, w, h, tilt=0.12):
    """Layar tanja: bidang persegi panjang miring sedikit, dengan bilah bambu melintang."""
    pts = [(bx - w / 2, -0.15, bz), (bx + w / 2, 0.15 + tilt * 0, bz), (bx + w / 2 + 0.2, 0.15, bz + h), (bx - w / 2 + 0.2, -0.15, bz + h)]
    bm.faces.new([bm.verts.new(p) for p in pts]).material_index = SAIL
    bm.faces.new([bm.verts.new(p) for p in reversed(pts)]).material_index = SAIL
    for k in range(1, 6):
        z = bz + h * k / 6
        cube(bm, bx + 0.1 * k / 6, 0.0, z, w + 0.4, 0.14, 0.12, WOOD)

def jong(bm, x, y, rot, L):
    tmp = bmesh.new()
    tri_hull(tmp, L, L * 0.28, L * 0.1, 1.1, 14, 5)
    # rumah geladak buritan dan tiga tiang dengan layar tanja
    cube(tmp, -L * 0.28, 0, L * 0.12, L * 0.18, L * 0.18, L * 0.09, WOOD)
    cube(tmp, -L * 0.28, 0, L * 0.18, L * 0.2, L * 0.2, L * 0.04, ATAP)
    for mx, mh in ((-L * 0.18, L * 0.55), (L * 0.05, L * 0.62), (L * 0.28, L * 0.46)):
        cyl(tmp, (mx, 0, L * 0.08), (mx, 0, mh), L * 0.012, WOOD, 6)
        tanja_sail(tmp, mx, mh * 0.3, L * 0.22, mh * 0.62)
    m = Matrix.Translation((x, y, 0.1)) @ Matrix.Rotation(rot, 4, "Z")
    bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
    me = bpy.data.meshes.new("t")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)

def perahu(bm, x, y, rot, L):
    tmp = bmesh.new()
    tri_hull(tmp, L, L * 0.14, L * 0.07, 2.0, 8, 4)
    cyl(tmp, (0, 0, L * 0.05), (0, 0, L * 0.45), L * 0.012, WOOD, 6)
    tanja_sail(tmp, 0, L * 0.12, L * 0.3, L * 0.3)
    m = Matrix.Translation((x, y, 0.1)) @ Matrix.Rotation(rot, 4, "Z")
    bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
    me = bpy.data.meshes.new("t")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)

def stilt_house(bm, x, y, z, rot, w, d, rnd):
    tmp = bmesh.new()
    h = rnd.uniform(1.6, 2.2)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(tmp, (sx * w * 0.42, sy * d * 0.42, z - 0.4), (sx * w * 0.42, sy * d * 0.42, z + h), 0.11, WOOD, 5)
    cube(tmp, 0, 0, z + h, w, d, 0.16, WOOD)                       # lantai
    cube(tmp, 0, 0, z + h + 1.0, w * 0.92, d * 0.92, 2.0, WOOD)    # dinding anyaman
    # atap curam berbentuk limas terpancung memanjang
    top = z + h + 3.6
    b0 = [(-w * 0.62, -d * 0.62), (w * 0.62, -d * 0.62), (w * 0.62, d * 0.62), (-w * 0.62, d * 0.62)]
    vb = [tmp.verts.new((px, py, z + h + 2.0)) for px, py in b0]
    vt = [tmp.verts.new((px, py, top)) for px, py in ((-w * 0.25, 0), (w * 0.25, 0), (w * 0.25, 0), (-w * 0.25, 0))]
    vt = [tmp.verts.new((-w * 0.25, 0, top)), tmp.verts.new((w * 0.25, 0, top))]
    tmp.faces.new((vb[0], vb[1], vt[1], vt[0])).material_index = ATAP
    tmp.faces.new((vb[2], vb[3], vt[0], vt[1])).material_index = ATAP
    tmp.faces.new((vb[1], vb[2], vt[1])).material_index = ATAP
    tmp.faces.new((vb[3], vb[0], vt[0])).material_index = ATAP
    m = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, "Z")
    bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
    me = bpy.data.meshes.new("t")
    tmp.to_mesh(me)
    tmp.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)

def tree(bm, x, y, z, rnd, palm=False):
    s = rnd.uniform(0.8, 1.4)
    if palm:
        cyl(bm, (x, y, z), (x + 0.6 * s, y, z + 9 * s), 0.25 * s, BATANG, 5)
        for k in range(6):
            a = 2 * math.pi * k / 6
            bm.faces.new([bm.verts.new((x + 0.6 * s, y, z + 9 * s)), bm.verts.new((x + 0.6 * s + 4 * s * math.cos(a), y + 4 * s * math.sin(a), z + 7.8 * s)), bm.verts.new((x + 0.6 * s + 2 * s * math.cos(a + 0.4), y + 2 * s * math.sin(a + 0.4), z + 8.6 * s))]).material_index = DAUN
        return
    cyl(bm, (x, y, z), (x, y, z + 6 * s), 0.4 * s, BATANG, 5)
    sphere(bm, x, y, z + 8 * s, 3.4 * s, 3.4 * s, 3.0 * s, DAUN, 7, 4)
    sphere(bm, x + 1.6 * s, y + 0.8 * s, z + 6.4 * s, 2.4 * s, 2.4 * s, 2.0 * s, DAUN, 6, 3)

def build_nusantara(export_path=None, seed=33):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Nusantara"):
            bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(seed)
    mats = [mat("NusTanah", (0.34, 0.42, 0.2), 1.0), mat("NusPasir", (0.78, 0.7, 0.5), 1.0), mat("NusAir", (0.15, 0.42, 0.45), 0.05),
            mat("NusKayu", (0.42, 0.3, 0.18), 0.85), mat("NusAtap", (0.5, 0.42, 0.22), 1.0), mat("NusLambung", (0.3, 0.2, 0.12), 0.8),
            mat("NusLayar", (0.78, 0.7, 0.55), 1.0), mat("NusDasar", (0.3, 0.28, 0.2), 1.0), mat("NusDaun", (0.12, 0.34, 0.12), 0.9),
            mat("NusBatang", (0.32, 0.22, 0.14), 0.95)]
    bm = bmesh.new()
    grid = []
    for j in range(NY + 1):
        row = []
        for i in range(NX + 1):
            x = X0 + (X1 - X0) * i / NX
            y = Y0 + (Y1 - Y0) * j / NY
            row.append(bm.verts.new((x, y, height(x, y))))
        grid.append(row)
    for j in range(NY):
        for i in range(NX):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            z = (grid[j][i].co.z + grid[j + 1][i + 1].co.z) / 2
            cx = X0 + (X1 - X0) * (i + 0.5) / NX
            cy = Y0 + (Y1 - Y0) * (j + 0.5) / NY
            f.material_index = SEABED if z < -0.3 else SAND if z < 1.2 else LAND
    # bidang air
    w = [bm.verts.new(p) for p in ((X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0))]
    bm.faces.new(w).material_index = WATER
    # dermaga: tiga jalur kayu menjorok ke laut di dekat muara, ditopang tiang
    for k, px in enumerate((-130.0, -80.0, -35.0)):
        L = 60.0
        cube(bm, px, coast_y(px) - L / 2 + 8, 1.1, 5.0, L, 0.3, WOOD)
        for t in range(10):
            yy = coast_y(px) + 8 - t * L / 9
            cyl(bm, (px - 2.2, yy, -1.2), (px - 2.2, yy, 1.1), 0.18, WOOD, 5)
            cyl(bm, (px + 2.2, yy, -1.2), (px + 2.2, yy, 1.1), 0.18, WOOD, 5)
    # gudang di belakang dermaga
    for k, px in enumerate((-135.0, -85.0, -40.0, 90.0, 140.0)):
        if d_water(px, coast_y(px) + 30) < 14:
            continue
        z = max(1.0, height(px, coast_y(px) + 30))
        cube(bm, px, coast_y(px) + 30, z + 2.0, 22.0, 12.0, 4.0, WOOD)
        cube(bm, px, coast_y(px) + 30, z + 4.6, 24.0, 14.0, 1.2, ATAP)
    # rumah panggung di tepi sungai dan pantai
    placed = 0
    tries = 0
    while placed < 150 and tries < 8000:
        tries += 1
        x = rnd.uniform(X0 * 0.8, X1 * 0.8)
        y = rnd.uniform(-10, 520)
        d = d_water(x, y)
        if not (6 < d < 70):
            continue
        if abs(x - PAD[0]) < PAD[2] + 25 and abs(y - PAD[1]) < PAD[3] + 25:
            continue
        z = height(x, y)
        if z < 0.6 or z > 18:
            continue
        stilt_house(bm, x, y, z, rnd.uniform(0, math.pi), rnd.uniform(5, 8), rnd.uniform(4, 6.5), rnd)
        placed += 1
    # kapal: jong di laut dan di muara, perahu kecil tersebar
    ships = 0
    for (x, y, rot, L) in ((-140, -140, 0.5, 38), (-30, -200, 2.6, 44), (90, -120, 1.1, 34), (190, -230, 0.2, 40), (-230, -260, 2.2, 36), (20, -70, 0.35, 32), (-90, -60, 1.9, 30), (140, -50, 2.8, 36)):
        jong(bm, x, y, rot, L)
        ships += 1
    for k in range(24):
        for _ in range(60):
            x = rnd.uniform(X0 * 0.7, X1 * 0.7)
            y = rnd.uniform(Y0 * 0.9, 20)
            if d_water(x, y) < -25:
                perahu(bm, x, y, rnd.uniform(0, math.pi * 2), rnd.uniform(8, 12))
                ships += 1
                break
    # hutan: pohon tersebar di daratan, kelapa dekat pantai
    trees = 0
    tries = 0
    while trees < 420 and tries < 12000:
        tries += 1
        x = rnd.uniform(X0, X1)
        y = rnd.uniform(40, Y1)
        d = d_water(x, y)
        z = height(x, y)
        if d < 14 or z < 0.8:
            continue
        if abs(x - PAD[0]) < PAD[2] + 12 and abs(y - PAD[1]) < PAD[3] + 12:
            continue
        palm = d < 90 and z < 10 and rnd.random() < 0.7
        tree(bm, x, y, z, rnd, palm)
        trees += 1
    me = bpy.data.meshes.new("Nusantara")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Nusantara", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    print("segitiga:", tris, "rumah:", placed, "kapal:", ships, "pohon:", trees, "landasan z:", pad_z())
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
