"""Objek interlude (T7.4): kamera obscura Ibnu al-Haytham, jam air al-Jazari (versi abstrak), kompas laut. ILUSTRATIF.

Aturan: TANPA tulisan, kaligrafi, atau sosok manusia/hewan. Jam al-Jazari aslinya berbentuk gajah dengan sosok manusia (V-20); bentuk itu TIDAK
ditiru: model hanya menampilkan mekanisme airnya (tangki, mangkuk tenggelam, pelampung, katrol, menara berkubah). Satuan: 1 unit = 1 dm. z naik.
Setiap objek punya simpul bernama untuk anotasi. Dijalankan: exec(open(path).read(), ns); ns["build_obscura"](p); ns["build_jazari"](p); ns["build_compass"](p).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.6, metal=0.0, emit=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0, rotx=0.0, roty=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Rotation(roty, 4, "Y") @ Matrix.Rotation(rotx, 4, "X") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, cx, cy, cz, r, h, mi, seg=16, r2=None, rotx=0.0, roty=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(roty, 4, "Y") @ Matrix.Rotation(rotx, 4, "X")
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=m)
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def line(bm, a, b, r, mi):
    a, b = Vector(a), Vector(b)
    d = b - a
    rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r, depth=d.length, matrix=Matrix.Translation((a + b) / 2) @ rot)
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def part(name, mats, build):
    """Bangun satu simpul bernama dari fungsi build(bm) dan kembalikan objeknya."""
    bm = bmesh.new()
    build(bm)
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
    return ob

def export(parent_name, objs, export_path):
    root = bpy.data.objects.new(parent_name, None)
    bpy.context.scene.collection.objects.link(root)
    for o in objs:
        o.parent = root
    tris = sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons)
    print(parent_name, "segitiga:", tris, "simpul:", [o.name for o in objs])
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        for o in [root] + objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = root
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return root

def _clear(names):
    for o in list(bpy.data.objects):
        if o.name.split(".")[0] in names or o.name.startswith("Obs") or o.name.startswith("Jz") or o.name.startswith("Kp"):
            bpy.data.objects.remove(o, do_unlink=True)

def build_obscura(export_path=None):
    """Kamera obscura: ruang gelap berlubang jarum di dinding depan, layar di dinding belakang dengan bayangan terbalik, sinar menyilang di lubang."""
    _clear(())
    wood = mat("ObsKayu", (0.45, 0.3, 0.18), 0.8)
    dark = mat("ObsGelap", (0.04, 0.035, 0.03), 0.9)
    screen = mat("ObsLayar", (0.9, 0.88, 0.8), 0.9)
    glow = mat("ObsCahaya", (1.0, 0.85, 0.4), 0.5, 0.0, 2.0)
    ray = mat("ObsSinar", (1.0, 0.9, 0.5), 0.3, 0.0, 1.5)
    shape = mat("ObsBenda", (0.7, 0.35, 0.2), 0.7)
    def room(bm):
        # ruang 12 x 8 x 6 dm; dinding depan (x=-6) berlubang di tengah; sisi atas terbuka agar isi terlihat
        cube(bm, 0, 0, -0.2, 14, 10, 0.4, 0)
        cube(bm, 6.1, 0, 3.0, 0.3, 8, 6, 0)           # belakang
        cube(bm, 0, 4.1, 3.0, 12.4, 0.3, 6, 0)        # sisi
        cube(bm, 0, -4.1, 3.0, 12.4, 0.3, 6, 0)
        cube(bm, -6.1, 0, 4.9, 0.3, 8, 2.4, 0)        # depan atas lubang
        cube(bm, -6.1, 0, 1.0, 0.3, 8, 2.0, 0)        # depan bawah lubang
        cube(bm, -6.1, 2.9, 3.0, 0.3, 2.2, 1.8, 0)
        cube(bm, -6.1, -2.9, 3.0, 0.3, 2.2, 1.8, 0)
    def scr(bm):
        cube(bm, 5.9, 0, 3.0, 0.1, 6.0, 4.4, 0)
    def pinhole(bm):
        cyl(bm, -6.1, 0, 3.0, 0.2, 0.34, 1, 12, roty=math.pi / 2)
    def obj(bm):
        # benda di luar: menara tegak sederhana (balok bertumpuk dengan atap segitiga) dan nyala lilin diwakili bola kecil
        cube(bm, -20, 0, 1.2, 1.4, 1.4, 2.4, 0)
        cube(bm, -20, 0, 3.0, 1.0, 1.0, 1.2, 0)
        cube(bm, -20, 0, 4.0, 0.6, 0.6, 0.8, 0)
    def image(bm):
        # bayangan terbalik di layar: bentuk sama dibalik atas-bawah dan kiri-kanan
        cube(bm, 5.85, 0, 4.2 - 0.0, 0.08, 1.4, 2.4, 0)
        cube(bm, 5.85, 0, 2.4, 0.08, 1.0, 1.2, 0)
        cube(bm, 5.85, 0, 1.6, 0.08, 0.6, 0.8, 0)
    def rays(bm):
        for (zt, zb) in ((5.0, 1.6), (2.4, 4.5), (3.6, 2.4)):
            line(bm, (-20, 0, zt), (-6.1, 0, 3.0), 0.05, 0)
            line(bm, (-6.1, 0, 3.0), (5.85, 0, zb), 0.05, 0)
    objs = [part("ObsRuang", [wood, dark], room), part("ObsLayar", [screen], scr), part("ObsLubang", [dark, dark], pinhole),
            part("ObsBenda", [shape], obj), part("ObsBayangan", [screen], image), part("ObsSinar", [ray], rays)]
    objs[2].data.materials.clear(); objs[2].data.materials.append(dark); objs[2].data.materials.append(dark)
    return export("Obscura", objs, export_path)

def build_jazari(export_path=None):
    """Jam air (versi abstrak): tangki atas, mangkuk berlubang yang tenggelam, pelampung, tali dan katrol, serta menara berkubah."""
    for o in list(bpy.data.objects):
        if o.name.startswith(("Obs", "Jz", "Kp", "Obscura", "JamAir", "Kompas")):
            bpy.data.objects.remove(o, do_unlink=True)
    brass = mat("JzKuningan", (0.78, 0.55, 0.22), 0.3, 0.9)
    wood = mat("JzKayu", (0.4, 0.27, 0.15), 0.75)
    water = mat("JzAir", (0.2, 0.5, 0.58), 0.05)
    blue = mat("JzBiru", (0.08, 0.3, 0.5), 0.4)
    def tower(bm):
        cyl(bm, 0, 0, 0.3, 4.0, 0.6, 1, 16)
        cyl(bm, 0, 0, 7.0, 3.2, 13.0, 1, 16)
        cyl(bm, 0, 0, 13.8, 3.8, 0.6, 0, 16)
        res = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=10, radius=1.0, matrix=Matrix.Translation((0, 0, 13.8)) @ Matrix.Diagonal((3.6, 3.6, 3.6, 1.0)))
        low = [v for v in res["verts"] if v.co.z < 13.8 - 1e-4]
        bmesh.ops.delete(bm, geom=low, context="VERTS")
        for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
            f.material_index = 2
        cyl(bm, 0, 0, 18.4, 0.15, 2.0, 0, 8)
    def tank(bm):
        cyl(bm, 5.5, 0, 12.0, 2.4, 4.0, 1, 20)
        cyl(bm, 5.5, 0, 13.0, 2.2, 1.9, 2, 20)
    def bowl(bm):
        # mangkuk berlubang di dalam tangki bawah, sebagai silinder rendah
        cyl(bm, 5.5, 0, 5.0, 1.6, 1.4, 0, 18)
        cyl(bm, 5.5, 0, 5.8, 1.1, 0.2, 2, 18)
    def lower(bm):
        cyl(bm, 5.5, 0, 4.0, 2.2, 8.0, 1, 20)
        cyl(bm, 5.5, 0, 6.2, 2.0, 3.6, 2, 20)
    def float_(bm):
        cyl(bm, 5.5, 0, 7.4, 0.9, 0.5, 0, 12)
        line(bm, (5.5, 0, 7.6), (5.5, 0, 12.4), 0.06, 1)
    def pulley(bm):
        cyl(bm, 1.5, 0, 14.0, 0.7, 0.3, 0, 16, roty=math.pi / 2)
        cyl(bm, 3.8, 0, 12.4, 0.5, 0.3, 0, 16, roty=math.pi / 2)
        line(bm, (5.5, 0, 12.4), (3.8, 0, 12.9), 0.05, 1)
        line(bm, (3.8, 0, 12.9), (1.5, 0, 14.7), 0.05, 1)
        line(bm, (1.5, 0, 14.7), (0.6, 0, 8.5), 0.05, 1)
    def base(bm):
        cube(bm, 2.5, 0, -0.3, 16, 9, 0.6, 1)
    objs = [part("JzMenara", [brass, wood, blue], tower), part("JzTangki", [wood, brass, water], tank), part("JzMangkuk", [brass, wood, water], bowl),
            part("JzBawah", [wood, brass, water], lower), part("JzPelampung", [brass, wood], float_), part("JzKatrol", [brass, wood], pulley), part("JzAlas", [wood], base)]
    return export("JamAir", objs, export_path)

def build_compass(export_path=None):
    """Kompas laut: kotak kayu, mangkuk kaca, kartu mawar angin 32 arah berupa garis (tanpa huruf), jarum magnet mengapung."""
    for o in list(bpy.data.objects):
        if o.name.startswith(("Obs", "Jz", "Kp", "Obscura", "JamAir", "Kompas")):
            bpy.data.objects.remove(o, do_unlink=True)
    wood = mat("KpKayu", (0.4, 0.27, 0.15), 0.75)
    brass = mat("KpKuningan", (0.78, 0.55, 0.22), 0.3, 0.9)
    card = mat("KpKartu", (0.92, 0.9, 0.8), 0.9)
    red = mat("KpMerah", (0.75, 0.12, 0.1), 0.5)
    iron = mat("KpBesi", (0.25, 0.25, 0.28), 0.4, 0.9)
    glass = mat("KpKaca", (0.8, 0.9, 0.95), 0.05)
    def box(bm):
        cube(bm, 0, 0, 0.5, 11, 11, 1.0, 0)
        cyl(bm, 0, 0, 1.2, 4.4, 0.6, 1, 32)
    def rose(bm):
        cyl(bm, 0, 0, 1.55, 4.0, 0.08, 0, 48)
        for k in range(32):
            a = 2 * math.pi * k / 32
            r0 = 2.2 if k % 4 else 1.6
            line(bm, (r0 * math.cos(a), r0 * math.sin(a), 1.62), (3.9 * math.cos(a), 3.9 * math.sin(a), 1.62), 0.025 if k % 4 else 0.05, 1)
        cyl(bm, 0, 0, 1.6, 0.3, 0.1, 1, 12)
    def needle(bm):
        cube(bm, 0.0, 1.6, 1.75, 0.18, 3.2, 0.05, 0)
        cube(bm, 0.0, -1.6, 1.75, 0.18, 3.2, 0.05, 1)
        cyl(bm, 0, 0, 1.7, 0.2, 0.2, 0, 10)
    def lid(bm):
        res = bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=8, radius=1.0, matrix=Matrix.Translation((0, 0, 1.55)) @ Matrix.Diagonal((4.2, 4.2, 0.9, 1.0)))
        low = [v for v in res["verts"] if v.co.z < 1.55 - 1e-4]
        bmesh.ops.delete(bm, geom=low, context="VERTS")
        for f in {f for v in res["verts"] if v.is_valid for f in v.link_faces}:
            f.material_index = 0
    objs = [part("KpKotak", [wood, brass], box), part("KpMawar", [card, brass], rose), part("KpJarum", [iron, red], needle), part("KpKaca", [glass], lid)]
    return export("Kompas", objs, export_path)

def build_paper(export_path=None):
    """Lembar naskah berhias (T13.4): tumpukan kertas, bingkai geometris, panel tengah dengan roset bintang, qalam dan wadah tinta. TANPA sosok, tulisan, atau kaligrafi.
    Miniatur Persia dan Mughal asli sering memuat sosok; bentuk itu sengaja TIDAK ditiru."""
    for o in list(bpy.data.objects):
        if o.name.startswith(("Obs", "Jz", "Kp", "Pp", "Naskah")):
            bpy.data.objects.remove(o, do_unlink=True)
    paper = mat("PpKertas", (0.9, 0.84, 0.68), 0.95)
    edge = mat("PpTepi", (0.78, 0.68, 0.5), 0.95)
    gold = mat("PpEmas", (0.82, 0.62, 0.2), 0.3, 0.8)
    blue = mat("PpBiru", (0.1, 0.25, 0.5), 0.6)
    red = mat("PpMerah", (0.6, 0.15, 0.1), 0.6)
    wood = mat("PpKayu", (0.35, 0.22, 0.12), 0.7)
    black = mat("PpTinta", (0.03, 0.03, 0.04), 0.3)
    def stack(bm):
        for i in range(7):
            cube(bm, 0.12 * (i % 3 - 1), 0.1 * (i % 2), 0.06 + i * 0.12, 14.0, 20.0, 0.1, 0 if i % 2 else 1, 0.03 * (i - 3))
    def border(bm):
        z = 0.95
        cube(bm, 0, 0, z, 13.0, 19.0, 0.04, 2)
        cube(bm, 0, 0, z + 0.02, 12.2, 18.2, 0.04, 3)
        cube(bm, 0, 0, z + 0.04, 11.4, 17.4, 0.04, 2)
        for sx in (-1, 1):
            for sy in (-1, 1):
                cyl(bm, sx * 5.6, sy * 8.6, z + 0.1, 0.9, 0.08, 3, 8)
                cyl(bm, sx * 5.6, sy * 8.6, z + 0.14, 0.45, 0.08, 2, 8)
    def panel(bm):
        z = 1.05
        cube(bm, 0, 0, z, 9.6, 15.6, 0.03, 0)
        for k in range(8):
            a = math.pi * k / 8
            line(bm, (-3.0 * math.cos(a), -3.0 * math.sin(a), z + 0.04), (3.0 * math.cos(a), 3.0 * math.sin(a), z + 0.04), 0.05, 2)
        cyl(bm, 0, 0, z + 0.05, 0.6, 0.06, 3, 8)
        for sy in (-1, 1):
            for k in range(5):
                cyl(bm, (k - 2) * 1.6, sy * 6.3, z + 0.03, 0.3, 0.05, 3 if k % 2 else 2, 6)
    def pen(bm):
        cyl(bm, 11.5, -4.0, 0.3, 1.5, 0.6, 3, 16)
        cyl(bm, 11.5, -4.0, 0.62, 1.1, 0.05, 4, 16)
        line(bm, (9.0, 3.0, 0.2), (13.0, -2.0, 0.5), 0.14, 3)
    objs = [part("PpTumpukan", [paper, edge], stack), part("PpBingkai", [paper, edge, blue, gold], border), part("PpPanel", [paper, edge, blue, gold], panel), part("PpPena", [wood, red, gold, black, black], pen)]
    return export("Naskah", objs, export_path)
