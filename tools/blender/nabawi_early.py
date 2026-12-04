"""Masjid awal di Madinah, periode 622 (T6.3), rekonstruksi INTERPRETATIF.

Berdasarkan ringkasan T6.1: pagar sekitar 30,5 x 35,6 m, dinding bata lumpur di atas pondasi batu, batang kurma sebagai tiang,
atap daun kurma dan tanah liat. Detail lain (jumlah tiang, tinggi dinding, tiga pintu, bilik di sisi timur) ILUSTRATIF, bukan data
sumber. Halaman terbuka; serambi beratap di satu sisi; satu batang kurma dibiarkan tegak sebagai penanda. TANPA tulisan, TANPA
manusia atau hewan. Satuan: 1 unit = 1 m, z naik. Dijalankan di Blender: exec(open(path).read(), ns); ns["build_nabawi"](export_path).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.95):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0, rotx=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Rotation(rotx, 4, "X") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, cx, cy, cz, r, h, mi, seg=10, r2=None):
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=Matrix.Translation((cx, cy, cz)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

W, D = 30.5, 35.6   # x, y
WALL_H = 3.4
POST_H = 3.6

def build_nabawi(export_path=None, seed=5):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Nabawi"):
            bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(seed)
    clay = mat("NabLumpur", (0.74, 0.58, 0.4))          # 0
    stone = mat("NabPondasi", (0.4, 0.36, 0.32), 0.9)  # 1
    trunk = mat("NabBatang", (0.4, 0.29, 0.18), 0.9)   # 2
    thatch = mat("NabAtap", (0.52, 0.42, 0.22), 1.0)   # 3
    floor = mat("NabLantai", (0.3, 0.22, 0.15), 1.0)   # 4
    bm = bmesh.new()
    # lantai tanah padat
    cube(bm, 0, 0, -0.05, W + 6, D + 6, 0.1, 4)
    # pondasi batu dan dinding bata lumpur di empat sisi, celah untuk tiga pintu (utara, selatan, barat)
    t = 0.7
    def wall(cx, cy, sx, sy):
        cube(bm, cx, cy, 0.3, sx + 0.15, sy + 0.15, 0.6, 1)
        cube(bm, cx, cy, 0.6 + (WALL_H - 0.6) / 2, sx, sy, WALL_H - 0.6, 0)
    gap = 3.2
    # sisi utara dan selatan (panjang x): masing-masing satu pintu di tengah
    for sy_, s in ((D / 2, 1), (-D / 2, -1)):
        half = (W - gap) / 2
        wall(-(gap / 2 + half / 2), sy_, half, t)
        wall(gap / 2 + half / 2, sy_, half, t)
    # sisi timur utuh; sisi barat satu pintu
    wall(W / 2, 0, t, D)
    halfy = (D - gap) / 2
    wall(-W / 2, -(gap / 2 + halfy / 2), t, halfy)
    wall(-W / 2, gap / 2 + halfy / 2, t, halfy)
    # serambi beratap di sisi selatan: tiga baris tiang batang kurma, atap daun dan tanah liat
    porch_y0, porch_y1 = -D / 2 + 1.0, -D / 2 + 9.0
    cols_x = [-W / 2 + 2.0 + i * (W - 4.0) / 5 for i in range(6)]
    rows_y = [porch_y0 + 1.2, (porch_y0 + porch_y1) / 2, porch_y1 - 1.2]
    for y in rows_y:
        for x in cols_x:
            cyl(bm, x + rnd.uniform(-0.05, 0.05), y, POST_H / 2, 0.22, POST_H, 2, 10, 0.19)
        cube(bm, 0, y, POST_H + 0.12, W - 2.2, 0.28, 0.24, 2)      # balok induk
    # atap: papan rusuk silang dan lapisan daun di atas balok, miring ringan ke halaman
    n = 16
    for k in range(n):
        x = -W / 2 + 1.0 + k * (W - 2.0) / (n - 1)
        cube(bm, x, (porch_y0 + porch_y1) / 2, POST_H + 0.34, 0.16, porch_y1 - porch_y0 + 1.2, 0.16, 2)
    cube(bm, 0, (porch_y0 + porch_y1) / 2, POST_H + 0.55, W - 1.0, porch_y1 - porch_y0 + 1.6, 0.26, 3, 0.0, 0.03)
    # bilik di sisi timur (gubuk kecil beratap daun, di luar pagar)
    for i in range(4):
        y = -10 + i * 6.5
        cube(bm, W / 2 + 3.2, y, 1.1, 4.0, 3.6, 2.2, 0)
        cube(bm, W / 2 + 3.2, y, 2.35, 4.4, 4.0, 0.22, 3)
    # satu batang kurma tegak di halaman sebagai penanda
    cyl(bm, 6, 4, 2.6, 0.26, 5.2, 2, 10, 0.2)
    for k in range(7):
        a = 2 * math.pi * k / 7
        cube(bm, 6 + 1.4 * math.cos(a), 4 + 1.4 * math.sin(a), 5.3, 3.0, 0.4, 0.08, 3, a)
    me = bpy.data.meshes.new("Nabawi")
    bm.to_mesh(me)
    bm.free()
    for m in (clay, stone, trunk, thatch, floor):
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Nabawi", me)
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
