"""LOD dunia Cordoba/Granada (T4.6): bangun ulang mihrab, pelataran singa, dan taman, lalu ekspor LOD0..LOD2 per model.

LOD1 dan LOD2 didesimasi (collapse) dari LOD0; warna bahan dipertahankan karena belum ada UV/tekstur (T4.7). Tidak ada bake di sini.
Pemakaian di Blender: exec(open(path).read()); run(outdir)
"""
import os
import bpy

ROOT = "D:/Coding/Web/jejak-peradaban/tools/blender/"
RATIOS = (1.0, 0.35, 0.1)

def _tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)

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
        bpy.ops.export_scene.gltf(filepath=p, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        out[i] = _tris(c)
        bpy.data.objects.remove(c, do_unlink=True)
    print(base, "segitiga LOD:", out)

def run(outdir):
    os.makedirs(outdir, exist_ok=True)
    # tiap skrip di namespace sendiri: nama pembantu (mat, cube, lathe) bentrok bila digabung
    for f, fn, base in (("mihrab.py", "build_mihrab", "mihrab"), ("lion_court.py", "build_court", "lion_court"), ("garden.py", "build_garden", "garden")):
        ns = {"__name__": "mod_" + base}
        exec(open(ROOT + f, encoding="utf-8").read(), ns)
        export_lods(ns[fn](), base, outdir)
