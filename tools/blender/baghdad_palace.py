"""Istana Kubah Hijau, bangunan hero Baghdad (T3.4), rekonstruksi interpretatif, model sumber poligon tinggi.

Dasar sumber (docs/CONTENT.md, T3.1): istana di pusat kota, dikuasai Kubah Hijau setinggi sekitar 48 m (satu sumber, belum
diverifikasi). Selebihnya ILUSTRATIF: denah persegi, empat iwan berlengkung runcing, pita lengkung buta, tambur dan kubah
beriga. Bentuk iwan dan bata besar terinspirasi arsitektur Abbasiyah awal dan Sasaniyah secara umum, tanpa klaim
rekonstruksi tepat; belum ditinjau ahli (K5).
Aturan adab: tidak ada kaligrafi atau teks; puncak kubah hanya tiang dan bola, tanpa patung berwujud makhluk.

Detail dibuat dari displacement vertex prosedural (alur bata, relung iwan, pita lengkung, iga kubah) dan pelapukan derau halus,
bukan pahatan tangan. Jalankan di Blender: exec(open(path).read()); build_palace(res=0.12).
Satuan: 1 unit = 1 m. Asal di pusat pelataran, alas di z = 0.
"""
import math
import bpy
import bmesh
from mathutils import Vector, noise

W = 48.0  # lebar blok
H = 22.0  # tinggi blok
IWAN_HW = 7.0  # setengah lebar iwan
IWAN_SPRING = 11.0
IWAN_DEPTH = 3.0
DRUM_R = 14.0
DRUM_H = 8.0
DOME_TOP = 48.0  # sumber: sekitar 48 m

def smoothstep(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)

def wall_depth(u, z):
    """Perpindahan sepanjang normal (m); negatif = ke dalam."""
    d = 0.0
    # alur bata besar (bata persegi gaya awal): lapisan 0.4 m, sambungan tiap 0.6 m berselang-seling
    course = z / 0.4
    fc = course - math.floor(course)
    off = 0.3 if int(math.floor(course)) % 2 else 0.0
    fj = ((u + off) / 0.6) - math.floor((u + off) / 0.6)
    if fc < 0.12 or fj < 0.07:
        d -= 0.035
    # relung iwan lengkung runcing
    if abs(u) < IWAN_HW + 0.5:
        q = abs(u) / IWAN_HW if z <= IWAN_SPRING else math.sqrt((u / IWAN_HW) ** 2 + ((z - IWAN_SPRING) / 7.0) ** 2)
        sd = (1.0 - q) * IWAN_HW
        d -= IWAN_DEPTH * smoothstep(0.0, 0.25, sd)
        # bingkai timbul di sekeliling lengkung
        if -0.6 < sd < 0.0:
            d += 0.18 * smoothstep(-0.6, -0.45, sd) * (1 - smoothstep(-0.15, 0.0, sd))
    # pita lengkung buta di atas
    if 19.2 <= z <= 21.4:
        cx = ((u + 1.2) % 2.4) - 1.2
        zz = z - 19.2
        inside = abs(cx) < 0.8 and (zz < 1.2 or (cx / 0.8) ** 2 + ((zz - 1.2) / 1.0) ** 2 < 1.0)
        if inside:
            d -= 0.3
    # pelapukan halus
    d += 0.02 * noise.noise(Vector((u * 0.7, z * 0.7, 3.1)))
    return d

def make_wall(res):
    """Satu dinding sebagai grid (u, z); mengembalikan bmesh dengan normal +Y lokal (u = x, z = z)."""
    nu, nz = int(W / res), int(H / res)
    bm = bmesh.new()
    grid = []
    for j in range(nz + 1):
        z = H * j / nz
        row = []
        for i in range(nu + 1):
            u = -W / 2 + W * i / nu
            row.append(bm.verts.new((u, W / 2 + wall_depth(u, z), z)))
        grid.append(row)
    for j in range(nz):
        for i in range(nu):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    return bm

def revolve_profile(bm, profile, seg, disp=None):
    """Putar profil (r, z) mengelilingi sumbu Z. disp(phi, r, z) -> perpindahan radial."""
    rings = []
    for (r, z) in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            rr = r + (disp(a, r, z) if disp else 0.0)
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            if profile[k][0] < 1e-6 and profile[k + 1][0] < 1e-6:
                continue
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))

