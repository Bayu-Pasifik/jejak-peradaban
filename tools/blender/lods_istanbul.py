"""LOD dunia Istanbul (T5.5): bangun ulang Hagia Sophia, Sulaymaniyah, dan lanskap; bake AO ke warna titik; ekspor LOD0..LOD2.

Sama dengan lods_cordoba.py: model belum ber-UV, jadi AO dibake per titik (atribut sudut) dan keluar sebagai COLOR_0. LOD1 dan LOD2
didesimasi (1,0 / 0,35 / 0,1). Pemakaian di Blender: exec(open(path).read()); run(outdir)
"""
import os
import bmesh
import bpy

ROOT = "D:/Coding/Web/jejak-peradaban/tools/blender/"
RATIOS = (1.0, 0.35, 0.1)
# (berkas, fungsi, nama keluaran, jarak AO m, tepi maks densify atau None)
MODELS = (("hagia_sophia.py", "build_hagia", "hagia", 8.0, 5.0), ("sulaymaniyah.py", "build_sulay", "sulay", 8.0, 5.0), ("istanbul_land.py", "build_land", "istanbul_land", 25.0, None))

def _tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)

def densify(ob, max_edge):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    for _ in range(3):
        long_edges = [e for e in bm.edges if e.calc_length() > max_edge]
        if not long_edges:
            break
        bmesh.ops.subdivide_edges(bm, edges=long_edges, cuts=1, use_grid_fill=True)
    bm.to_mesh(ob.data)
    bm.free()

def bake_ao(ob, dist, samples=32):
    scene = bpy.context.scene
    for other in list(bpy.data.objects):
        if other is not ob:
            other.hide_set(True)
            other.hide_render = True
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    try:
        scene.cycles.device = "GPU"
    except Exception:
        pass
    if scene.world is None:
        scene.world = bpy.data.worlds.new("W")
    scene.world.light_settings.distance = dist
    for n in [a.name for a in ob.data.color_attributes]:
        ob.data.color_attributes.remove(ob.data.color_attributes[n])
    ca = ob.data.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
    ob.data.color_attributes.active_color = ca
    bpy.ops.object.select_all(action="DESELECT")
    ob.hide_set(False)
    ob.hide_render = False
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
    for other in bpy.data.objects:
        other.hide_set(False)
        other.hide_render = False

def export_lods(ob, base, outdir):
    out = {}
    for i, r in enumerate(RATIOS):
        c = ob.copy()
        c.data = ob.data.copy()
        c.name = f"{base}_LOD{i}"
        bpy.context.scene.collection.objects.link(c)
        bpy.ops.object.select_all(action="DESELECT")
        c.select_set(True)
        bpy.context.view_layer.objects.active = c
        if r < 1.0:
            m = c.modifiers.new("dec", "DECIMATE")
            m.ratio = r
            bpy.ops.object.modifier_apply(modifier="dec")
        p = os.path.join(outdir, f"{base}_LOD{i}.glb")
        bpy.ops.export_scene.gltf(filepath=p, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False, export_vertex_color="ACTIVE")
        out[i] = _tris(c)
        bpy.data.objects.remove(c, do_unlink=True)
    print(base, "segitiga LOD:", out)

# dunia 0 dan 9 (T6.9): Makkah, masjid awal Madinah, Demak, Nusantara
MODELS_P6 = (("makkah.py", "build_makkah", "makkah", 30.0, None), ("nabawi_early.py", "build_nabawi", "nabawi", 6.0, 3.0), ("demak.py", "build_demak", "demak", 8.0, 4.0), ("nusantara_land.py", "build_nusantara", "nusantara", 25.0, None))

def run(outdir, models=None):
    os.makedirs(outdir, exist_ok=True)
    for f, fn, base, dist, edge in (models or MODELS):
        for o in list(bpy.data.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        ns = {"__name__": "mod_" + base}
        exec(open(ROOT + f, encoding="utf-8").read(), ns)
        ob = ns[fn]()
        if edge:
            densify(ob, edge)
        bake_ao(ob, dist)
        export_lods(ob, base, outdir)
