"""Lembah Makkah dan Ka'bah periode awal (T6.2), rekonstruksi INTERPRETATIF.

Isi: lembah bergunung batu (prosedural, bukan data tinggi), dasar lembah rata dengan area tawaf (cincin batu sederhana), Ka'bah
berukuran ilustratif (sekitar 12 x 10 x 11 m; tinggi asli masa itu tidak terkonfirmasi, T6.1) dengan susunan batu berselang
balok kayu, pintu ditinggikan dari tanah, dan batu hitam kecil di sudut; rumah bata lumpur beratap datar di lereng; kebun kurma;
jalur kafilah berupa alur tanah. TANPA berhala, TANPA kain bertulis, TANPA kaligrafi, TANPA manusia atau hewan.
Satuan: 1 unit = 1 m, z naik. Dijalankan di Blender: exec(open(path).read()); build_makkah(export_path).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.9):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, cx, cy, cz, r, h, mi, seg=8):
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h, matrix=Matrix.Translation((cx, cy, cz)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def sphere(bm, cx, cy, cz, rx, ry, rz, mi, seg=8, rings=5):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((rx, ry, rz, 1.0)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

# ukuran adegan: lembah memanjang pada sumbu x, 900 x 700 m
HX, HY = 450.0, 350.0
FLAT_R = 70.0   # dasar lembah rata di sekitar Ka'bah
PAD = (180.0, -5.0, 28.0)  # pusat x, y dan radius landasan datar untuk masjid awal Madinah

def _noise(x, y):
    return (math.sin(x * 0.021 + 1.3) * math.cos(y * 0.017) + 0.6 * math.sin(x * 0.047 - y * 0.039 + 0.7) + 0.35 * math.sin(x * 0.11 + y * 0.09)) / 1.95

def height(x, y):
    """Lembah: dasar rendah di tengah, lereng curam ke arah y, punggung bukit bergelombang."""
    wall = (abs(y) / HY) ** 1.6
    ridge = 130.0 * wall * (0.65 + 0.5 * (_noise(x, y) + 1) / 2)
    along = 18.0 * (abs(x) / HX) ** 2
    h = ridge + along + 1.2 * _noise(x * 3.1, y * 3.1)
    d = math.hypot(x, y)
    w = 1.0 - min(1.0, max(0.0, (d - FLAT_R) / 90.0))
    w = w * w * (3 - 2 * w)
    h = h * (1 - w)
    # landasan rata untuk masjid awal Madinah (ditampilkan terpisah di diorama, bukan skala jarak Makkah-Madinah)
    dp = math.hypot(x - PAD[0], y - PAD[1])
    wp = 1.0 - min(1.0, max(0.0, (dp - PAD[2]) / 30.0))
    wp = wp * wp * (3 - 2 * wp)
    return h * (1 - wp)

def in_track(x, y):
    """Jalur kafilah: alur melengkung sepanjang dasar lembah."""
    return abs(y - (35 * math.sin(x / 130.0) - 60)) < 5.5

def build_terrain(bm, nx=110, ny=86):
    grid = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            x = -HX + 2 * HX * i / nx
            y = -HY + 2 * HY * j / ny
            row.append(bm.verts.new((x, y, height(x, y))))
        grid.append(row)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            cx = -HX + 2 * HX * (i + 0.5) / nx
            cy = -HY + 2 * HY * (j + 0.5) / ny
            z = (grid[j][i].co.z + grid[j + 1][i + 1].co.z) / 2
            sl = abs(grid[j][i].co.z - grid[j + 1][i + 1].co.z) + abs(grid[j][i + 1].co.z - grid[j + 1][i].co.z)
            if in_track(cx, cy) and z < 6:
                f.material_index = 2   # jalur
            elif sl > 9.0 or z > 70:
                f.material_index = 1   # batu
            else:
                f.material_index = 0   # tanah

def kaabah(bm):
    W, D, H = 12.0, 10.0, 11.0
    # badan: susunan batu; lapisan kayu tipis menonjol 0,06 m tiap 2,2 m
    cube(bm, 0, 0, H / 2, W, D, H, 3)
    for k in range(1, 5):
        z = k * 2.2
        cube(bm, 0, 0, z, W + 0.12, D + 0.12, 0.28, 4)
    # atap datar dengan tepi rendah
    cube(bm, 0, 0, H + 0.1, W + 0.3, D + 0.3, 0.2, 3)
    # pintu ditinggikan (sisi timur, +x): bingkai gelap, dasar 2 m di atas tanah
    cube(bm, W / 2 + 0.05, 0, 2.0 + 1.5, 0.12, 1.6, 3.0, 5)
    # batu hitam kecil di sudut tenggara, setinggi dada
    cube(bm, W / 2 + 0.05, -D / 2 + 0.2, 1.5, 0.3, 0.6, 0.5, 5)
    # dasar rendah (shadharwan sederhana)
    cube(bm, 0, 0, 0.15, W + 1.2, D + 1.2, 0.3, 3)

def mataf(bm):
    """Area tawaf: cincin batu rata dan dua lingkar kerikil, seluruhnya di dasar lembah."""
    for r0, r1, z in ((16.0, 18.0, 0.04), (26.0, 27.0, 0.03)):
        n = 72
        for k in range(n):
            a0 = 2 * math.pi * k / n
            a1 = 2 * math.pi * (k + 1) / n
            vs = [bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))]
            f = bm.faces.new(vs)
            f.material_index = 6

def houses(bm, rnd, n=130):
    placed = 0
    tries = 0
    while placed < n and tries < n * 40:
        tries += 1
        x = rnd.uniform(-HX * 0.8, HX * 0.8)
        y = rnd.uniform(-HY * 0.5, HY * 0.5)
        d = math.hypot(x, y)
        if d < 45 or d > 230 or in_track(x, y) or math.hypot(x - PAD[0], y - PAD[1]) < PAD[2] + 25:
            continue
        z = height(x, y)
        if z > 22:
            continue
        w, dp, h = rnd.uniform(5, 9), rnd.uniform(4, 7), rnd.uniform(2.4, 3.6)
        rz = rnd.uniform(-0.3, 0.3)
        cube(bm, x, y, z + h / 2 - 0.1, w, dp, h, 7, rz)
        cube(bm, x, y, z + h + 0.05, w + 0.3, dp + 0.3, 0.2, 3, rz)
        placed += 1
    return placed

def palms(bm, rnd, n=60):
    placed = 0
    tries = 0
    while placed < n and tries < n * 40:
        tries += 1
        x = rnd.uniform(-HX * 0.8, HX * 0.8)
        y = rnd.uniform(-HY * 0.45, HY * 0.45)
        d = math.hypot(x, y)
        if d < 60 or in_track(x, y) or height(x, y) > 14 or math.hypot(x - PAD[0], y - PAD[1]) < PAD[2] + 20:
            continue
        z = height(x, y)
        s = rnd.uniform(0.8, 1.3)
        cyl(bm, x, y, z + 3.0 * s, 0.22 * s, 6.0 * s, 8)
        for k in range(7):
            a = 2 * math.pi * k / 7 + rnd.uniform(-0.2, 0.2)
            cube(bm, x + 1.4 * s * math.cos(a), y + 1.4 * s * math.sin(a), z + 6.1 * s, 3.0 * s, 0.35 * s, 0.08, 9, a)
        placed += 1
    return placed

def build_makkah(export_path=None, seed=11):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Makkah"):
            bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(seed)
    mats = [
        mat("MakTanah", (0.62, 0.5, 0.36), 1.0),      # 0
        mat("MakBatu", (0.42, 0.34, 0.28), 0.95),      # 1
        mat("MakJalan", (0.74, 0.64, 0.48), 1.0),      # 2
        mat("KaabahBatu", (0.28, 0.27, 0.27), 0.85),   # 3
        mat("KaabahKayu", (0.36, 0.25, 0.16), 0.8),    # 4
        mat("KaabahGelap", (0.05, 0.045, 0.04), 0.6),  # 5
        mat("MakMataf", (0.78, 0.72, 0.6), 0.8),       # 6
        mat("MakRumah", (0.66, 0.5, 0.34), 1.0),       # 7
        mat("MakBatangKurma", (0.4, 0.3, 0.2), 0.9),   # 8
        mat("MakDaunKurma", (0.25, 0.4, 0.15), 0.85),  # 9
    ]
    bm = bmesh.new()
    build_terrain(bm)
    kaabah(bm)
    mataf(bm)
    nh = houses(bm, rnd)
    npalm = palms(bm, rnd)
    me = bpy.data.meshes.new("Makkah")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Makkah", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    print("segitiga:", tris, "rumah:", nh, "kurma:", npalm)
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
