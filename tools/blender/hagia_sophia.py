"""Hagia Sophia (T5.2), rekonstruksi interpretatif tingkat massa dan bentuk.

Isi: empat pilar besar, pendentif bola yang sungguhan (potongan bola berjari-jari R = sisi persegi x akar 2 / 2, dari persegi ke
lingkaran), kubah utama bersirip dengan cincin 40 jendela, dua setengah-kubah (barat dan timur) dengan apsis, empat eksedra kecil,
dinding timpanon utara dan selatan berjendela, lorong dan galeri dengan tiang, penyangga luar, narteks, serta empat menara
(tambahan Utsmani, VERIFICATION V-64: urutan dan siapa yang membangun tidak pasti). Interior dasar: lantai, tiang lorong, permukaan dalam kubah.
NILAI ILUSTRATIF (bukan data sumber): sisi persegi pusat 31 m (diameter kubah sekitar 31 m sering dikutip tetapi TIDAK terkonfirmasi di
riset T5.1), tinggi puncak sekitar 53 m, semua jari-jari, tebal, jumlah jendela selain 40 di cincin kubah, bentuk penyangga dan menara.
TANPA mosaik figur dan TANPA tulisan; permukaan dalam dibiarkan polos. Satuan: 1 unit = 1 m, z naik, sumbu panjang di x.
Dijalankan di Blender: exec(open(path).read()); build_hagia(export_path).
"""
import math
import bpy
import bmesh
from mathutils import Matrix, Vector

S = 31.0            # sisi persegi pusat ILUSTRATIF
H = S / 2           # 15.5
ZB = 26.0           # tinggi kaki pendentif
RING_Z = ZB + H     # tinggi cincin kubah (bola pendentif bertemu lingkaran)
DOME_H = 12.0       # tinggi tudung kubah di atas cincin
BAND = 3.0          # tinggi pita jendela cincin
TH = 1.1            # tebal cangkang
NWIN = 40           # jumlah jendela cincin kubah: dari sumber (World History, Britannica)

# indeks bahan
WALL, STONE, LEAD, MIN, FLOOR, COL, INNER = range(7)

def mat(name, rgb, rough=0.85, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def box(bm, x0, x1, y0, y1, z0, z1, mi):
    if x1 <= x0 or y1 <= y0 or z1 <= z0:
        return
    m = Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @ Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1.0))
    r = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def surface(bm, grid, mi, flip=False):
    """Permukaan dari grid titik (baris x kolom)."""
    for i in range(len(grid) - 1):
        for j in range(len(grid[0]) - 1):
            q = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]]
            if len({id(v) for v in q}) < 3:
                continue
            f = bm.faces.new(list(reversed(q)) if flip else q) if len({id(v) for v in q}) == 4 else None
            if f is None:
                uq = []
                for v in q:
                    if v not in uq:
                        uq.append(v)
                f = bm.faces.new(list(reversed(uq)) if flip else uq)
            f.material_index = mi

def revolve(bm, profile, cx, cy, a0, a1, seg, mi, flip=False):
    """Permukaan putar: profil (r, z) naik, pusat (cx, cy), sudut a0..a1."""
    grid = []
    for r, z in profile:
        grid.append([bm.verts.new((cx + r * math.cos(a0 + (a1 - a0) * k / seg), cy + r * math.sin(a0 + (a1 - a0) * k / seg), z)) for k in range(seg + 1)])
    surface(bm, grid, mi, flip)
    return grid

def cap_profile(r0, h, z0, n):
    """Tudung bola: dari tepi (r0, z0) ke puncak (0, z0+h)."""
    R = (r0 * r0 + h * h) / (2 * h)
    zc = z0 + h - R
    out = []
    for i in range(n + 1):
        a = math.asin(r0 / R) * (1 - i / n)
        out.append((R * math.sin(a), zc + R * math.cos(a)))
    return out

