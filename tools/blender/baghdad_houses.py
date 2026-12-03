"""Modul rumah dan penyebaran (T3.3), rekonstruksi interpretatif.

Tiga modul rumah bata beratap datar dengan jendela mashrabiya (kisi kayu menonjol), disebar dengan Geometry Nodes
(Distribute Points on Faces, Poisson, lalu Instance on Points dengan pilihan modul, putaran, dan skala acak).

Yang ILUSTRATIF: seluruh ukuran dan bentuk rumah, serta penyebarannya. Sumber yang ada (docs/CONTENT.md, T3.1) tidak memuat
tata jalan atau denah permukiman di dalam Kota Bundar; penyebaran hanya mengisi cincin antara dinding dalam dan pelataran
tengah tanpa jalan dan tanpa klaim sejarah. Jangan dibaca sebagai denah kota.

Dijalankan setelah baghdad_mass.build(): exec(open(path).read()); lalu build_houses(export_path=...).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

RING_IN = 300.0  # ILUSTRATIF: di luar pelataran tengah
RING_OUT = 870.0  # di dalam dinding dalam (dinding dalam ada di 940 m)
SPACING = 26.0  # jarak minimum antartitik (m)
DENSITY = 0.0006  # titik maksimum per m2 (membatasi jumlah rumah)
SEED = 7

def get_mat(name, rgb, rough=0.9):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def add_box(bm, center, size, mat_index):
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(center) @ Matrix.Diagonal((*size, 1.0)))
    faces = {f for v in res["verts"] for f in v.link_faces}
    for f in faces:
        f.material_index = mat_index

def mashrabiya(bm, cx, cy, face_dir, width=2.2, height=2.0, z0=3.0, depth=0.7, wood=2, bars=5):
    """Kisi kayu menonjol (oriel). face_dir: +1 atau -1 sepanjang sumbu Y rumah."""
    cy2 = cy + face_dir * depth / 2
    add_box(bm, (cx, cy2, z0 + height / 2), (width, depth, height), wood)  # badan
    # kisi: batang tegak dan mendatar di muka luar
    yf = cy + face_dir * (depth + 0.04)
    for i in range(bars + 1):
        x = cx - width / 2 + width * i / bars
        add_box(bm, (x, yf, z0 + height / 2), (0.07, 0.08, height + 0.1), wood)
    for j in range(bars + 1):
        z = z0 + height * j / bars
        add_box(bm, (cx, yf, z), (width + 0.1, 0.08, 0.07), wood)

def make_module(name, w, d, h, floors, courtyard, mats, coll):
    bm = bmesh.new()
    brick, plaster, wood = 0, 1, 2
    if courtyard:
        t = 1.0  # tebal dinding
        hh = h
        add_box(bm, (0, d / 2 - t / 2, hh / 2), (w, t, hh), brick)
        add_box(bm, (0, -d / 2 + t / 2, hh / 2), (w, t, hh), brick)
        add_box(bm, (w / 2 - t / 2, 0, hh / 2), (t, d - 2 * t, hh), brick)
        add_box(bm, (-w / 2 + t / 2, 0, hh / 2), (t, d - 2 * t, hh), brick)
        add_box(bm, (0, 0, 0.15), (w - 2 * t, d - 2 * t, 0.3), plaster)  # lantai halaman
        add_box(bm, (0, -d / 2 - 0.05, 1.2), (1.4, 0.15, 2.4), wood)  # pintu
        mashrabiya(bm, -w / 4, d / 2 - t, +1, z0=hh - 3.6, height=2.0)
    else:
        add_box(bm, (0, 0, h / 2), (w, d, h), brick)
        add_box(bm, (0, 0, h + 0.15), (w + 0.5, d + 0.5, 0.3), plaster)  # lantai atap menonjol
        p = 0.6  # tembok pengaman atap
        for sx, sy, sz, ox, oy in ((w + 0.5, 0.3, p, 0, (d + 0.5) / 2), (w + 0.5, 0.3, p, 0, -(d + 0.5) / 2), (0.3, d + 0.5, p, (w + 0.5) / 2, 0), (0.3, d + 0.5, p, -(w + 0.5) / 2, 0)):
            add_box(bm, (ox, oy, h + 0.3 + sz / 2), (sx, sy, sz), plaster)
        add_box(bm, (0, -d / 2 - 0.05, 1.15), (1.3, 0.15, 2.3), wood)  # pintu
        for k in range(floors):
            z = 3.0 + k * 3.2
            if z + 2.0 < h:
                mashrabiya(bm, -w / 4, -d / 2, -1, z0=z)
                if w > 9:
                    mashrabiya(bm, w / 4, -d / 2, -1, z0=z)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob

def build_gn_tree(modules, ring):
    tree = bpy.data.node_groups.new("SebarRumah", "GeometryNodeTree")
    tree.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    tree.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    n = tree.nodes
    def new(t, **kw):
        node = n.new(t)
        for k, v in kw.items():
            setattr(node, k, v)
        return node
    gin = new("NodeGroupInput")
    dist = new("GeometryNodeDistributePointsOnFaces", distribute_method="POISSON")
    dist.inputs["Distance Min"].default_value = SPACING
    dist.inputs["Density Max"].default_value = DENSITY
    dist.inputs["Seed"].default_value = SEED
    coll_info = new("GeometryNodeCollectionInfo")
    coll_info.inputs["Collection"].default_value = modules
    coll_info.inputs["Separate Children"].default_value = True
    coll_info.inputs["Reset Children"].default_value = True
    coll_info.transform_space = "RELATIVE"
    inst = new("GeometryNodeInstanceOnPoints")
    inst.inputs["Pick Instance"].default_value = True
    # indeks modul acak, putaran tegak acak (kelipatan 90 derajat menyerupai blok rumah), skala acak
    r_idx = new("FunctionNodeRandomValue", data_type="INT")
    r_idx.inputs["Min"].default_value = 0
    r_idx.inputs["Max"].default_value = len(modules.objects) - 1
    r_idx.inputs["Seed"].default_value = SEED + 1
    r_rot = new("FunctionNodeRandomValue", data_type="INT")
    r_rot.inputs["Min"].default_value = 0
    r_rot.inputs["Max"].default_value = 3
    r_rot.inputs["Seed"].default_value = SEED + 2
    mul = new("ShaderNodeMath", operation="MULTIPLY")
    mul.inputs[1].default_value = math.pi / 2
    n_rot = new("ShaderNodeCombineXYZ")
    r_sc = new("FunctionNodeRandomValue", data_type="FLOAT")
    r_sc.inputs["Min"].default_value = 0.85
    r_sc.inputs["Max"].default_value = 1.2
    r_sc.inputs["Seed"].default_value = SEED + 3
    n_sc = new("ShaderNodeCombineXYZ")
    realize = new("GeometryNodeRealizeInstances")
    gout = new("NodeGroupOutput")
    L = tree.links.new
    L(gin.outputs[0], dist.inputs["Mesh"])
    L(dist.outputs["Points"], inst.inputs["Points"])
    L(coll_info.outputs["Instances"], inst.inputs["Instance"])
    return tree, dict(gin=gin, dist=dist, coll_info=coll_info, inst=inst, r_idx=r_idx, r_rot=r_rot, mul=mul, n_rot=n_rot, r_sc=r_sc, n_sc=n_sc, realize=realize, gout=gout, link=L)

def _socket(node, name, kinds=None, out=False):
    sockets = node.outputs if out else node.inputs
    for s in sockets:
        if s.name == name and (kinds is None or s.type in kinds):
            return s
    raise KeyError(f"{node.bl_idname}: soket {name} ({kinds}) tidak ada; ada: {[ (s.name, s.type) for s in sockets]}")

def build_houses(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith(("Rumah", "SebarRumah", "CincinSebar")):
            bpy.data.objects.remove(o, do_unlink=True)
    for c in list(bpy.data.collections):
        if c.name in ("MODUL_RUMAH", "RUMAH"):
            bpy.data.collections.remove(c)
    mods = bpy.data.collections.new("MODUL_RUMAH")
    scene.collection.children.link(mods)
    out = bpy.data.collections.new("RUMAH")
    scene.collection.children.link(out)

    mats = [get_mat("BataRumah", (0.58, 0.42, 0.29)), get_mat("PlesterRumah", (0.78, 0.7, 0.55)), get_mat("KayuGelap", (0.22, 0.14, 0.09), 0.7)]
    make_module("RumahA", 9.0, 10.0, 6.4, 2, False, mats, mods)
    make_module("RumahB", 12.0, 13.0, 9.6, 3, False, mats, mods)
    make_module("RumahC", 14.0, 14.0, 6.6, 1, True, mats, mods)
    # modul tidak ikut diekspor
    mods.hide_viewport = True
    mods.hide_render = True

    # cincin dasar untuk titik (tidak ikut ekspor)
    bm = bmesh.new()
    seg, rings = 192, 12
    verts = []
    for j in range(rings + 1):
        r = RING_IN + (RING_OUT - RING_IN) * j / rings
        verts.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), 0)) for i in range(seg)])
    for j in range(rings):
        for i in range(seg):
            bm.faces.new((verts[j][i], verts[j][(i + 1) % seg], verts[j + 1][(i + 1) % seg], verts[j + 1][i]))
    me = bpy.data.meshes.new("CincinSebar")
    bm.to_mesh(me)
    bm.free()
    ring = bpy.data.objects.new("CincinSebar", me)
    out.objects.link(ring)

    tree, nd = build_gn_tree(mods, ring)
    L = nd["link"]
    inst, r_idx, r_rot, mul, n_rot, r_sc, n_sc = nd["inst"], nd["r_idx"], nd["r_rot"], nd["mul"], nd["n_rot"], nd["r_sc"], nd["n_sc"]
    L(_socket(r_idx, "Value", {"INT"}, out=True), _socket(inst, "Instance Index"))
    L(_socket(r_rot, "Value", {"INT"}, out=True), mul.inputs[0])
    L(mul.outputs[0], n_rot.inputs["Z"])
    L(n_rot.outputs["Vector"], _socket(inst, "Rotation"))
    L(_socket(r_sc, "Value", {"VALUE", "FLOAT"}, out=True), n_sc.inputs["X"])
    L(_socket(r_sc, "Value", {"VALUE", "FLOAT"}, out=True), n_sc.inputs["Y"])
    L(_socket(r_sc, "Value", {"VALUE", "FLOAT"}, out=True), n_sc.inputs["Z"])
    L(n_sc.outputs["Vector"], _socket(inst, "Scale"))
    L(inst.outputs["Instances"], nd["realize"].inputs["Geometry"])
    L(nd["realize"].outputs["Geometry"], nd["gout"].inputs[0])
    L(nd["coll_info"].outputs["Instances"], inst.inputs["Instance"])

    # titik rumah (sebelum instancing) untuk lampu dan asap di web: pohon simpul yang sama, keluaran titik saja
    pt = bpy.data.node_groups.new("TitikRumah", "GeometryNodeTree")
    pt.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    pt.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    pin = pt.nodes.new("NodeGroupInput")
    pd = pt.nodes.new("GeometryNodeDistributePointsOnFaces")
    pd.distribute_method = "POISSON"
    pd.inputs["Distance Min"].default_value = SPACING
    pd.inputs["Density Max"].default_value = DENSITY
    pd.inputs["Seed"].default_value = SEED
    pout = pt.nodes.new("NodeGroupOutput")
    pt.links.new(pin.outputs[0], pd.inputs["Mesh"])
    p2v = pt.nodes.new("GeometryNodePointsToVertices")  # titik -> simpul mesh agar bisa dibaca
    pt.links.new(pd.outputs["Points"], p2v.inputs["Points"])
    pt.links.new(p2v.outputs["Mesh"], pout.inputs[0])
    probe = bpy.data.objects.new("CincinSebarTitik", ring.data)
    out.objects.link(probe)
    pm = probe.modifiers.new("t", "NODES")
    pm.node_group = pt
    bpy.context.view_layer.update()
    pme = probe.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    houses_points = [(round(v.co.x, 1), round(v.co.y, 1)) for v in pme.vertices]
    probe.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh_clear()
    bpy.data.objects.remove(probe, do_unlink=True)
    bpy.data.node_groups.remove(pt)
    print("titik rumah:", len(houses_points))
    globals()["HOUSES_POINTS"] = houses_points

    mod = ring.modifiers.new("SebarRumah", "NODES")
    mod.node_group = tree
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ring.evaluated_get(dg)
    me2 = ev.to_mesh()
    tris = sum(len(p.vertices) - 2 for p in me2.polygons)
    zs = [v.co.z for v in me2.vertices]
    print("segitiga rumah:", tris, "tinggi maks:", round(max(zs), 2))
    ev.to_mesh_clear()
    if export_path:
        ring.hide_viewport = False
        bpy.ops.object.select_all(action="DESELECT")
        ring.select_set(True)
        bpy.context.view_layer.objects.active = ring
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return tris
