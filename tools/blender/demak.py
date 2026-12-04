"""Masjid Agung Demak (T6.7), rekonstruksi INTERPRETATIF berdasarkan ringkasan T6.6.

Ciri yang dipakai: atap bertingkat tiga (tumpang) tanpa kubah, empat soko guru jati penopang atap, serambi terbuka (pendopo) di sisi
timur, panggung batu rendah, dinding dengan bukaan berkisi. Ukuran, jumlah tiang pendamping, kemiringan atap, dan pola kisi ILUSTRATIF
(bukan denah terukur). Ukiran jati hanya pola geometris dan sulur datar (belah ketupat, bingkai); TANPA kaligrafi, TANPA sosok
(termasuk naga). Mustaka (mahkota atap) diganti puncak sederhana. Satuan: 1 unit = 1 m, z naik, kiblat ke barat (-x).
Dijalankan di Blender: exec(open(path).read(), ns); ns["build_demak"](export_path).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

def mat(name, rgb, rough=0.85):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m

def cube(bm, cx, cy, cz, sx, sy, sz, mi, rotz=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rotz, 4, "Z") @ Matrix.Diagonal((sx, sy, sz, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, cx, cy, cz, r, h, mi, seg=12, r2=None):
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=Matrix.Translation((cx, cy, cz)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def frustum(bm, cx, cy, z0, z1, w0, d0, w1, d1, mi, mi_under):
    """Limas terpancung persegi panjang: dasar (w0 x d0) di z0, atas (w1 x d1) di z1."""
    def ring(z, w, d):
        return [bm.verts.new((cx + sx * w / 2, cy + sy * d / 2, z)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    b = ring(z0, w0, d0)
    t = ring(z1, w1, d1)
    for k in range(4):
        f = bm.faces.new((b[k], b[(k + 1) % 4], t[(k + 1) % 4], t[k]))
        f.material_index = mi
    f = bm.faces.new((t[3], t[2], t[1], t[0]))
    f.material_index = mi
    f = bm.faces.new((b[0], b[3], b[2], b[1]))
    f.material_index = mi_under

def roof_tier(bm, cx, cy, z0, z1, w0, w1, mi, mi_wood, mi_under, bands=6):
    frustum(bm, cx, cy, z0, z1, w0, w0, w1, w1, mi, mi_under)
    # pita sirap: papan melintang tipis di empat sisi, memberi kesan lapis-lapis
    for k in range(1, bands):
        u = k / bands
        z = z0 + (z1 - z0) * u
        w = w0 + (w1 - w0) * u
        for sx, sy, rot in ((1, 0, math.pi / 2), (-1, 0, math.pi / 2), (0, 1, 0), (0, -1, 0)):
            cube(bm, cx + sx * (w / 2 + 0.02), cy + sy * (w / 2 + 0.02), z, w * 1.0 if sx == 0 else w, 0.1, 0.12, mi_wood, rot if sx != 0 else 0.0)

def lattice(bm, cx, cy, cz, w, h, axis, mi, n=7):
    """Kisi belah ketupat datar (batang tipis menyilang) di bukaan dinding; axis 'x' berarti panel berdiri di bidang YZ."""
    for k in range(-n, n + 1):
        off = k * (w / n) / 2
        for sign in (1, -1):
            ang = sign * math.radians(50)
            if axis == "y":
                m = Matrix.Translation((cx + off, cy, cz)) @ Matrix.Rotation(ang, 4, "Y") @ Matrix.Diagonal((0.04, 0.05, h * 1.25, 1.0))
            else:
                m = Matrix.Translation((cx, cy + off, cz)) @ Matrix.Rotation(ang, 4, "X") @ Matrix.Diagonal((0.05, 0.04, h * 1.25, 1.0))
            r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
            for f in {f for v in r["verts"] for f in v.link_faces}:
                f.material_index = mi

def build_demak(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Demak"):
            bpy.data.objects.remove(o, do_unlink=True)
    stone = mat("DemakBatu", (0.55, 0.52, 0.48), 0.9)      # 0
    teak = mat("DemakJati", (0.45, 0.3, 0.16), 0.7)        # 1
    shingle = mat("DemakSirap", (0.33, 0.24, 0.16), 0.95)  # 2
    wall = mat("DemakDinding", (0.82, 0.78, 0.68), 0.9)    # 3
    floor = mat("DemakLantai", (0.62, 0.56, 0.46), 0.85)   # 4
    gold = mat("DemakPuncak", (0.7, 0.55, 0.2), 0.4)       # 5
    bm = bmesh.new()
    HW = 24.0          # sisi ruang utama (x dan y)
    PL = 1.1           # tinggi panggung
    # panggung batu bertingkat dua dan tangga di timur
    cube(bm, 0, 0, PL / 2 - 0.3, HW + 14, HW + 8, PL, 0)
    cube(bm, 0, 0, PL / 2, HW + 11, HW + 5, PL, 0)
    for k in range(4):
        cube(bm, HW / 2 + 9.0 + k * 0.5, 0, 0.2 + k * 0.28, 1.0, 6.0, 0.4 + k * 0.28, 0)
    z0 = PL
    # lantai
    cube(bm, 0, 0, z0 + 0.04, HW + 9, HW + 3, 0.08, 4)
    # dinding ruang utama: tiga sisi tertutup berbukaan berkisi, sisi timur terbuka ke serambi
    WH = 4.2
    t = 0.5
    # barat (kiblat) dengan relung kecil di tengah
    cube(bm, -HW / 2, 0, z0 + WH / 2, t, HW, WH, 3)
    cube(bm, -HW / 2 - 0.6, 0, z0 + 1.6, 1.2, 3.2, 3.2, 3)
    cube(bm, -HW / 2 - 0.6, 0, z0 + 3.3, 1.3, 3.3, 0.18, 1)
    # utara dan selatan: dinding bawah 1,2 m, kisi di atasnya sampai 4,2 m, dengan tiang bingkai
    for sy in (-1, 1):
        cube(bm, 0, sy * HW / 2, z0 + 0.6, HW, t, 1.2, 3)
        lattice(bm, 0, sy * HW / 2, z0 + 2.7, HW - 1.0, 3.0, "y", 1, 20)
        cube(bm, 0, sy * HW / 2, z0 + WH + 0.1, HW + 0.4, 0.4, 0.3, 1)
    # empat soko guru jati (diameter ~0,9 m) membawa atap tengah
    SG = 4.2
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(bm, sx * SG, sy * SG, z0 + 8.0, 0.45, 16.0, 1, 14, 0.4)
    # balok pengikat segi empat di atas soko guru dan sunduk
    for sy in (-1, 1):
        cube(bm, 0, sy * SG, z0 + 7.2, 2 * SG + 1.0, 0.5, 0.45, 1)
    for sx in (-1, 1):
        cube(bm, sx * SG, 0, z0 + 7.2, 0.5, 2 * SG + 1.0, 0.45, 1)
    # tiang pendamping (saka rawa) mengelilingi di bawah atap paling bawah
    n = 5
    for i in range(n + 1):
        u = -HW / 2 + HW * i / n
        for sy in (-1, 1):
            cyl(bm, u, sy * (HW / 2 - 0.2), z0 + 2.5, 0.28, 5.0, 1, 10)
    # serambi (pendopo) timur: 12 tiang dalam dua baris, atap sendiri sebagai satu tingkat datar-miring
    px = HW / 2 + 5.0
    for i in range(6):
        y = -HW / 2 + 3.0 + i * (HW - 6.0) / 5
        for x in (HW / 2 + 1.5, HW / 2 + 8.0):
            cyl(bm, x, y, z0 + 2.0, 0.26, 4.0, 1, 10)
    frustum(bm, HW / 2 + 5.0, 0, z0 + 4.0, z0 + 5.6, 11.0, HW + 2.0, 7.0, HW - 2.0, 2, 1)
    # tiga tingkat atap tumpang: sisi 34 -> 24 (tinggi 5), 25 -> 16, 16 -> 8; masing-masing dengan bidang bawah kayu
    roof_tier(bm, 0, 0, z0 + 5.4, z0 + 9.6, 33.0, 22.0, 2, 1, 1, 6)
    roof_tier(bm, 0, 0, z0 + 10.0, z0 + 13.8, 23.0, 13.5, 2, 1, 1, 5)
    roof_tier(bm, 0, 0, z0 + 14.0, z0 + 18.0, 14.0, 4.0, 2, 1, 1, 5)
    # puncak sederhana (pengganti mustaka): batang dan bola kecil
    cyl(bm, 0, 0, z0 + 19.6, 0.12, 3.2, 5, 8, 0.05)
    res = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=0.35, matrix=Matrix.Translation((0, 0, z0 + 18.1)))
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = 5
    me = bpy.data.meshes.new("Demak")
    bm.to_mesh(me)
    bm.free()
    for m in (stone, teak, shingle, wall, floor, gold):
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Demak", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [Vector(c) for c in ob.bound_box]
    print("segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 2), "lebar x:", round(max(v.x for v in bb) - min(v.x for v in bb), 1))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
