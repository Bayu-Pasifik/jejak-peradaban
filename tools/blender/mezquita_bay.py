"""Modul pilar dan lengkung ganda Mezquita (T4.2), rekonstruksi interpretatif.

Satu modul = satu pilar (alas, batang, kepala) dan, ke arah +X dan +Y, sepasang lengkung bertumpuk: lengkung tapal kuda bawah
di antara kepala pilar, balok impost, lalu lengkung setengah lingkaran atas di atasnya. Batu lengkung (voussoir) berselang-seling
bata merah dan batu putih (dua material). Modul diulang pada kisi oleh runtime/instansi; tepi modul tersambung ke tetangga.
Nilai ILUSTRATIF (bukan data sumber): jarak pilar 2,4 m, tinggi pilar 2,7 m, tinggi total sekitar 5,9 m, jumlah batu lengkung,
penampang. Variasi usang dibuat dengan menukar bahan dan menggeser sedikit tiap contoh (parameter wear 0..1), bukan geometri baru.
Satuan: 1 unit = 1 m. Dijalankan di Blender: exec(open(path).read()); build_bay(export_path, wear=0.0).
"""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

SPAN = 2.4        # jarak pilar ILUSTRATIF
COL_H = 2.7       # tinggi pilar sampai atas kepala ILUSTRATIF
COL_R = 0.17
ARCH_T = 0.55     # tebal lengkung (arah tegak lurus bidang) ILUSTRATIF
VOUSSOIRS = 15    # jumlah batu per setengah lengkung genap ganjil agar pusat seimbang

def mat(name, rgb, rough=0.85):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def lathe(bm, profile, seg=24):
    """Benda putar dari profil (r, z) terurut naik."""
    rings = []
    for r, z in profile:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    # tutup bawah dan atas
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])

def column(bm):
    r = COL_R
    prof = [(r * 1.5, 0.0), (r * 1.5, 0.12), (r * 1.2, 0.16), (r * 1.0, 0.2), (r * 0.9, 0.4), (r * 0.9, COL_H - 0.5), (r * 1.1, COL_H - 0.46),
            (r * 1.45, COL_H - 0.36), (r * 1.7, COL_H - 0.22), (r * 1.8, COL_H - 0.1), (r * 1.8, COL_H)]
    lathe(bm, prof)

def horseshoe_pts(cx, cz, rad, n, extra=0.2):
    """Titik dari kaki kiri ke kaki kanan sepanjang lengkung tapal kuda: busur lebih dari setengah lingkaran (sudut ekstra tiap sisi)."""
    a0 = math.pi + extra
    a1 = -extra
    return [(cx + rad * math.cos(a0 + (a1 - a0) * i / n), cz + rad * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]

def arch_ring(bm, centre, rad_in, rad_out, extra, n, axis, mats_idx, depth):
    """Lengkung berupa n batu; tiap batu kotak antar dua radius dan dua sudut. axis 'x' atau 'y' menentukan bidang."""
    cx, cz = centre
    a0 = math.pi + extra
    a1 = -extra
    for k in range(n):
        s0 = a0 + (a1 - a0) * k / n
        s1 = a0 + (a1 - a0) * (k + 1) / n
        pts = [(cx + rad_in * math.cos(s0), cz + rad_in * math.sin(s0)), (cx + rad_out * math.cos(s0), cz + rad_out * math.sin(s0)),
               (cx + rad_out * math.cos(s1), cz + rad_out * math.sin(s1)), (cx + rad_in * math.cos(s1), cz + rad_in * math.sin(s1))]
        vs = []
        for d in (-depth / 2, depth / 2):
            for (u, z) in pts:
                vs.append(bm.verts.new((u, d, z) if axis == "x" else (d, u, z)))
        f = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
        for fi in f:
            face = bm.faces.new([vs[i] for i in fi])
            face.material_index = mats_idx[k % 2]
    return bm

def build_bay(export_path=None, wear=0.0, seed=1):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Mezquita"):
            bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(seed)
    red = mat("MezquitaBata", (0.62 - 0.1 * wear, 0.2, 0.14), 0.9)
    white = mat("MezquitaBatu", (0.82 - 0.12 * wear, 0.78 - 0.12 * wear, 0.68 - 0.12 * wear), 0.8)
    marble = mat("MezquitaMarmer", (0.75 - 0.1 * wear, 0.72 - 0.1 * wear, 0.66 - 0.1 * wear), 0.55)
    me = bpy.data.meshes.new("MezquitaBay")
    bm = bmesh.new()
    column(bm)
    for fc in bm.faces:
        fc.material_index = 2  # pilar: marmer
    # lengkung bawah (tapal kuda): jari-jari = setengah bentang bersih; pusat sedikit di atas kepala pilar
    rad = SPAN / 2 - COL_R * 0.9
    base_z = COL_H - 0.1
    rise = 0.15
    for axis in ("x", "y"):
        # pusat di tengah bentang (SPAN/2 dari pilar), tinggi kepala pilar + rise
        c = (SPAN / 2, base_z + rise) if axis == "x" else (SPAN / 2, base_z + rise)
        arch_ring(bm, c, rad - 0.0, rad + 0.28, 0.22, VOUSSOIRS, axis, (0, 1), ARCH_T)
        # impost: balok melintang di atas lengkung bawah (menyambung ke lengkung atas)
        top_z = c[1] + rad + 0.28
        # lengkung atas setengah lingkaran: jari-jari sama dengan bentang penuh/2 dengan kaki di impost
        up_rad = SPAN / 2 - 0.1
        up_c = (SPAN / 2, top_z + 0.55)
        # pilar kecil penghubung di atas pilar utama sampai kaki lengkung atas
        for sx in (0.0, SPAN):
            ux, uy = (sx, 0.0) if axis == "x" else (0.0, sx)
            h = up_c[1] - (COL_H - 0.1)
            m = Matrix.Translation((ux, uy, COL_H - 0.1 + h / 2)) @ Matrix.Diagonal((0.28, 0.28, h, 1.0))
            if sx == 0.0 and axis == "y":
                continue  # pilar penghubung di titik pilar tidak diduplikasi
            bmesh.ops.create_cube(bm, size=1.0, matrix=m)
        arch_ring(bm, up_c, up_rad - 0.12, up_rad + 0.12, 0.0, VOUSSOIRS, axis, (0, 1), ARCH_T * 0.8)
    # penempatan material pada indeks slot: 0 = bata merah, 1 = batu putih; pilar = marmer (slot 2) lewat objek terpisah di bawah
    bm.to_mesh(me)
    bm.free()
    me.materials.append(red)
    me.materials.append(white)
    me.materials.append(marble)
    # usang: geser titik sedikit
    if wear > 0:
        for v in me.vertices:
            v.co.x += rnd.uniform(-0.004, 0.004) * wear * 4
            v.co.y += rnd.uniform(-0.004, 0.004) * wear * 4
            v.co.z += rnd.uniform(-0.004, 0.004) * wear * 4
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("MezquitaBay", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    print("segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 2))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