def column(bm, x, y, z0, h, r, mi, seg=16):
    prof = [(r * 1.5, 0.0), (r * 1.5, 0.25), (r * 1.1, 0.35), (r, 0.5), (r, h - 0.9), (r * 1.2, h - 0.7), (r * 1.6, h - 0.4), (r * 1.8, h)]
    rings = [[bm.verts.new((x + rr * math.cos(2 * math.pi * k / seg), y + rr * math.sin(2 * math.pi * k / seg), z0 + zz)) for k in range(seg)] for rr, zz in prof]
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            j = (k + 1) % seg
            bm.faces.new((a[k], a[j], b[j], b[k])).material_index = mi
    bm.faces.new(list(reversed(rings[0]))).material_index = mi
    bm.faces.new(rings[-1]).material_index = mi

def wall_x(bm, y0, y1, x0, x1, z0, z1, wins, mi):
    """Dinding sepanjang x di bidang y0..y1; wins = daftar (xa, xb, za, zb) lubang jendela. Dibangun dari kotak di sekitar lubang."""
    zs = sorted({z0, z1} | {w[2] for w in wins} | {w[3] for w in wins})
    for za, zb in zip(zs, zs[1:]):
        band = [w for w in wins if w[2] <= za and w[3] >= zb]
        xs = sorted({x0, x1} | {w[0] for w in band} | {w[1] for w in band})
        for xa, xb in zip(xs, xs[1:]):
            if any(w[0] <= xa and w[1] >= xb for w in band):
                continue
            box(bm, xa, xb, y0, y1, za, zb, mi)

