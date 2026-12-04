"""Kubah Shakhrah (Dome of the Rock), Yerusalem (T7.1), rekonstruksi INTERPRETATIF.

Bentuk dasar: bangunan segi delapan dengan kubah berdrum di atas lingkaran tiang. Dibangun 685/6–691/2 M (AH 72) atas perintah Abdul Malik;
ukuran di sini (sisi luar sekitar 20 m, tinggi sekitar 35 m, diameter kubah sekitar 20 m) ILUSTRATIF, belum terkonfirmasi (T7.1, V-72).
Dinding bawah diberi ceruk lengkung buta dan jendela; pita ubin polos (tanpa kaligrafi, tanpa tulisan); kubah berlapis emas. TANPA tulisan,
TANPA manusia atau hewan. Satuan: 1 unit = 1 m, z naik. Dijalankan: exec(open(path).read(), ns); ns["build_dome_rock"](export_path).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.6, metal=0.0):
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

def prism8(bm, z0, z1, R, mi, top_mi=None):
    """Prisma segi delapan: R jari-jari lingkaran luar; sisi ke-0 menghadap +x."""
    n = 8
    rot = math.pi / 8
    b = [bm.verts.new((R * math.cos(2 * math.pi * k / n + rot), R * math.sin(2 * math.pi * k / n + rot), z0)) for k in range(n)]
    t = [bm.verts.new((R * math.cos(2 * math.pi * k / n + rot), R * math.sin(2 * math.pi * k / n + rot), z1)) for k in range(n)]
    for k in range(n):
        bm.faces.new((b[k], b[(k + 1) % n], t[(k + 1) % n], t[k])).material_index = mi
    if top_mi is not None:
        bm.faces.new(list(reversed(t))).material_index = top_mi

def dome(bm, cx, cy, z, r, mi, sz=1.0, seg=40, rings=14):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0, matrix=Matrix.Translation((cx, cy, z)) @ Matrix.Diagonal((r, r, r * sz, 1.0)))
    low = [v for v in res["verts"] if v.co.z < z - 1e-4]
    bmesh.ops.delete(bm, geom=low, context="VERTS")
    for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
        f.material_index = mi

def build_dome_rock(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Rock"):
            bpy.data.objects.remove(o, do_unlink=True)
    stone = mat("RockBatu", (0.82, 0.78, 0.68), 0.85)           # 0
    tile = mat("RockUbin", (0.1, 0.3, 0.42), 0.35)              # 1 pita ubin polos biru
    gold = mat("RockEmas", (0.86, 0.64, 0.18), 0.28, 0.9)       # 2
    dark = mat("RockCelah", (0.12, 0.1, 0.08), 0.8)             # 3
    floor = mat("RockLantai", (0.72, 0.66, 0.55), 0.8)          # 4
    rock = mat("RockBatuAlam", (0.5, 0.45, 0.38), 0.95)         # 5
    bm = bmesh.new()
    # landasan (haram) rata dan platform bertangga
    cube(bm, 0, 0, -0.6, 70, 70, 1.2, 4)
    cube(bm, 0, 0, 0.5, 46, 46, 1.0, 0)
    # dinding luar segi delapan: R ~ 27 (sisi sekitar 20,6 m), tinggi 10 m; pita ubin polos di bagian atas
    Rr = 27.0
    prism8(bm, 1.0, 8.0, Rr, 0)
    prism8(bm, 8.0, 11.0, Rr + 0.15, 1)
    prism8(bm, 11.0, 11.5, Rr + 0.3, 0, 0)
    # ceruk lengkung buta dan jendela pada tiap sisi: tujuh ceruk gelap tipis di bidang sisi
    n = 8
    rot = math.pi / 8
    side = 2 * Rr * math.sin(math.pi / n)
    ap = Rr * math.cos(math.pi / n)
    for k in range(n):
        a = 2 * math.pi * k / n + 2 * rot - math.pi / 8 * 0   # arah normal sisi k
        ang = math.pi * 2 * k / n
        for j in range(-3, 4):
            off = j * side / 7.5
            cx = (ap + 0.05) * math.cos(ang) - off * math.sin(ang)
            cy = (ap + 0.05) * math.sin(ang) + off * math.cos(ang)
            cube(bm, cx, cy, 5.0, 0.12, 1.6, 4.6 if j % 2 == 0 else 3.4, 3, ang)
    # drum: lingkaran R 15 setinggi 11,5 -> 20 dengan 16 jendela, kubah emas di atasnya
    cyl(bm, 0, 0, 11.5 + 4.2, 15.0, 8.4, 0, 32)
    for k in range(16):
        a = 2 * math.pi * k / 16
        cube(bm, 15.05 * math.cos(a), 15.05 * math.sin(a), 11.5 + 4.6, 0.2, 1.5, 4.0, 3, a)
    cyl(bm, 0, 0, 20.1, 15.4, 0.4, 1, 32)
    dome(bm, 0, 0, 20.3, 14.5, 2, sz=1.0, seg=40, rings=16)
    # puncak: tiang dan bulan sabit sederhana (cincin tipis)
    cyl(bm, 0, 0, 36.8, 0.18, 3.5, 2, 8, 0.05)
    # batu Shakhrah di tengah (bukit kecil)
    res = bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=8, radius=1.0, matrix=Matrix.Translation((0, 0, 1.0)) @ Matrix.Diagonal((8.0, 6.5, 2.0, 1.0)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = 5
    # lingkaran dua belas tiang dan empat tiang besar dalam
    for k in range(12):
        a = 2 * math.pi * (k + 0.5) / 12
        cyl(bm, 12.5 * math.cos(a), 12.5 * math.sin(a), 6.0, 0.55, 10.0, 0, 12)
    for k in range(4):
        a = 2 * math.pi * k / 4 + math.pi / 4
        cube(bm, 12.5 * math.cos(a), 12.5 * math.sin(a), 6.0, 2.2, 2.2, 10.0, 0, a)
    # atap pendek ambulatori (segi delapan miring) dari dinding luar ke drum
    prism8(bm, 11.5, 11.8, Rr - 1.0, 2)
    me = bpy.data.meshes.new("RockDome")
    bm.to_mesh(me)
    bm.free()
    for m in (stone, tile, gold, dark, floor, rock):
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("RockDome", me)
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
