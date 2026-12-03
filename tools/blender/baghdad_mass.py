"""Blok massa Kota Bundar al-Mansur (T3.2), rekonstruksi interpretatif.

Hanya memuat hal yang disepakati sumber (docs/CONTENT.md, T3.1): kota bundar, dinding ganda, empat gerbang ganda
di antara arah mata angin utama (Kufah, Syam, Khurasan, Basrah), masjid dan istana di pusat, Kubah Hijau ~48 m.
Nilai ILUSTRATIF (bukan data sumber): tinggi dinding, tebal dinding, jarak antardinding, ukuran gerbang, ukuran masjid
dan istana, rasio kubah. Diameter luar memakai 2000 m (diperdebatkan: 2000 sampai 2300 m).

Satuan: 1 unit = 1 m. Dijalankan di Blender: exec(open(path).read()); lalu build(export_path=...).
"""
import math
import bpy
import bmesh
from mathutils import Vector

# --- parameter ---
OUTER_R = 1000.0  # diameter 2000 m (diperdebatkan)
WALL_GAP = 60.0  # ILUSTRATIF: jarak antara dinding luar dan dalam
WALL_T = 8.0  # ILUSTRATIF: tebal dinding
WALL_H = 22.0  # ILUSTRATIF
GATE_HALF_W = 18.0  # ILUSTRATIF: setengah lebar bukaan gerbang
GATE_ANGLES = {"Khurasan": 45.0, "Basrah": 135.0, "Kufah": 225.0, "Syam": 315.0}  # di antara arah mata angin; penempatan nama ke sudut ILUSTRATIF
DOME_H = 48.0  # disebut ~48 m pada satu sumber (belum diverifikasi)
SEGMENTS = 256

def mat(name, rgb, rough=0.8):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def link(obj, coll):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    coll.objects.link(obj)

def wall_ring(name, r_mid, coll, material, gate_angles):
    """Cincin dinding berpenampang persegi, dengan bukaan di sudut gerbang."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ri, ro = r_mid - WALL_T / 2, r_mid + WALL_T / 2
    for i in range(SEGMENTS):
        a0 = 2 * math.pi * i / SEGMENTS
        a1 = 2 * math.pi * (i + 1) / SEGMENTS
        am = (a0 + a1) / 2
        # lewati segmen yang berada dalam bukaan gerbang
        skip = False
        for g in gate_angles:
            ga = math.radians(g)
            d = abs((am - ga + math.pi) % (2 * math.pi) - math.pi) * r_mid
            if d < GATE_HALF_W:
                skip = True
        if skip:
            continue
        def v(r, a, z):
            return bm.verts.new((r * math.cos(a), r * math.sin(a), z))
        p = [v(ro, a0, 0), v(ro, a1, 0), v(ri, a1, 0), v(ri, a0, 0), v(ro, a0, WALL_H), v(ro, a1, WALL_H), v(ri, a1, WALL_H), v(ri, a0, WALL_H)]
        for f in [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]:
            bm.faces.new([p[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.data.materials.append(material)
    coll.objects.link(ob)
    return ob

def box(name, size, loc, coll, material, rot_z=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    ob.rotation_euler[2] = rot_z
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    ob.data.materials.append(material)
    link(ob, coll)
    return ob

def build(export_path=None, with_palace=False):
    """with_palace=False: tanpa kotak istana dan kubah sementara; hero ada di baghdad_palace.py (T3.4)."""
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    coll = bpy.data.collections.new("LOD0")
    scene.collection.children.link(coll)

    brick = mat("Bata", (0.55, 0.40, 0.27), 0.9)
    stone = mat("Plester", (0.74, 0.66, 0.5), 0.85)
    green = mat("KubahHijau", (0.1, 0.45, 0.28), 0.35)
    ground = mat("Tanah", (0.42, 0.36, 0.26), 1.0)

    # tanah bundar sedikit melebihi dinding luar
    bpy.ops.mesh.primitive_cylinder_add(vertices=SEGMENTS, radius=OUTER_R + 120, depth=1.0, location=(0, 0, -0.5))
    g = bpy.context.active_object
    g.name = "Tanah"
    g.data.materials.append(ground)
    link(g, coll)

    # dinding luar dan dalam (ganda), tengah dinding di OUTER_R - T/2 dan OUTER_R - WALL_GAP
    angles = list(GATE_ANGLES.values())
    wall_ring("DindingLuar", OUTER_R - WALL_T / 2, coll, brick, angles)
    wall_ring("DindingDalam", OUTER_R - WALL_GAP, coll, brick, angles)

    # empat gerbang ganda: menara di kedua sisi bukaan, pada dinding luar dan dalam, dengan lintel
    for name, ang in GATE_ANGLES.items():
        a = math.radians(ang)
        for ring, r in (("Luar", OUTER_R - WALL_T / 2), ("Dalam", OUTER_R - WALL_GAP)):
            for side in (-1, 1):
                off = side * (GATE_HALF_W + 7)
                x = r * math.cos(a) - off * math.sin(a)
                y = r * math.sin(a) + off * math.cos(a)
                box(f"Menara_{name}_{ring}_{'A' if side < 0 else 'B'}", (16, 16, WALL_H + 10), (x, y, (WALL_H + 10) / 2), coll, stone, rot_z=a)
            box(f"Lintel_{name}_{ring}", (WALL_T + 4, GATE_HALF_W * 2 + 14, 6), (r * math.cos(a), r * math.sin(a), WALL_H + 3 - 3), coll, stone, rot_z=a)
        # jalan masuk dari gerbang ke pusat (mulut jalan), ILUSTRATIF
    # inti tengah: pelataran, istana, masjid
    pl = box("Pelataran", (260, 260, 1.2), (0, 0, 0.6), coll, stone)
    if with_palace:
        box("Istana", (60, 60, 24), (0, 0, 12 + 1.2), coll, stone)
        # Kubah Hijau: separuh bola di atas istana; puncak total ~DOME_H di atas tanah
        base_z = 24 + 1.2
        r_dome = 24.0
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r_dome, location=(0, 0, base_z))
        d = bpy.context.active_object
        d.name = "KubahHijau"
        # potong bagian bawah bola
        bm = bmesh.new(); bm.from_mesh(d.data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True)  # koordinat lokal: pusat bola
        bm.to_mesh(d.data); bm.free()
        d.scale = (1, 1, (DOME_H - base_z) / r_dome)
        bpy.context.view_layer.objects.active = d
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        d.data.materials.append(green)
        link(d, coll)
    box("Masjid", (110, 80, 14), (110, 0, 7 + 1.2), coll, stone)

    for o in coll.objects:
        for p in o.data.polygons:
            p.use_smooth = o.name in ("KubahHijau",)

    tris = 0
    for o in coll.objects:
        tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
    print("objek:", len(coll.objects), "segitiga:", tris)
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        for o in coll.objects:
            o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return tris
