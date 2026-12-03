"""Sungai Tigris, perahu, jembatan perahu, dan dermaga (T3.5), rekonstruksi interpretatif.

Dasar sumber (docs/CONTENT.md, T3.1): kota di tepi Tigris. ILUSTRATIF: letak sungai di sisi timur, lebar dan lengkung alur,
bentuk lambung perahu, jembatan perahu berpapan, dan dermaga kayu. Tidak ada klaim tentang lokasi jembatan atau dermaga nyata.
Satuan: 1 unit = 1 m. Kota berpusat di (0, 0); sungai mengalir sejajar sumbu Y di x sekitar 1300 m.
Jalankan setelah baghdad_mass.build(): exec(open(path).read()); lalu build_river(export_path=...).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

RIVER_X = 1300.0
RIVER_W = 170.0
LEN = 2400.0
SEED = 11

def get_mat(name, rgb, rough=0.8, metallic=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    return m

def centerline(y):
    return RIVER_X + 55.0 * math.sin(y / 420.0) + 18.0 * math.sin(y / 130.0 + 1.0)

def river_mesh(name, mat_water, mat_bank):
    bm = bmesh.new()
    ny, nx = 160, 12
    water = []
    for j in range(ny + 1):
        y = -LEN / 2 + LEN * j / ny
        c = centerline(y)
        row = [bm.verts.new((c - RIVER_W / 2 + RIVER_W * i / nx, y, -0.8)) for i in range(nx + 1)]
        water.append(row)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((water[j][i], water[j][i + 1], water[j + 1][i + 1], water[j + 1][i]))
            f.material_index = 0
    # tebing: lereng turun dari tanah (z=0) ke dasar sungai (z=-0.8) pada tiap tepi, plus dataran tepi 120 m
    for side in (-1, 1):
        edge = []
        outer = []
        for j in range(ny + 1):
            y = -LEN / 2 + LEN * j / ny
            c = centerline(y)
            x0 = c + side * RIVER_W / 2
            edge.append(bm.verts.new((x0 + side * 6.0, y, 0.0)))
            outer.append(bm.verts.new((x0 + side * 140.0, y, 0.0)))
        for j in range(ny):
            f = bm.faces.new((edge[j], edge[j + 1], outer[j + 1], outer[j]) if side > 0 else (outer[j], outer[j + 1], edge[j + 1], edge[j]))
            f.material_index = 1
            # lereng tepi
            xs = [(water[j][nx] if side > 0 else water[j][0]), (water[j + 1][nx] if side > 0 else water[j + 1][0])]
            f2 = bm.faces.new((xs[0], xs[1], edge[j + 1], edge[j]) if side > 0 else (edge[j], edge[j + 1], xs[1], xs[0]))
            f2.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat_water)
    me.materials.append(mat_bank)
    return me

def boat_bm(length, beam, depth, mat_idx_hull=0):
    """Lambung perahu dari penampang U; haluan dan buritan meruncing."""
    bm = bmesh.new()
    nl, nc = 18, 8
    rows = []
    for i in range(nl + 1):
        t = i / nl
        s = (1 - (2 * t - 1) ** 2) ** 0.55  # 0 di ujung, 1 di tengah
        x = (t - 0.5) * length
        rise = 0.9 * (2 * t - 1) ** 4 * depth  # ujung terangkat
        row = []
        for k in range(nc + 1):
            a = math.pi * k / nc  # 0..pi : dari tepi kanan, lewat dasar, ke tepi kiri
            y = math.cos(a) * beam / 2 * s
            z = -math.sin(a) * depth * (0.25 + 0.75 * s) + rise
            row.append(bm.verts.new((x, y, z)))
        rows.append(row)
    for i in range(nl):
        for k in range(nc):
            bm.faces.new((rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]))
    # tutup ujung bila lebar nol (mengurangi lubang)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
    # lambung terbuka (perahu tanpa geladak penuh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def add_obj(me, name, coll, loc=(0, 0, 0), rot_z=0.0):
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    ob.rotation_euler[2] = rot_z
    coll.objects.link(ob)
    return ob

def box_bm(bm, center, size, mat):
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(center) @ Matrix.Diagonal((*size, 1.0)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mat

def build_river(export_path=None):
    scene = bpy.context.scene
    rnd = random.Random(SEED)
    for o in list(bpy.data.objects):
        if o.name.startswith(("Sungai", "Perahu", "Jembatan", "Dermaga")):
            bpy.data.objects.remove(o, do_unlink=True)
    coll = bpy.data.collections.get("SUNGAI") or bpy.data.collections.new("SUNGAI")
    if coll.name not in scene.collection.children:
        scene.collection.children.link(coll)
    water = get_mat("AirTigris", (0.12, 0.26, 0.28), 0.08)
    bank = get_mat("TepiSungai", (0.5, 0.43, 0.3), 1.0)
    wood = get_mat("KayuPerahu", (0.33, 0.21, 0.12), 0.75)
    plank = get_mat("PapanTua", (0.45, 0.32, 0.2), 0.85)
    # lambung kayu dengan warna tar gelap di bawah garis air tidak dibedakan (ilustratif)

    add_obj(river_mesh("SungaiTigris", water, bank), "SungaiTigris", coll)

    hull_me = bpy.data.meshes.new("hull_tmp")
    bm = boat_bm(9.0, 2.6, 1.1)
    bm.to_mesh(hull_me)
    bm.free()
    hull_me.materials.append(wood)

    # jembatan perahu: baris perahu sejajar aliran, berjajar melintang, dengan papan geladak
    y_bridge = 150.0
    cb = centerline(y_bridge)
    n = int(RIVER_W / 3.2)
    bridge_hulls = bpy.data.meshes.new("JembatanLambung")
    bmj = bmesh.new()
    for i in range(n):
        x = cb - RIVER_W / 2 + 3.2 * (i + 0.5) + 0.0
        b2 = boat_bm(9.0, 2.6, 1.1)
        bmesh.ops.translate(b2, verts=b2.verts, vec=(0, 0, 0))
        bmesh.ops.rotate(b2, verts=b2.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Z"))
        bmesh.ops.translate(b2, verts=b2.verts, vec=(x, y_bridge, -0.2))
        tmp = bpy.data.meshes.new("t")
        b2.to_mesh(tmp)
        b2.free()
        bmj.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
    # papan geladak melintang di atas perahu, dan pagar rendah
    box_bm(bmj, (cb, y_bridge, 0.95), (RIVER_W + 24, 5.0, 0.18), 1)
    for sy in (-2.6, 2.6):
        box_bm(bmj, (cb, y_bridge + sy, 1.4), (RIVER_W + 24, 0.12, 0.9), 0)
    # tiang tambat di kedua tepi
    for sx in (-1, 1):
        for sy in (-3.2, 3.2):
            box_bm(bmj, (cb + sx * (RIVER_W / 2 + 10), y_bridge + sy, 1.0), (0.5, 0.5, 2.0), 0)
    bmj.to_mesh(bridge_hulls)
    bmj.free()
    bridge_hulls.materials.append(wood)
    bridge_hulls.materials.append(plank)
    add_obj(bridge_hulls, "JembatanPerahu", coll)

    # dermaga: papan menjorok ke sungai di dua tempat, tiang tiap 3 m
    for idx, y in enumerate((-420.0, 520.0)):
        c = centerline(y)
        bmd = bmesh.new()
        x_start = c - RIVER_W / 2 - 14
        length = 60.0
        box_bm(bmd, (x_start + length / 2, y, 0.9), (length, 5.0, 0.22), 1)
        for k in range(int(length / 3) + 1):
            for sy in (-2.3, 2.3):
                box_bm(bmd, (x_start + k * 3.0, y + sy, -0.2), (0.35, 0.35, 2.3), 0)
        me = bpy.data.meshes.new(f"Dermaga{idx}")
        bmd.to_mesh(me)
        bmd.free()
        me.materials.append(wood)
        me.materials.append(plank)
        add_obj(me, f"Dermaga_{idx + 1}", coll)
        # perahu tertambat dan beberapa di aliran
        for m_i in range(5):
            side = -1 if m_i % 2 == 0 else 1
            by = y + side * 4.2
            bx = x_start + 30 + (m_i // 2) * 10.5
            add_obj(hull_me.copy(), f"Perahu_{idx + 1}_{m_i + 1}", coll, (bx, by, 0.15), rnd.uniform(-0.08, 0.08))
    # perahu lepas di aliran
    for i in range(9):
        y = rnd.uniform(-900, 900)
        c = centerline(y)
        x = c + rnd.uniform(-RIVER_W / 2 + 12, RIVER_W / 2 - 12)
        add_obj(hull_me.copy(), f"Perahu_aliran_{i + 1}", coll, (x, y, 0.0), math.pi / 2 + rnd.uniform(-0.25, 0.25))
    bpy.data.meshes.remove(hull_me)

    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in coll.objects)
    print("objek:", len(coll.objects), "segitiga:", tris)
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        for o in coll.objects:
            o.select_set(True)
        bpy.context.view_layer.objects.active = coll.objects[0]
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return tris
