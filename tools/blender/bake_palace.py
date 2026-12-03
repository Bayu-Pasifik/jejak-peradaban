"""Bake dan LOD hero Istana Kubah Hijau (T3.6).

Dari SRC poligon tinggi (IstanaHero_SRC) ke LOD0 ber-UV: bake albedo (warna saja), normal tangent, dan AO.
AO dicampur ke albedo (cahaya terpanggang) agar cukup satu tekstur warna + satu normal. LOD1..LOD3 didesimasi dari LOD0 dan
berbagi dua tekstur yang sama. Curvature tidak dibake: Blender tidak punya bake curvature langsung.

Pemakaian di Blender (bertahap, tiap langkah bisa lama):
  exec(open(path).read()); make_lod0(); bake_all(size=2048); make_lods(); export_all(dir)
"""
import os
import bpy
import numpy as np

SRC = "IstanaHero_SRC"
LOD_TRIS = [60000, 15000, 4000, 1000]  # target segitiga per LOD (perkiraan)

def _obj(name):
    return bpy.data.objects[name]

def _select_only(ob):
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob

def make_lod0():
    src = _obj(SRC)
    for n in ("IstanaHero_LOD0", "IstanaHero_LOD1", "IstanaHero_LOD2", "IstanaHero_LOD3"):
        if n in bpy.data.objects:
            bpy.data.objects.remove(bpy.data.objects[n], do_unlink=True)
    lod0 = src.copy()
    lod0.data = src.data.copy()
    lod0.name = "IstanaHero_LOD0"
    src.users_collection[0].objects.link(lod0)
    mod = lod0.modifiers.new("dec", "DECIMATE")
    mod.ratio = LOD_TRIS[0] / sum(len(p.vertices) - 2 for p in src.data.polygons)
    _select_only(lod0)
    bpy.ops.object.modifier_apply(modifier="dec")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004)
    bpy.ops.object.mode_set(mode="OBJECT")
    print("LOD0 segitiga:", sum(len(p.vertices) - 2 for p in lod0.data.polygons), "UV:", [u.name for u in lod0.data.uv_layers])
    return lod0

def _bake_material(ob, img):
    """Beri LOD0 satu material yang memuat node gambar aktif sebagai target bake."""
    mat = bpy.data.materials.get("BakeTarget") or bpy.data.materials.new("BakeTarget")
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        if n.type == "TEX_IMAGE":
            nt.nodes.remove(n)
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image = img
    nt.nodes.active = node
    ob.data.materials.clear()
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.material_index = 0
    return mat

def bake_all(size=2048, cage=3.4, samples_ao=32):
    scene = bpy.context.scene
    # daftar enum engine under-report (hanya EEVEE); isi langsung dan baca pesan galat bila gagal
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples_ao
    try:
        scene.cycles.device = "GPU"
    except Exception:
        pass
    src = _obj(SRC)
    lod0 = _obj("IstanaHero_LOD0")
    lod0.hide_set(False)
    src.hide_set(False)
    out = {}
    for kind in ("albedo", "normal", "ao"):
        nm = f"Istana_{kind}"
        if nm in bpy.data.images:
            bpy.data.images.remove(bpy.data.images[nm])
        img = bpy.data.images.new(nm, size, size, alpha=False, float_buffer=False)
        img.colorspace_settings.name = "Non-Color" if kind in ("normal", "ao") else "sRGB"
        out[kind] = img
    # simpan material LOD0 asli untuk albedo: bake butuh target gambar; albedo diambil dari SRC (warna materialnya)
    src_mats = [m for m in src.data.materials]
    for kind, bake_type, kw in (("albedo", "DIFFUSE", dict(pass_filter={"COLOR"})), ("normal", "NORMAL", {}), ("ao", "AO", {})):
        _bake_material(lod0, out[kind])
        bpy.ops.object.select_all(action="DESELECT")
        src.select_set(True)
        lod0.select_set(True)
        bpy.context.view_layer.objects.active = lod0
        bpy.ops.object.bake(type=bake_type, use_selected_to_active=True, cage_extrusion=cage, max_ray_distance=cage * 2, margin=16, margin_type="EXTEND", target="IMAGE_TEXTURES", **kw)
        print("bake selesai:", kind)
    return out

def compose(size=2048, ao_strength=0.75):
    """Albedo * AO (kekuatan ao_strength) menjadi tekstur warna akhir."""
    alb = bpy.data.images["Istana_albedo"]
    ao = bpy.data.images["Istana_ao"]
    a = np.empty(size * size * 4, dtype=np.float32)
    o = np.empty(size * size * 4, dtype=np.float32)
    alb.pixels.foreach_get(a)
    ao.pixels.foreach_get(o)
    a = a.reshape(-1, 4)
    o = o.reshape(-1, 4)
    k = (1.0 - ao_strength) + ao_strength * o[:, :1]
    a[:, :3] = a[:, :3] * k
    a[:, 3] = 1.0
    final = bpy.data.images.get("Istana_basecolor") or bpy.data.images.new("Istana_basecolor", size, size, alpha=False)
    final.colorspace_settings.name = "sRGB"
    final.pixels.foreach_set(a.reshape(-1))
    final.update()
    return final

def make_lods():
    lod0 = _obj("IstanaHero_LOD0")
    base_tris = sum(len(p.vertices) - 2 for p in lod0.data.polygons)
    names = ["IstanaHero_LOD0"]
    for i in (1, 2, 3):
        ob = lod0.copy()
        ob.data = lod0.data.copy()
        ob.name = f"IstanaHero_LOD{i}"
        lod0.users_collection[0].objects.link(ob)
        mod = ob.modifiers.new("dec", "DECIMATE")
        mod.ratio = LOD_TRIS[i] / base_tris
        _select_only(ob)
        bpy.ops.object.modifier_apply(modifier="dec")
        ob.data.validate(clean_customdata=True)
        names.append(ob.name)
        print(ob.name, "segitiga:", sum(len(p.vertices) - 2 for p in ob.data.polygons))
    return names

def finish_material(basecolor, normal):
    """Material PBR akhir untuk ekspor glTF: warna terpanggang + normal map."""
    mat = bpy.data.materials.get("IstanaPBR") or bpy.data.materials.new("IstanaPBR")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.85
    tc = nt.nodes.new("ShaderNodeTexImage")
    tc.image = basecolor
    tn = nt.nodes.new("ShaderNodeTexImage")
    tn.image = normal
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tc.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

def export_all(outdir):
    os.makedirs(outdir, exist_ok=True)
    mat = finish_material(bpy.data.images["Istana_basecolor"], bpy.data.images["Istana_normal"])
    for i in range(4):
        ob = _obj(f"IstanaHero_LOD{i}")
        ob.data.materials.clear()
        ob.data.materials.append(mat)
        ob.data.validate(clean_customdata=True)
        for p in ob.data.polygons:
            p.material_index = 0
            p.use_smooth = True
        _select_only(ob)
        path = os.path.join(outdir, f"palace_LOD{i}.glb")
        bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_apply=False, export_yup=True, export_cameras=False, export_lights=False, export_image_format="AUTO")
        print("diekspor:", path)
