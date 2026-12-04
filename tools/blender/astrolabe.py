"""Astrolab planisfer (T5.8), model prosedural ILUSTRATIF untuk interlude dunia Istanbul.

Isi: mater (cakram dasar dengan tepi tebal), lempeng lintang (tympan) dengan lingkaran konsentris tipis, rete (cincin ekliptika
dan penunjuk bintang berupa duri), alidade (penggaris berputar), kursi dan cincin gantung (throne dan ring), baut pusat.
Tanda derajat di tepi hanya garis kecil; TIDAK ada tulisan atau kaligrafi. Satuan: 1 unit = 1 dm (diameter 2.4).
Dijalankan di Blender: exec(open(path).read()); build_astrolabe(export_path).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.35, metal=1.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def put(bm, res, mi):
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def disc(bm, r, h, z, mi, seg=96):
    put(bm, bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h, matrix=Matrix.Translation((0, 0, z))), mi)

def ring(bm, r_out, r_in, h, z, mi, seg=96):
    for k in range(seg):
        a0, a1 = 2 * math.pi * k / seg, 2 * math.pi * (k + 1) / seg
        quad = [(r_out, z - h / 2, a0), (r_out, z + h / 2, a0), (r_out, z + h / 2, a1), (r_out, z - h / 2, a1)]
        top = [(r_out, z + h / 2, a0), (r_in, z + h / 2, a0), (r_in, z + h / 2, a1), (r_out, z + h / 2, a1)]
        inner = [(r_in, z + h / 2, a0), (r_in, z - h / 2, a0), (r_in, z - h / 2, a1), (r_in, z + h / 2, a1)]
        for face in (quad, top, inner):
            vv = [bm.verts.new((r * math.cos(a), r * math.sin(a), zz)) for r, zz, a in face]
            try:
                f = bm.faces.new(vv)
                f.material_index = mi
            except ValueError:
                pass

def bar(bm, a, b, w, h, z, mi):
    d = Vector(b) - Vector(a)
    ang = math.atan2(d.y, d.x)
    c = (Vector(a) + Vector(b)) / 2
    m = Matrix.Translation((c.x, c.y, z)) @ Matrix.Rotation(ang, 4, "Z") @ Matrix.Diagonal((d.length, w, h, 1.0))
    put(bm, bmesh.ops.create_cube(bm, size=1.0, matrix=m), mi)

def build_astrolabe(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Astro"):
            bpy.data.objects.remove(o, do_unlink=True)
    brass = mat("AstroKuningan", (0.78, 0.55, 0.22), 0.3)       # 0
    dark = mat("AstroGelap", (0.35, 0.22, 0.1), 0.45)            # 1
    bm = bmesh.new()
    R = 1.2
    disc(bm, R, 0.08, 0.0, 0)                 # mater
    ring(bm, R, R - 0.14, 0.12, 0.08, 0)      # tepi tebal
    disc(bm, R - 0.16, 0.02, 0.07, 1)         # lempeng lintang (tympan)
    for r in (0.25, 0.45, 0.65, 0.85):        # lingkaran konsentris tipis
        ring(bm, r + 0.008, r - 0.008, 0.015, 0.085, 0)
    for k in range(72):                       # tanda derajat per 5 derajat
        a = math.radians(5 * k)
        r0 = R - (0.12 if k % 6 == 0 else 0.07)
        bar(bm, (r0 * math.cos(a), r0 * math.sin(a)), ((R - 0.02) * math.cos(a), (R - 0.02) * math.sin(a)), 0.012, 0.012, 0.145, 1)
    # rete: cincin ekliptika miring (diwakili cincin offset) dan 12 penunjuk bintang berupa duri
    ring(bm, 0.95, 0.9, 0.03, 0.12, 0)
    for k in range(12):
        a = 2 * math.pi * (k + 0.4) / 12
        r = 0.55 + 0.3 * ((k * 7) % 5) / 4
        bar(bm, (0.9 * math.cos(a), 0.9 * math.sin(a)), (r * math.cos(a + 0.35), r * math.sin(a + 0.35)), 0.03, 0.02, 0.13, 0)
    # alidade: penggaris berputar di atas, sedikit miring dari sumbu
    bar(bm, (-R + 0.12, -0.35 * (R - 0.12)), (R - 0.12, 0.35 * (R - 0.12)), 0.1, 0.03, 0.17, 0)
    # baut pusat dan kursi gantung
    disc(bm, 0.07, 0.12, 0.17, 1, 16)
    disc(bm, 0.12, 0.05, 0.22, 0, 24)
    bar(bm, (0, R), (0, R + 0.28), 0.18, 0.1, 0.06, 0)
    me = bpy.data.meshes.new("Astrolabe")
    bm.to_mesh(me)
    bm.free()
    for m in (brass, dark):
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Astrolabe", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    print("segitiga:", tris)
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
