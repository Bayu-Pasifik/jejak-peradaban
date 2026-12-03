"""Taman, kolam, pohon jeruk, dan irigasi noria untuk dunia Cordoba/Granada (T4.5), rekonstruksi interpretatif.

Isi: petak taman bersilang (empat bagian dengan jalan setapak dan saluran), kolam persegi panjang berbibir, dua belas pohon jeruk
(batang, tajuk dari bola gepeng bersusun, buah kecil oranye), dan noria (roda air bertimba) di tepi sungai kecil dengan talang
(aqueduct sederhana) ke petak taman. Semua bentuk sederhana; ukuran dan jumlah ILUSTRATIF (bukan data sumber).
Satuan: 1 unit = 1 m, z naik. Dijalankan di Blender: exec(open(path).read()); build_garden(export_path).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.8):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotx=0.0, roty=0.0, rotz=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Rotation(roty, 4, "Y") @ Matrix.Rotation(rotx, 4, "X") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def sphere(bm, cx, cy, cz, rx, ry, rz, mi, seg=10, rings=7):
    r = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((rx, ry, rz, 1.0)))
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, cx, cy, cz, r, h, mi, seg=10, rotx=0.0, roty=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(roty, 4, "Y") @ Matrix.Rotation(rotx, 4, "X")
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h, matrix=m)
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def orange_tree(bm, x, y, rnd, mi_trunk, mi_leaf, mi_fruit):
    s = rnd.uniform(0.85, 1.15)
    cyl(bm, x, y, 0.5 * s, 0.07 * s, 1.0 * s, mi_trunk, 8)
    sphere(bm, x, y, 1.45 * s, 0.9 * s, 0.9 * s, 0.75 * s, mi_leaf, 12, 8)
    for k in range(3):
        a = rnd.uniform(0, 2 * math.pi)
        sphere(bm, x + 0.45 * s * math.cos(a), y + 0.45 * s * math.sin(a), (1.7 + 0.1 * k) * s, 0.5 * s, 0.5 * s, 0.4 * s, mi_leaf, 10, 6)
    for k in range(14):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0.35, 0.85) * s
        z = rnd.uniform(1.1, 1.9) * s
        sphere(bm, x + d * math.cos(a), y + d * math.sin(a), z, 0.06, 0.06, 0.06, mi_fruit, 6, 4)

def noria(bm, cx, cy, mi_wood, mi_water):
    """Roda air tegak (sumbu sepanjang Y): dua cakram jari-jari, timba di tepi, sumbu, dua penopang, dan talang."""
    R = 2.6
    zc = 3.0
    n_spokes = 16
    for side in (-0.25, 0.25):
        for k in range(n_spokes):
            a = 2 * math.pi * k / n_spokes
            mx, mz = (R / 2) * math.cos(a), (R / 2) * math.sin(a)
            cube(bm, cx + mx, cy + side, zc + mz, R, 0.06, 0.08, mi_wood, roty=-a)
        # lingkar luar dari segmen
        for k in range(32):
            a = 2 * math.pi * (k + 0.5) / 32
            cube(bm, cx + R * math.cos(a), cy + side, zc + R * math.sin(a), 2 * math.pi * R / 32 * 1.05, 0.07, 0.12, mi_wood, roty=-(a + math.pi / 2))
    # timba di antara dua lingkar
    for k in range(n_spokes):
        a = 2 * math.pi * (k + 0.5) / n_spokes
        cube(bm, cx + R * math.cos(a), cy, zc + R * math.sin(a), 0.28, 0.5, 0.2, mi_wood, roty=-(a + math.pi / 2))
    cyl(bm, cx, cy, zc, 0.12, 0.9, mi_wood, 12, rotx=math.pi / 2)
    # dua penopang bentuk A
    for side in (-0.55, 0.55):
        for tilt in (-0.35, 0.35):
            cube(bm, cx + tilt * 1.5, cy + side, zc / 2, 0.14, 0.14, zc + 0.4, mi_wood, roty=tilt)
    # talang (aqueduct): saluran terbuka dari puncak roda ke taman
    cube(bm, cx + 4.0, cy, zc + R + 0.1, 8.0, 0.5, 0.08, mi_wood)
    cube(bm, cx + 4.0, cy, zc + R + 0.16, 8.0, 0.36, 0.04, mi_water)
    for px in (2.0, 5.0, 8.0):
        cube(bm, cx + px, cy, (zc + R) / 2, 0.3, 0.3, zc + R, mi_wood)

def build_garden(export_path=None, seed=7):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Garden"):
            bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(seed)
    ground = mat("GardenTanah", (0.46, 0.36, 0.24), 0.95)    # 0
    path = mat("GardenJalan", (0.78, 0.7, 0.55), 0.9)        # 1
    stone = mat("GardenBatu", (0.8, 0.77, 0.7), 0.6)         # 2
    water = mat("GardenAir", (0.28, 0.48, 0.52), 0.05)       # 3
    trunk = mat("GardenBatang", (0.35, 0.24, 0.15), 0.9)     # 4
    leaf = mat("GardenDaun", (0.18, 0.4, 0.15), 0.85)        # 5
    fruit = mat("GardenJeruk", (0.9, 0.5, 0.08), 0.6)        # 6
    wood = mat("GardenKayu", (0.5, 0.36, 0.2), 0.8)          # 7
    bm = bmesh.new()
    # petak: 14 x 10 m, empat bagian dibagi jalan bersilang
    cube(bm, 0, 0, -0.05, 14, 10, 0.1, 0)
    cube(bm, 0, 0, 0.01, 14, 1.2, 0.04, 1)
    cube(bm, 0, 0, 0.01, 1.2, 10, 0.04, 1)
    # saluran air di tengah jalan silang dan kolam persegi di perpotongan
    cube(bm, 0, 0, 0.03, 14, 0.3, 0.04, 3)
    cube(bm, 0, 0, 0.03, 0.3, 10, 0.04, 3)
    cube(bm, 0, 0, 0.05, 3.6, 2.4, 0.18, 2)
    cube(bm, 0, 0, 0.12, 3.2, 2.0, 0.12, 3)
    # pohon jeruk pada kisi di empat petak
    for sx in (-1, 1):
        for sy in (-1, 1):
            for ix in range(3):
                for iy in range(1):
                    x = sx * (1.8 + ix * 1.9) + rnd.uniform(-0.1, 0.1)
                    y = sy * (2.4 + iy * 0.0) + rnd.uniform(-0.1, 0.1)
                    orange_tree(bm, x, y, rnd, 4, 5, 6)
    # sungai kecil dan noria di sisi barat
    cube(bm, -10.5, 0, -0.1, 3.0, 14, 0.12, 0)
    cube(bm, -10.5, 0, 0.0, 2.2, 14, 0.04, 3)
    noria(bm, -10.5, 0, 7, 3)
    me = bpy.data.meshes.new("Garden")
    bm.to_mesh(me)
    bm.free()
    for m in (ground, path, stone, water, trunk, leaf, fruit, wood):
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Garden", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [Vector(c) for c in ob.bound_box]
    print("segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 2), "lebar:", round(max(v.x for v in bb) - min(v.x for v in bb), 2))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
                                  export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
