"""LOD dunia Cordoba/Granada (T4.6): bangun ulang mihrab, pelataran singa, dan taman, lalu ekspor LOD0..LOD2 per model.

LOD1 dan LOD2 didesimasi (collapse) dari LOD0; warna bahan dipertahankan karena belum ada UV/tekstur (T4.7). Tidak ada bake di sini.
Pemakaian di Blender: exec(open(path).read()); run(outdir)
"""
import os
import bmesh
import bpy

ROOT = "D:/Coding/Web/jejak-peradaban/tools/blender/"
RATIOS = (1.0, 0.35, 0.1)

def _tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)

def densify(ob, max_edge=1.2):
    """Potong sisi panjang agar bake AO per-titik punya cukup titik pada bidang besar (lantai, dinding)."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    for _ in range(3):
        long_edges = [e for e in bm.edges if e.calc_length() > max_edge]
        if not long_edges:
            break
        for e in long_edges:
            if not e.is_valid:
                continue
        bmesh.ops.subdivide_edges(bm, edges=long_edges, cuts=1, use_grid_fill=True)
    bm.to_mesh(ob.data)
    bm.free()

def bake_ao(ob, samples=48, dist=3.0):
    """Bake AO ke atribut warna sudut (FLOAT_COLOR) bernama AO; diekspor sebagai COLOR_0 dan mengalikan warna dasar."""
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
    ob.data.color_attributes.render_color_index = 0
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
        if r < 1.0:
            m = c.modifiers.new("dec", "DECIMATE")
            m.ratio = r
            bpy.ops.object.select_all(action="DESELECT")
            c.select_set(True)
            bpy.context.view_layer.objects.active = c
            bpy.ops.object.modifier_apply(modifier="dec")
        bpy.ops.object.select_all(action="DESELECT")
        c.select_set(True)
        bpy.context.view_layer.objects.active = c
        p = os.path.join(outdir, f"{base}_LOD{i}.glb")
        bpy.ops.export_scene.gltf(filepath=p, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False, export_vertex_color='ACTIVE')
        out[i] = _tris(c)
        bpy.data.objects.remove(c, do_unlink=True)
    print(base, "segitiga LOD:", out)

def run(outdir):
    os.makedirs(outdir, exist_ok=True)
    # tiap skrip di namespace sendiri: nama pembantu (mat, cube, lathe) bentrok bila digabung
    for f, fn, base in (("mihrab.py", "build_mihrab", "mihrab"), ("lion_court.py", "build_court", "lion_court"), ("garden.py", "build_garden", "garden")):
        ns = {"__name__": "mod_" + base}
        exec(open(ROOT + f, encoding="utf-8").read(), ns)
        ob = ns[fn]()
        densify(ob)
        bake_ao(ob)
        export_lods(ob, base, outdir)