def build_palace(res=0.12, export_path=None, decimate=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("IstanaHero"):
            bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes):
        if m.users == 0:
            bpy.data.meshes.remove(m)
    coll = bpy.data.collections.get("HERO_SRC") or bpy.data.collections.new("HERO_SRC")
    if coll.name not in scene.collection.children:
        scene.collection.children.link(coll)

    bm = bmesh.new()
    # empat dinding: putar grid dinding tiap 90 derajat
    for k in range(4):
        w = make_wall(res)
        bmesh.ops.rotate(w, verts=w.verts, cent=(0, 0, 0), matrix=__import__("mathutils").Matrix.Rotation(k * math.pi / 2, 3, "Z"))
        tmp = bpy.data.meshes.new("tmp")
        w.to_mesh(tmp)
        w.free()
        bm.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=res * 0.05)

    # tambur: silinder dengan 16 relung jendela lengkung
    def drum_disp(a, r, z):
        n = 16
        cell = (a * n / (2 * math.pi)) % 1.0
        zz = z - H
        if 1.8 < zz < 6.2 and abs(cell - 0.5) < 0.22:
            if zz < 4.6 or (zz - 4.6) < 1.6 * (1 - ((cell - 0.5) / 0.22) ** 2) ** 0.5:
                return -0.6
        return 0.015 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, z * 0.5)))
    prof = [(DRUM_R, H + i * DRUM_H / 70) for i in range(71)]
    revolve_profile(bm, prof, int(2 * math.pi * DRUM_R / res), drum_disp)
    # kubah beriga: elips dari tepi tambur hingga puncak (DOME_TOP - tiang)
    base_z = H + DRUM_H
    dome_h = DOME_TOP - 3.5 - base_z
    def dome_disp(a, r, z):
        return 0.28 * (0.5 + 0.5 * math.cos(24 * a)) ** 1.5 * (r / DRUM_R) + 0.012 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, z)))
    dprof = []
    n = 90
    for i in range(n + 1):
        t = (i / n) * math.pi / 2
        dprof.append((max(0.0, DRUM_R * math.cos(t) * 1.02), base_z + dome_h * math.sin(t)))
    dome_bm = bmesh.new()
    revolve_profile(dome_bm, dprof, int(2 * math.pi * DRUM_R / res), dome_disp)
    dome_me = bpy.data.meshes.new("dome_tmp")
    dome_bm.to_mesh(dome_me)
    dome_bm.free()

    me = bpy.data.meshes.new("IstanaHero")
    bm.to_mesh(me)
    bm.free()
    bm2 = bmesh.new()
    bm2.from_mesh(me)
    bm2.from_mesh(dome_me)
    bpy.data.meshes.remove(dome_me)
    # tiang dan bola puncak (tanpa patung makhluk)
    top = DOME_TOP - 3.5
    bmesh.ops.create_cone(bm2, cap_ends=True, segments=16, radius1=0.35, radius2=0.12, depth=3.5, matrix=__import__("mathutils").Matrix.Translation((0, 0, top + 1.75)))
    bmesh.ops.create_uvsphere(bm2, u_segments=24, v_segments=12, radius=0.7, matrix=__import__("mathutils").Matrix.Translation((0, 0, top + 0.2)))
    # penutup atap datar di ketinggian blok (di luar tambur)
    bmesh.ops.create_cube(bm2, size=1.0, matrix=__import__("mathutils").Matrix.Translation((0, 0, H - 0.2)) @ __import__("mathutils").Matrix.Diagonal((W - 0.2, W - 0.2, 0.4, 1.0)))
    bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
    bm2.to_mesh(me)
    bm2.free()
    ob = bpy.data.objects.new("IstanaHero_SRC", me)
    coll.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    brick = bpy.data.materials.get("BataIstana") or bpy.data.materials.new("BataIstana")
    brick.use_nodes = True
    b = next(n for n in brick.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (0.6, 0.43, 0.3, 1)
    b.inputs["Roughness"].default_value = 0.9
    green = bpy.data.materials.get("KubahHijau") or bpy.data.materials.new("KubahHijau")
    green.use_nodes = True
    g = next(n for n in green.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    g.inputs["Base Color"].default_value = (0.1, 0.45, 0.28, 1)
    g.inputs["Roughness"].default_value = 0.35
    me.materials.append(brick)
    me.materials.append(green)
    for p in me.polygons:
        if p.center.z > H + DRUM_H - 0.01:
            p.material_index = 1
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    print("SRC segitiga:", tris, "tinggi maks:", round(max(v.co.z for v in me.vertices), 2))
    if export_path:
        # pratinjau LOD0 sementara: salinan didesimasi (LOD sebenarnya dibuat di T3.6)
        bpy.ops.object.select_all(action="DESELECT")
        prev = ob.copy()
        prev.data = ob.data.copy()
        prev.name = "IstanaHero_LOD0prev"
        coll.objects.link(prev)
        mod = prev.modifiers.new("dec", "DECIMATE")
        mod.ratio = decimate or 0.18
        prev.select_set(True)
        bpy.context.view_layer.objects.active = prev
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        dg = bpy.context.evaluated_depsgraph_get()
        m = prev.evaluated_get(dg).to_mesh()
        print("pratinjau segitiga:", sum(len(p.vertices) - 2 for p in m.polygons), "->", export_path)
        bpy.data.objects.remove(prev, do_unlink=True)
    return ob
