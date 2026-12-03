"""Set alat bedah interpretatif untuk interlude az-Zahrawi (T4.9).

Lima alat di atas nampan kayu: pisau bedah (scalpel), penjepit (forceps), besi kauter (cautery), sonde (probe), kait (hook).
Bentuk SEDERHANA dan ILUSTRATIF: at-Tasrif memuat sekitar 200 alat (CONTENT.md, VERIFICATION V-17), tetapi model ini bukan salinan
gambar manuskrip tertentu dan tidak menyatakan dimensi asli. Tanpa tulisan. Satuan: 1 unit = 1 m, tetapi model diperbesar sekitar
lima kali agar enak dilihat (tidak berskala asli). Tiap alat adalah satu objek bernama (Scalpel, Forceps, Cautery, Probe, Hook, Tray).
Dijalankan di Blender: exec(open(path).read()); build_set(export_path).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.5, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def rod(bm, a, b, r0, r1, seg=14, cap=True):
    """Silinder meruncing dari titik a (jari-jari r0) ke b (r1)."""
    a, b = Vector(a), Vector(b)
    d = b - a
    L = d.length
    z = d.normalized()
    ref = Vector((0, 0, 1)) if abs(z.z) < 0.9 else Vector((1, 0, 0))
    x = z.cross(ref).normalized()
    y = z.cross(x)
    rings = []
    for p, r in ((a, r0), (b, r1)):
        rings.append([bm.verts.new(p + (x * math.cos(2 * math.pi * i / seg) + y * math.sin(2 * math.pi * i / seg)) * r) for i in range(seg)])
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((rings[0][i], rings[0][j], rings[1][j], rings[1][i]))
    if cap:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[1])

def slab(bm, a, b, w, t):
    """Pelat pipih dari a ke b, lebar w (arah x), tebal t (arah z), ujung b meruncing ke titik."""
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized()
    side = d.cross(Vector((0, 0, 1))).normalized() * (w / 2)
    up = Vector((0, 0, t / 2))
    v = [bm.verts.new(a - side - up), bm.verts.new(a + side - up), bm.verts.new(a + side + up), bm.verts.new(a - side + up)]
    tip = bm.verts.new(b)
    bm.faces.new(v)
    for i in range(4):
        bm.faces.new((v[i], v[(i + 1) % 4], tip))

def box(bm, c, s):
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(c) @ Matrix.Diagonal((s[0], s[1], s[2], 1.0)))

def make(name, builder, materials, scene):
    bm = bmesh.new()
    builder(bm)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in materials:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob

def build_set(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name in ("Scalpel", "Forceps", "Cautery", "Probe", "Hook", "Tray") or o.name.startswith(("Scalpel.", "Forceps.", "Cautery.", "Probe.", "Hook.", "Tray.")):
            bpy.data.objects.remove(o, do_unlink=True)
    steel = mat("AlatBaja", (0.62, 0.63, 0.65), 0.3, 0.9)
    brass = mat("AlatKuningan", (0.78, 0.58, 0.22), 0.35, 0.9)
    iron = mat("AlatBesi", (0.25, 0.24, 0.24), 0.55, 0.8)
    wood = mat("AlatKayu", (0.42, 0.28, 0.16), 0.75, 0.0)
    cloth = mat("AlatKain", (0.55, 0.12, 0.1), 0.95, 0.0)
    X = [-0.95, -0.47, 0.0, 0.47, 0.95]  # jalur tiap alat melintang nampan

    def tray(bm):
        box(bm, (0, 0, -0.03), (2.6, 1.6, 0.06))
        for sx in (-1, 1):
            box(bm, (sx * 1.3, 0, 0.02), (0.06, 1.6, 0.1))
        for sy in (-1, 1):
            box(bm, (0, sy * 0.8, 0.02), (2.6, 0.06, 0.1))
    make("Tray", tray, [wood], scene)

    def scalpel(bm):
        x = X[0]
        rod(bm, (x, -0.7, 0.03), (x, 0.0, 0.03), 0.028, 0.02)
        rod(bm, (x, 0.0, 0.03), (x, 0.08, 0.03), 0.02, 0.012)
        slab(bm, (x, 0.08, 0.03), (x, 0.52, 0.03), 0.07, 0.012)
    make("Scalpel", scalpel, [brass], scene)
    ob = bpy.data.objects["Scalpel"]
    # bilah berbahan baja: satu mesh, dua bahan lewat indeks per muka
    me = ob.data
    me.materials.append(steel)
    for p in me.polygons:
        cz = sum((me.vertices[i].co.y for i in p.vertices)) / len(p.vertices)
        p.material_index = 1 if cz > 0.09 else 0

    def forceps(bm):
        x = X[1]
        for s in (-1, 1):
            a = (x + s * 0.02, -0.7, 0.03)
            b = (x - s * 0.035, 0.1, 0.03)
            c = (x + s * 0.01, 0.55, 0.03)
            rod(bm, a, b, 0.017, 0.015, 10)
            rod(bm, b, c, 0.015, 0.012, 10)
        rod(bm, (x, 0.1, 0.0), (x, 0.1, 0.07), 0.03, 0.03, 12)  # sumbu engsel
        for s in (-1, 1):
            box(bm, (x + s * 0.012, 0.57, 0.03), (0.03, 0.09, 0.025))  # ujung penjepit
    make("Forceps", forceps, [steel], scene)

    def cautery(bm):
        x = X[2]
        rod(bm, (x, -0.72, 0.04), (x, -0.2, 0.04), 0.035, 0.03)           # gagang kayu
        rod(bm, (x, -0.2, 0.04), (x, 0.5, 0.04), 0.014, 0.014)            # batang besi
        rod(bm, (x, 0.5, 0.04), (x, 0.62, 0.04), 0.016, 0.05, 16)          # kepala melebar
        rod(bm, (x, 0.62, 0.04), (x, 0.66, 0.04), 0.05, 0.04, 16)
    ob = make("Cautery", cautery, [iron, wood], scene)
    for p in ob.data.polygons:
        p.material_index = 1 if sum(ob.data.vertices[i].co.y for i in p.vertices) / len(p.vertices) < -0.19 else 0

    def probe(bm):
        x = X[3]
        rod(bm, (x, -0.66, 0.03), (x, -0.2, 0.03), 0.026, 0.02)
        rod(bm, (x, -0.2, 0.03), (x, 0.5, 0.03), 0.01, 0.008)
        bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.022, matrix=Matrix.Translation((x, 0.52, 0.03)))
    make("Probe", probe, [brass], scene)

    def hook(bm):
        x = X[4]
        rod(bm, (x, -0.7, 0.03), (x, -0.15, 0.03), 0.026, 0.018)
        rod(bm, (x, -0.15, 0.03), (x, 0.3, 0.03), 0.011, 0.011)
        # lengkung kait: seperempat lingkaran di ujung
        R = 0.13
        n = 10
        pts = [(x + R * (1 - math.cos(math.pi * 0.85 * k / n)), 0.3 + R * math.sin(math.pi * 0.85 * k / n), 0.03) for k in range(n + 1)]
        for k in range(n):
            rod(bm, pts[k], pts[k + 1], 0.011 - 0.0006 * k, 0.011 - 0.0006 * (k + 1), 8, cap=False)
    make("Hook", hook, [steel], scene)

    objs = [bpy.data.objects[n] for n in ("Tray", "Scalpel", "Forceps", "Cautery", "Probe", "Hook")]
    for o in objs:
        for p in o.data.polygons:
            p.use_smooth = o.name != "Tray"
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs)
    print("segitiga:", tris)
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return objs