def build_hagia(export_path=None):
    scene = bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith("Hagia"):
            bpy.data.objects.remove(o, do_unlink=True)
    mats = [mat("HagiaDinding", (0.7, 0.42, 0.33), 0.9), mat("HagiaBatu", (0.8, 0.72, 0.58), 0.8), mat("HagiaTimah", (0.42, 0.45, 0.5), 0.5, 0.5),
            mat("HagiaMenara", (0.9, 0.88, 0.82), 0.7), mat("HagiaLantai", (0.62, 0.55, 0.45), 0.6), mat("HagiaTiang", (0.55, 0.62, 0.5), 0.35),
            mat("HagiaDalam", (0.78, 0.7, 0.55), 0.9)]
    bm = bmesh.new()

    # lantai dan landasan
    box(bm, -48, 48, -40, 40, -0.6, 0, FLOOR)

    # --- pilar utama
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(bm, sx * H - 4.5, sx * H + 4.5, sy * H - 4.5, sy * H + 4.5, 0, ZB, STONE)

    # --- pendentif: potongan bola R = H * akar2 berpusat di (0,0,ZB); luar dan dalam
    R = H * math.sqrt(2)
    N, M = 64, 32
    for q in range(4):
        base = q * math.pi / 2
        for shell, flip, mi in ((0.0, False, STONE), (TH, True, INNER)):
            grid = []
            for i in range(N + 1):
                a = base + (math.pi / 2) * i / N
                ca, sa = abs(math.cos(a - base - math.pi / 4)), 0
                # batas persegi: r_max(a) = H / max(|cos a|, |sin a|)
                rmax = H / max(abs(math.cos(a)), abs(math.sin(a)))
                row = []
                for j in range(M + 1):
                    r = H + (rmax - H) * j / M
                    z = ZB + math.sqrt(max(R * R - r * r, 0.0))
                    rr = r - shell * (r / R)  # geser ke dalam menurut normal bola
                    zz = z - shell * (z - ZB) / R
                    row.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), zz)))
                grid.append(row)
            surface(bm, grid, mi, flip)

    # --- dinding timpanon utara dan selatan (z 18..RING_Z), jendela 12 buah dalam dua baris
    ww = []
    for k in range(7):
        xa = -H + 3 + k * ((2 * H - 6) / 7) + 0.9
        ww.append((xa, xa + 2.0, RING_Z - 8, RING_Z - 2))
    for sy in (-1, 1):
        y0, y1 = (sy * H - 1.0, sy * H + 1.0)
        wall_x(bm, y0, y1, -H, H, 17.0, RING_Z, ww, WALL)
        # galeri: dinding z 8..17 dengan 5 jendela
        gw = [(-H + 3 + k * 6.1, -H + 3 + k * 6.1 + 2.6, 11, 15.5) for k in range(5)]
        wall_x(bm, y0 - 0.3, y1 + 0.3, -H, H, 8.5, 17.0, gw, WALL)
        # tiang lantai dasar
        for cx in (-9.3, -3.1, 3.1, 9.3):
            column(bm, cx, sy * H, 0, 8.5, 0.6, COL)
        box(bm, -H, H, sy * H - 0.9, sy * H + 0.9, 8.0, 8.5, STONE)

    # --- tudung kubah utama (luar dan dalam) di atas pita jendela
    z_cap = RING_Z + BAND
    r_cap = H - 0.4
    outer = cap_profile(r_cap, DOME_H - BAND * 0.6, z_cap, 48)
    inner = [(max(r - TH, 0.0), z - TH) for r, z in outer]
    revolve(bm, list(reversed(outer)), 0, 0, 0, 2 * math.pi, 280, LEAD, flip=True)
    revolve(bm, list(reversed(inner)), 0, 0, 0, 2 * math.pi, 280, INNER)
    # pita jendela: 40 pilar antar-jendela membentuk kisi; lubang = jendela
    for k in range(NWIN):
        a = 2 * math.pi * (k + 0.5) / NWIN
        w = 2 * math.pi * H / NWIN * 0.42
        m = Matrix.Translation(((H - 0.3) * math.cos(a), (H - 0.3) * math.sin(a), RING_Z + BAND / 2)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Diagonal((TH + 0.8, w, BAND, 1.0))
        r2 = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
        for f in {f for v in r2["verts"] for f in v.link_faces}:
            f.material_index = STONE
    # cincin atas dan bawah pita
    for z0 in (RING_Z - 0.4, RING_Z + BAND - 0.3):
        revolve(bm, [(H + 0.5, z0), (H + 0.5, z0 + 0.7)], 0, 0, 0, 2 * math.pi, 280, STONE)
        revolve(bm, [(H - TH - 0.5, z0), (H - TH - 0.5, z0 + 0.7)], 0, 0, 0, 2 * math.pi, 280, STONE, flip=True)
    # iga luar kubah (40, sesuai sumber): batang tipis mengikuti lengkung
    for k in range(NWIN):
        a = 2 * math.pi * k / NWIN
        pts = [(r * math.cos(a), r * math.sin(a), z + 0.05) for r, z in outer[:-3]]
        for p0, p1 in zip(pts, pts[1:]):
            c = (Vector(p0) + Vector(p1)) / 2
            d = Vector(p1) - Vector(p0)
            L = d.length
            rot = d.to_track_quat("X", "Z").to_matrix().to_4x4()
            r3 = bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(c) @ rot @ Matrix.Diagonal((L * 1.02, 0.35, 0.25, 1.0)))
            for f in {f for v in r3["verts"] for f in v.link_faces}:
                f.material_index = STONE

    # --- setengah-kubah barat dan timur dengan apsis
    for sx in (-1, 1):
        cx = sx * H
        a0, a1 = (-math.pi / 2, math.pi / 2) if sx > 0 else (math.pi / 2, 3 * math.pi / 2)
        sd = [(H * math.cos(t), ZB + H * math.sin(t)) for t in [math.pi / 2 * i / 40 for i in range(41)]]  # dari kaki ke puncak
        sd = list(reversed([(H * math.cos(math.pi / 2 * i / 40), ZB + H * math.sin(math.pi / 2 * i / 40)) for i in range(41)]))
        sd_in = [(max(r - TH, 0.0), z - TH) for r, z in sd]
        revolve(bm, sd, cx, 0, a0, a1, 120, LEAD, flip=(sx > 0))
        revolve(bm, sd_in, cx, 0, a0, a1, 120, INNER, flip=(sx < 0))
        # dinding apsis setengah silinder dari lantai ke kaki setengah-kubah
        revolve(bm, [(H + 0.0, 0.0), (H + 0.0, ZB)], cx, 0, a0, a1, 120, WALL, flip=(sx > 0))
        revolve(bm, [(H - TH, 0.0), (H - TH, ZB)], cx, 0, a0, a1, 120, INNER, flip=(sx < 0))
        # jendela apsis: tiga baris takik kotak sebagai relief gelap kecil
        for k in range(11):
            a = a0 + (a1 - a0) * (k + 0.5) / 11
            m = Matrix.Translation((cx + (H + 0.1) * math.cos(a), (H + 0.1) * math.sin(a), 14)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Diagonal((0.6, 1.4, 4.5, 1.0))
            r4 = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
            for f in {f for v in r4["verts"] for f in v.link_faces}:
                f.material_index = INNER

    # --- empat eksedra (setengah-kubah kecil r=8) di sudut-sudut apsis
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * (H + 10.5), sy * 13.0
            a0 = math.atan2(sy * 0.0 + 0.0, 1.0)
            ang = (math.pi / 2 * (1 - sx) / 2 * 1.0)
            base = 0.0 if sx > 0 else math.pi
            a0e, a1e = base - math.pi / 2, base + math.pi / 2
            rr = 8.0
            sd = list(reversed([(rr * math.cos(math.pi / 2 * i / 10), 15 + rr * math.sin(math.pi / 2 * i / 10)) for i in range(11)]))
            revolve(bm, sd, cx, cy, a0e, a1e, 24, LEAD, flip=(sx > 0))
            revolve(bm, [(rr, 0.0), (rr, 15.0)], cx, cy, a0e, a1e, 24, WALL, flip=(sx > 0))

    # --- lorong samping utara dan selatan: badan 8..19 dengan atap datar, dinding luar berjendela
    for sy in (-1, 1):
        yy = sy * (H + 13.0)
        ow = [(-H + 2 + k * 5.0, -H + 4.4 + k * 5.0, 6.0, 13.0) for k in range(6)]
        wall_x(bm, min(yy - 0.6, yy + 0.6), max(yy - 0.6, yy + 0.6), -H, H, 0, 19.0, ow, WALL)
        box(bm, -H, H, min(sy * H, yy), max(sy * H, yy), 19.0, 19.7, LEAD)
        for cx in (-10, 0, 10):
            column(bm, cx, sy * (H + 6.5), 0, 8.5, 0.6, COL)

    # --- penyangga luar: utara dan selatan (8) dan dua di tiap ujung timur/barat
    for sy in (-1, 1):
        for bx in (-22.0, -8.0, 8.0, 22.0):
            box(bm, bx - 2.2, bx + 2.2, min(sy * (H + 13.0), sy * (H + 21.0)), max(sy * (H + 13.0), sy * (H + 21.0)), 0, 24, STONE)
            box(bm, bx - 1.6, bx + 1.6, min(sy * (H + 13.0), sy * (H + 17.0)), max(sy * (H + 13.0), sy * (H + 17.0)), 24, 31, STONE)

    # --- narteks barat
    box(bm, -H - 31, -H - 18, -13.0, 13.0, 0, 14, WALL)
    box(bm, -H - 31, -H - 18, -13.0, 13.0, 14, 14.8, LEAD)

    # --- empat menara (tambahan Utsmani, ILUSTRATIF)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * 40.0, sy * 34.0
            box(bm, cx - 3, cx + 3, cy - 3, cy + 3, 0, 8, MIN)
            prof = [(2.3, 8), (2.1, 8.6), (1.9, 30), (3.1, 30.2), (3.1, 31), (2.0, 31.4), (1.7, 44), (2.7, 44.2), (2.7, 44.9), (1.7, 45.2), (1.4, 50)]
            revolve(bm, prof, cx, cy, 0, 2 * math.pi, 48, MIN)
            revolve(bm, [(1.5, 50), (1.2, 54), (0.6, 58), (0.05, 62)], cx, cy, 0, 2 * math.pi, 48, LEAD)

    me = bpy.data.meshes.new("Hagia")
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    me.validate(clean_customdata=True)
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new("Hagia", me)
    scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    bb = [Vector(c) for c in ob.bound_box]
    print("segitiga:", tris, "tinggi:", round(max(v.z for v in bb), 1), "x:", round(max(v.x for v in bb) - min(v.x for v in bb), 1), "y:", round(max(v.y for v in bb) - min(v.y for v in bb), 1))
    if export_path:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=export_path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
        print("diekspor:", export_path)
    return ob
