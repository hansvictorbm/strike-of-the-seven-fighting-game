import bpy
import bmesh
import math
import os
import sys
import json
import base64
from mathutils import Vector

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets", "models"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def hex_to_rgba(hex_str):
    h = hex_str.lstrip("#")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0, 1.0)


def make_procedural_image(name, base_hex, mode="skin"):
    if name in bpy.data.images:
        return bpy.data.images[name]
    w, h = 256, 256
    img = bpy.data.images.new(name, width=w, height=h)
    br, bg, bb, _ = hex_to_rgba(base_hex)
    pixels = [0.0] * (w * h * 4)

    for y in range(h):
        for x in range(w):
            idx = (y * w + x) * 4
            # Deterministic pseudo-noise
            n = ((math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1.0)
            r, g, b = br, bg, bb
            if mode == "skin":
                # Subtle pore variation + warm subsurface tone
                delta = (n - 0.5) * 0.05
                r = min(1.0, max(0.0, br + delta + 0.015))
                g = min(1.0, max(0.0, bg + delta * 0.8))
                b = min(1.0, max(0.0, bb + delta * 0.6))
            elif mode == "fabric":
                weave = 0.04 if ((x // 2 + y // 2) % 2 == 0) else -0.04
                delta = (n - 0.5) * 0.04 + weave
                r = min(1.0, max(0.0, br + delta))
                g = min(1.0, max(0.0, bg + delta))
                b = min(1.0, max(0.0, bb + delta))
            elif mode == "leather":
                delta = (n - 0.5) * 0.08
                r = min(1.0, max(0.0, br + delta))
                g = min(1.0, max(0.0, bg + delta))
                b = min(1.0, max(0.0, bb + delta))
            elif mode == "cyber":
                # Dark brushed metal with subtle panel seams
                seam = -0.08 if (x % 64 < 2 or y % 64 < 2) else 0.0
                delta = (n - 0.5) * 0.05 + seam
                r = min(1.0, max(0.0, br + delta))
                g = min(1.0, max(0.0, bg + delta))
                b = min(1.0, max(0.0, bb + delta))
            pixels[idx] = r
            pixels[idx + 1] = g
            pixels[idx + 2] = b
            pixels[idx + 3] = 1.0

    img.pixels.foreach_set(pixels)
    img.pack()
    return img


def make_mat(name, color_hex, roughness=0.55, metallic=0.05, tex_mode=None, emission_hex=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        if tex_mode:
            img = make_procedural_image(f"tex_{name}", color_hex, mode=tex_mode)
            tex_node = nt.nodes.new("ShaderNodeTexImage")
            tex_node.image = img
            nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = hex_to_rgba(color_hex)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if emission_hex and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = hex_to_rgba(emission_hex)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_uv_box(obj):
    me = obj.data
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    uv_layer = me.uv_layers.active.data
    for poly in me.polygons:
        for loop_idx in poly.loop_indices:
            v = me.vertices[me.loops[loop_idx].vertex_index].co
            uv_layer[loop_idx].uv = (v.x * 2.0 + 0.5, v.z * 2.0 + 0.5)


def finalize_mesh(obj, mat, subsurf=1):
    obj.data.materials.append(mat)
    add_uv_box(obj)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if subsurf > 0:
        mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
        mod.levels = subsurf
        mod.render_levels = subsurf


def make_empty(name, loc=(0, 0, 0), parent=None):
    empty = bpy.data.objects.new(name, None)
    empty.location = loc
    bpy.context.collection.objects.link(empty)
    if parent:
        empty.parent = parent
    return empty


def create_sculpted_head(skin_mat, parent):
    """Natural heroic-proportioned human head with chiseled jaw, nose, lips, eye sockets, and brow."""
    mesh = bpy.data.meshes.new("Head_Mesh")
    obj = bpy.data.objects.new("head_sculpted", mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent

    bm = bmesh.new()
    segs = 24
    # (z, rx, ry_front, ry_back) -> -Y is front face; neck 0.00..0.09, head 0.09..0.33
    rings = [
        (-0.04, 0.068, 0.064, 0.068), # deep into torso collar
        (0.03,  0.060, 0.056, 0.060), # mid neck
        (0.08,  0.062, 0.065, 0.062), # upper neck / under-chin
        (0.11,  0.076, 0.105, 0.072), # chin & jaw
        (0.14,  0.092, 0.112, 0.085), # mouth / lower cheeks
        (0.17,  0.102, 0.114, 0.102), # cheekbones / nose base
        (0.20,  0.106, 0.112, 0.112), # eye level
        (0.23,  0.108, 0.116, 0.116), # brow ridge
        (0.27,  0.105, 0.108, 0.114), # forehead
        (0.31,  0.086, 0.085, 0.092), # upper cranium
        (0.335, 0.045, 0.045, 0.048), # crown
    ]

    vert_rings = []
    for z, rx, ry_f, ry_b in rings:
        ring = []
        for i in range(segs):
            ang = (2.0 * math.pi * i) / segs
            cx = math.cos(ang) * rx
            sy = math.sin(ang)
            cy = sy * (ry_f if sy < 0 else ry_b)

            if sy < -0.30:
                # Nose bridge & distinct nose tip
                if abs(cx) < 0.020 and 0.155 <= z <= 0.225:
                    cy -= 0.032 * (1.0 - abs(cx) / 0.020) * (1.0 - abs(z - 0.175) / 0.055)
                # Eye sockets recessed
                if 0.022 < abs(cx) < 0.068 and 0.185 <= z <= 0.215:
                    cy += 0.014
                # Brow ridge pushed forward
                if abs(cx) < 0.075 and 0.218 <= z <= 0.242:
                    cy -= 0.011
                # Lips / mouth prominence
                if abs(cx) < 0.032 and 0.130 <= z <= 0.152:
                    cy -= 0.009 * (1.0 - abs(cx) / 0.032)
                # Chiseled chin
                if abs(cx) < 0.034 and 0.095 <= z <= 0.125:
                    cy -= 0.014 * (1.0 - abs(cx) / 0.034)

            ring.append(bm.verts.new((cx, cy, z)))
        vert_rings.append(ring)

    for r_idx in range(len(vert_rings) - 1):
        r1, r2 = vert_rings[r_idx], vert_rings[r_idx + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            bm.faces.new((r1[i], r1[ni], r2[ni], r2[i]))

    bm.faces.new(vert_rings[0][::-1])
    bm.faces.new(vert_rings[-1])
    bm.to_mesh(mesh)
    bm.free()

    finalize_mesh(obj, skin_mat, subsurf=1)
    return obj


def create_sculpted_torso(w_mult, mat, parent, has_gi=False):
    """Continuous anatomical torso with pectorals, abs, traps, and V-taper lats."""
    mesh = bpy.data.meshes.new("Torso_Mesh")
    obj = bpy.data.objects.new("torso_sculpted", mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent

    bm = bmesh.new()
    segs = 24
    rings = [
        (-0.02, 0.155 * w_mult, 0.108, 0.112),  # waist
        (0.08, 0.152 * w_mult, 0.112, 0.112),   # lower abs
        (0.18, 0.168 * w_mult, 0.122, 0.118),   # mid abs / ribs
        (0.29, 0.205 * w_mult, 0.140, 0.132),   # lower chest / lats
        (0.39, 0.232 * w_mult, 0.152, 0.140),   # upper pecs / broad shoulders
        (0.47, 0.210 * w_mult, 0.128, 0.125),   # collarbones / traps
        (0.54, 0.088 * w_mult, 0.078, 0.082),   # neck trap transition
    ]

    vert_rings = []
    for z, rx, ry_f, ry_b in rings:
        ring = []
        for i in range(segs):
            ang = (2.0 * math.pi * i) / segs
            cx = math.cos(ang) * rx
            sy = math.sin(ang)
            cy = sy * (ry_f if sy < 0 else ry_b)

            if not has_gi and sy < -0.25:
                # Pectoral definition & sternum split
                if 0.30 <= z <= 0.43:
                    if abs(cx) < 0.02:
                        cy += 0.012
                    elif abs(cx) < 0.16 * w_mult:
                        cy -= 0.014
                # Ab definition
                if 0.06 <= z <= 0.25 and abs(cx) < 0.08 * w_mult:
                    if abs(cx) < 0.012:
                        cy += 0.006
                    else:
                        cy -= 0.007

            ring.append(bm.verts.new((cx, cy, z)))
        vert_rings.append(ring)

    for r_idx in range(len(vert_rings) - 1):
        r1, r2 = vert_rings[r_idx], vert_rings[r_idx + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            bm.faces.new((r1[i], r1[ni], r2[ni], r2[i]))

    bm.faces.new(vert_rings[0][::-1])
    bm.faces.new(vert_rings[-1])
    bm.to_mesh(mesh)
    bm.free()

    finalize_mesh(obj, mat, subsurf=1)
    return obj


def create_continuous_limb(name, rings_spec, mat, parent, subsurf=1, cap_top=True, cap_bot=True):
    """Creates a single continuous sculpted limb (open joint ends prevent sausage pinching)."""
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent

    bm = bmesh.new()
    segs = 16
    vert_rings = []
    for z, rx, ry, oy in rings_spec:
        ring = []
        for i in range(segs):
            ang = (2.0 * math.pi * i) / segs
            ring.append(bm.verts.new((math.cos(ang) * rx, oy + math.sin(ang) * ry, z)))
        vert_rings.append(ring)

    for r_idx in range(len(vert_rings) - 1):
        r1, r2 = vert_rings[r_idx], vert_rings[r_idx + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            bm.faces.new((r1[i], r1[ni], r2[ni], r2[i]))

    if cap_top:
        bm.faces.new(vert_rings[0][::-1])
    if cap_bot:
        bm.faces.new(vert_rings[-1])
    bm.to_mesh(mesh)
    bm.free()

    finalize_mesh(obj, mat, subsurf=subsurf)
    return obj


def create_hair_lock(name, mat, parent, loc, rot, length=0.18, radius=0.032):
    rings = [
        (0.0, radius, radius, 0.0),
        (length * 0.35, radius * 0.88, radius * 0.72, -0.015),
        (length * 0.75, radius * 0.48, radius * 0.42, -0.04),
        (length, 0.005, 0.005, -0.06),
    ]
    obj = create_continuous_limb(name, rings, mat, parent, subsurf=1)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def create_sphere(name, radius, mat, loc=(0, 0, 0), scale=(1, 1, 1), parent=None, subsurf=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    if parent:
        obj.parent = parent
    finalize_mesh(obj, mat, subsurf=subsurf)
    return obj


def create_cylinder(name, radius, depth, mat, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    if parent:
        obj.parent = parent
    finalize_mesh(obj, mat, subsurf=0)
    return obj


def create_sculpted_hand(side, mat, parent, is_boxing=False, is_cyber=False):
    side_num = -1 if side == "L" else 1
    hand = make_empty(f"hand_{side}", (0, 0, -0.255), parent=parent)
    if is_boxing:
        create_sphere(f"boxglove_{side}", 0.072, mat, loc=(0, -0.01, -0.02), scale=(0.95, 1.15, 1.25), parent=hand, subsurf=1)
        create_sphere(f"boxthumb_{side}", 0.032, mat, loc=(-side_num * 0.055, -0.03, -0.01), scale=(0.8, 1.0, 1.2), parent=hand, subsurf=1)
        return hand

    # Sculpted palm + 4 fingers + thumb
    palm_rings = [
        (0.01, 0.036, 0.022, 0.0),
        (-0.03, 0.044, 0.024, 0.0),
        (-0.07, 0.042, 0.020, 0.0),
    ]
    create_continuous_limb(f"palm_{side}", palm_rings, mat, hand, subsurf=1)
    for fi, fx in enumerate([-0.028, -0.010, 0.009, 0.027]):
        flen = 0.062 if fi in (1, 2) else 0.052
        f_rings = [(0.0, 0.009, 0.009, 0.0), (-flen * 0.6, 0.008, 0.008, -0.008), (-flen, 0.005, 0.005, -0.02)]
        f_obj = create_continuous_limb(f"finger_{side}_{fi}", f_rings, mat, hand, subsurf=0)
        f_obj.location = (fx, 0, -0.065)
    t_rings = [(0.0, 0.011, 0.011, 0.0), (-0.042, 0.007, 0.007, -0.012)]
    t_obj = create_continuous_limb(f"thumb_{side}", t_rings, mat, hand, subsurf=0)
    t_obj.location = (-side_num * 0.04, -0.01, -0.025)
    t_obj.rotation_euler = (0.3, -side_num * 0.5, 0)
    return hand


def create_sculpted_boot(side, mat, sole_mat, parent):
    boot = make_empty(f"boot_{side}", (0, 0, -0.415), parent=parent)
    boot_rings = [
        (0.03, 0.052, 0.054, 0.0),    # ankle
        (-0.02, 0.056, 0.085, -0.028), # instep
        (-0.06, 0.060, 0.115, -0.048), # mid foot
        (-0.085, 0.056, 0.110, -0.052), # sole
    ]
    create_continuous_limb(f"boot_upper_{side}", boot_rings, mat, boot, subsurf=1)
    sole_rings = [
        (-0.075, 0.062, 0.118, -0.052),
        (-0.098, 0.062, 0.118, -0.052),
    ]
    create_continuous_limb(f"boot_sole_{side}", sole_rings, sole_mat, boot, subsurf=0)


def build_fighter(cfg):
    clear_scene()
    cid = cfg["id"]
    build = cfg["build"]
    scale_mult = 1.1 if build == "heavy" else 0.95 if build == "slim" else 1.02
    w_mult = 1.18 if build == "heavy" else 0.88 if build == "slim" else 1.03

    skin_mat = make_mat("Skin", cfg["skin"], roughness=0.44, metallic=0.02, tex_mode="skin")
    top_mat = make_mat("Top", cfg["top"], roughness=0.72, tex_mode="cyber" if cfg.get("cybernetic") else "fabric")
    pants_mat = make_mat("Pants", cfg["pants"], roughness=0.76, tex_mode="fabric")
    belt_mat = make_mat("Belt", cfg["belt"], roughness=0.42, tex_mode="leather")
    shoe_mat = make_mat("Shoe", cfg["shoe"], roughness=0.38, tex_mode="leather")
    sole_mat = make_mat("Sole", "#09090b", roughness=0.85)
    glove_mat = make_mat(
        "Glove",
        cfg["glove"],
        roughness=0.22 if cfg.get("cybernetic") else 0.45,
        metallic=0.88 if cfg.get("cybernetic") else 0.06,
        tex_mode="cyber" if cfg.get("cybernetic") else "leather",
    )
    stripe_mat = make_mat("Stripe", cfg["stripe"], roughness=0.55, tex_mode="fabric")
    hair_mat = make_mat("Hair", cfg["hair"], roughness=0.65)

    root = make_empty("fighter_root", (0, 0, 0))
    hips = make_empty("hips", (0, 0, 0.96), parent=root)

    # Pelvis & Belt
    pelvis_rings = [
        (-0.10, 0.175 * w_mult, 0.115, 0.0),
        (0.0, 0.185 * w_mult, 0.122, 0.0),
        (0.11, 0.162 * w_mult, 0.110, 0.0),
    ]
    create_continuous_limb("pelvis", pelvis_rings, pants_mat, hips, subsurf=1)
    create_cylinder("belt", 0.178 * w_mult, 0.065, belt_mat, loc=(0, 0, 0.095), scale=(1.0, 0.72, 1.0), parent=hips)

    # Torso
    torso = make_empty("torso", (0, 0, 0.11), parent=hips)
    has_gi = cid in ("akira", "claire", "omega")
    create_sculpted_torso(w_mult, top_mat, torso, has_gi=has_gi)

    # Signature Outfits
    if cid == "akira":
        # Sculpted hanging black belt ties (no z-fighting chest cylinder)
        create_hair_lock("belt_tie_L", belt_mat, hips, (-0.06, -0.13, 0.08), (math.pi + 0.15, 0, 0.22), length=0.22, radius=0.022)
        create_hair_lock("belt_tie_R", belt_mat, hips, (0.06, -0.13, 0.08), (math.pi + 0.15, 0, -0.25), length=0.25, radius=0.022)
        # V-neck collar trim
        create_cylinder("collar_L", 0.020, 0.30, stripe_mat, loc=(-0.055 * w_mult, -0.115, 0.37), rot=(0.2, 0, -0.28), parent=torso)
        create_cylinder("collar_R", 0.020, 0.30, stripe_mat, loc=(0.055 * w_mult, -0.115, 0.37), rot=(0.2, 0, 0.28), parent=torso)
    elif cid in ("claire", "omega"):
        skirt_rings = [
            (0.09, 0.178 * w_mult, 0.125, 0.0),
            (-0.12, 0.22 * w_mult, 0.155, 0.01),
            (-0.34, 0.27 * w_mult, 0.185, 0.02),
        ]
        create_continuous_limb("coat_skirt", skirt_rings, top_mat, hips, subsurf=1)
        if cfg.get("cybernetic"):
            core_mat = make_mat("Core", "#ff1e42", roughness=0.1, metallic=0.9, emission_hex="#ff1e42", emission_strength=3.5)
            create_sphere("omega_core", 0.068, core_mat, loc=(0, -0.145, 0.37), scale=(1.0, 0.45, 1.0), parent=torso, subsurf=1)
            pauldron_mat = make_mat("Pauldron", "#334155", roughness=0.25, metallic=0.9, tex_mode="cyber")
            create_sphere("pauldron_L", 0.115, pauldron_mat, loc=(-0.27 * w_mult, 0, 0.46), scale=(1.1, 1.1, 0.65), parent=torso, subsurf=1)
            create_sphere("pauldron_R", 0.115, pauldron_mat, loc=(0.27 * w_mult, 0, 0.46), scale=(1.1, 1.1, 0.65), parent=torso, subsurf=1)
    elif cid == "koa":
        piupiu_mat = make_mat("Piupiu", "#a16207", roughness=0.72, tex_mode="leather")
        piupiu_rings = [(0.08, 0.19 * w_mult, 0.13, 0.0), (-0.24, 0.25 * w_mult, 0.17, 0.0)]
        create_continuous_limb("piupiu", piupiu_rings, piupiu_mat, hips, subsurf=1)

    # Head Group (tucked into torso at z=0.50 so neck connects seamlessly)
    head_group = make_empty("headGroup", (0, 0, 0.50), parent=torso)
    create_sculpted_head(skin_mat, head_group)

    # Ears
    create_sphere("ear_L", 0.024, skin_mat, loc=(-0.108, 0.005, 0.19), scale=(0.4, 0.75, 1.25), parent=head_group, subsurf=0)
    create_sphere("ear_R", 0.024, skin_mat, loc=(0.108, 0.005, 0.19), scale=(0.4, 0.75, 1.25), parent=head_group, subsurf=0)

    # Detailed Eyes (Sclera + Colored Iris + Pupil)
    sclera_mat = make_mat("Sclera", "#f8fafc", roughness=0.12)
    iris_color = "#ff1e42" if cfg.get("cybernetic") else "#1e3a8a" if cid == "claire" else "#38bdf8" if cid == "asher" else "#3b2314"
    iris_mat = make_mat("Iris", iris_color, roughness=0.08, emission_hex="#ff1e42" if cfg.get("cybernetic") else None, emission_strength=3.0 if cfg.get("cybernetic") else 0.0)
    pupil_mat = make_mat("Pupil", "#050508", roughness=0.05)
    for sx, sname in [(-0.040, "L"), (0.040, "R")]:
        create_sphere(f"sclera_{sname}", 0.017, sclera_mat, loc=(sx, -0.098, 0.200), scale=(1.2, 0.6, 0.78), parent=head_group, subsurf=0)
        create_sphere(f"iris_{sname}", 0.011, iris_mat, loc=(sx, -0.106, 0.200), scale=(1.0, 0.5, 1.0), parent=head_group, subsurf=0)
        create_sphere(f"pupil_{sname}", 0.0055, pupil_mat, loc=(sx, -0.111, 0.200), scale=(1.0, 0.4, 1.0), parent=head_group, subsurf=0)

    # Sculpted Furrowed Eyebrows (fighting intensity!)
    create_cylinder("brow_L", 0.0065, 0.048, hair_mat, loc=(-0.042, -0.110, 0.222), rot=(0, math.pi / 2 + 0.22, 0), parent=head_group)
    create_cylinder("brow_R", 0.0065, 0.048, hair_mat, loc=(0.042, -0.110, 0.222), rot=(0, math.pi / 2 - 0.22, 0), parent=head_group)

    # Expressive Mouth (natural lip tone, focused grit)
    mouth_mat = make_mat("Mouth", "#8c433e", roughness=0.35)
    create_cylinder("mouth", 0.006, 0.040, mouth_mat, loc=(0, -0.115, 0.140), rot=(0, math.pi / 2, 0.08 if cid == "ace" else 0), parent=head_group)

    # Sunglasses / Cyber Implants
    if cid == "ace":
        shades_mat = make_mat("Shades", "#050508", roughness=0.06, metallic=0.92)
        create_cylinder("shades_L", 0.024, 0.012, shades_mat, loc=(-0.040, -0.118, 0.200), rot=(math.pi / 2, 0, 0), parent=head_group)
        create_cylinder("shades_R", 0.024, 0.012, shades_mat, loc=(0.040, -0.118, 0.200), rot=(math.pi / 2, 0, 0), parent=head_group)
        create_cylinder("shades_bridge", 0.005, 0.095, shades_mat, loc=(0, -0.121, 0.206), rot=(0, math.pi / 2, 0), parent=head_group)
    elif cfg.get("cybernetic"):
        visor_mat = make_mat("Visor", "#ff1e42", roughness=0.1, metallic=0.8, emission_hex="#ff1e42", emission_strength=2.5)
        create_cylinder("visor", 0.016, 0.14, visor_mat, loc=(0, -0.112, 0.200), rot=(0, math.pi / 2, 0), parent=head_group)

    # Sculpted Layered Hair / Hats (covering full crown & forehead bangs!)
    hs = cfg.get("hairStyle", "short")
    if hs == "short":
        create_sphere("hair_cap", 0.118, hair_mat, loc=(0, 0.01, 0.265), scale=(1.02, 1.08, 0.78), parent=head_group, subsurf=1)
        # Swept-back martial-arts hair locks (pointing backward +Y, not straight up!)
        for i in range(9):
            ang = -1.1 + (i / 8.0) * 2.2
            lx = math.sin(ang) * 0.085
            ly = -0.02 + abs(math.cos(ang)) * 0.04
            create_hair_lock(f"hair_lock_{i}", hair_mat, head_group, (lx, ly, 0.29), (0.85, 0, -ang * 0.4), length=0.14, radius=0.036)
        for bx in [-0.055, -0.018, 0.018, 0.055]:
            create_hair_lock(f"bang_{bx}", hair_mat, head_group, (bx, -0.092, 0.262), (math.pi - 0.32, 0, bx * 1.4), length=0.075, radius=0.020)
        if cid == "akira":
            create_cylinder("headband", 0.118, 0.028, stripe_mat, loc=(0, -0.002, 0.242), parent=head_group)
            create_hair_lock("hb_tail_L", stripe_mat, head_group, (-0.03, 0.12, 0.23), (1.35, 0, 0.25), length=0.26, radius=0.015)
            create_hair_lock("hb_tail_R", stripe_mat, head_group, (0.03, 0.12, 0.23), (1.45, 0, -0.22), length=0.30, radius=0.015)
    elif hs == "pompadour":
        create_sphere("hair_cap", 0.116, hair_mat, loc=(0, 0.01, 0.265), scale=(0.98, 1.05, 0.75), parent=head_group, subsurf=1)
        create_hair_lock("pomp_wave", hair_mat, head_group, (0, -0.085, 0.28), (0.35, 0, 0), length=0.20, radius=0.065)
    elif hs == "afro":
        create_sphere("afro_base", 0.155, hair_mat, loc=(0, 0.015, 0.26), parent=head_group, subsurf=1)
        for i in range(12):
            ang = (i / 12.0) * math.pi * 2.0
            create_sphere(f"curl_{i}", 0.050, hair_mat, loc=(math.cos(ang) * 0.11, math.sin(ang) * 0.11 + 0.015, 0.28), parent=head_group, subsurf=0)
    elif hs == "tied_back":
        create_sphere("hair_cap", 0.118, hair_mat, loc=(0, 0.01, 0.26), scale=(1.0, 1.05, 0.8), parent=head_group, subsurf=1)
        create_sphere("bun", 0.058, hair_mat, loc=(0, 0.125, 0.20), parent=head_group, subsurf=1)
        beret_mat = make_mat("Beret", cfg.get("beretColor", "#1d4ed8"), roughness=0.72, tex_mode="fabric")
        create_cylinder("beret", 0.145, 0.050, beret_mat, loc=(0.022, 0.0, 0.33), rot=(0, -0.18, 0), parent=head_group)
    elif hs == "long_beanie":
        for sx in [-0.08, -0.03, 0.03, 0.08]:
            create_hair_lock(f"bang_{sx}", hair_mat, head_group, (sx, -0.090, 0.245), (math.pi - 0.3, 0, 0), length=0.095, radius=0.022)
        beanie_mat = make_mat("Beanie", cfg.get("beanieColor", "#dc2626"), roughness=0.78, tex_mode="fabric")
        create_sphere("beanie", 0.130, beanie_mat, loc=(0, 0.005, 0.275), scale=(1.0, 1.05, 0.92), parent=head_group, subsurf=1)
    elif hs == "fedora":
        fed_mat = make_mat("Fedora", cfg.get("fedoraColor", "#18181b"), roughness=0.28, metallic=0.78, tex_mode="cyber")
        create_cylinder("fedora_brim", 0.21, 0.015, fed_mat, loc=(0, -0.01, 0.29), parent=head_group)
        create_cylinder("fedora_crown", 0.118, 0.098, fed_mat, loc=(0, -0.005, 0.345), parent=head_group)
        band_mat = make_mat("FedBand", "#ff1e42", roughness=0.2, emission_hex="#ff1e42", emission_strength=2.0)
        create_cylinder("fedora_band", 0.121, 0.020, band_mat, loc=(0, -0.005, 0.308), parent=head_group)

    # Connected Muscular Arms (tucked into torso at x=0.21*w_mult + smooth joint overlap!)
    arm_mat = glove_mat if cfg.get("cybernetic") else skin_mat
    for side_name, side in [("L", -1), ("R", 1)]:
        shoulder = make_empty(f"arm{side_name}_shoulder", (side * 0.215 * w_mult, 0, 0.43), parent=torso)
        create_sphere(f"deltoid_cap_{side_name}", 0.082, top_mat if cid in ("akira", "claire", "omega") else arm_mat, loc=(0, 0, -0.02), scale=(1.05, 1.0, 1.2), parent=shoulder, subsurf=1)
        upper_rings = [
            (0.02, 0.070, 0.070, 0.0),
            (-0.06, 0.078, 0.074, 0.0),
            (-0.16, 0.066, 0.068, 0.0),
            (-0.26, 0.052, 0.052, 0.0),
        ]
        create_continuous_limb(f"upperArm_{side_name}", upper_rings, arm_mat, shoulder, subsurf=1, cap_top=True, cap_bot=False)

        elbow = make_empty(f"arm{side_name}_elbow", (0, 0, -0.255), parent=shoulder)
        create_sphere(f"elbow_blend_{side_name}", 0.052, arm_mat, loc=(0, 0, 0), parent=elbow, subsurf=1)
        fore_rings = [
            (0.02, 0.052, 0.052, 0.0),
            (-0.08, 0.056, 0.054, 0.0),
            (-0.18, 0.044, 0.042, 0.0),
            (-0.25, 0.036, 0.032, 0.0),
        ]
        create_continuous_limb(f"foreArm_{side_name}", fore_rings, arm_mat, elbow, subsurf=1, cap_top=False, cap_bot=True)
        create_sculpted_hand(side_name, glove_mat, elbow, is_boxing=(cfg.get("weapon") == "boxing_gloves"), is_cyber=cfg.get("cybernetic", False))

        # Signature Weapons
        if cfg.get("weapon") == "eskrima_sticks":
            wood_mat = make_mat("WoodStick", "#a16207", roughness=0.45, tex_mode="leather")
            create_cylinder(f"stick_{side_name}", 0.018, 0.64, wood_mat, loc=(0, -0.28, -0.26), rot=(math.pi / 2, 0, 0), parent=elbow)
        elif cfg.get("weapon") == "small_dull_foil" and side == 1:
            steel_mat = make_mat("DullSteel", "#cbd5e1", roughness=0.25, metallic=0.88)
            create_sphere("foil_guard", 0.052, steel_mat, loc=(0, -0.08, -0.26), scale=(1, 0.45, 1), parent=elbow, subsurf=1)
            create_cylinder("foil_blade", 0.012, 0.44, steel_mat, loc=(0, -0.30, -0.26), rot=(math.pi / 2, 0, 0), parent=elbow)
            create_sphere("foil_blunt_tip", 0.020, steel_mat, loc=(0, -0.52, -0.26), parent=elbow, subsurf=1)
        elif cfg.get("weapon") == "taiaha_staff" and side == 1:
            wood_mat = make_mat("TaiahaWood", "#78350f", roughness=0.5, tex_mode="leather")
            create_cylinder("taiaha", 0.022, 1.55, wood_mat, loc=(0, -0.26, -0.26), rot=(math.pi / 2, 0, 0), parent=elbow)

    # Continuous Sculpted Legs (Hip -> Quad -> Knee -> Calf -> Ankle + Sculpted Boot)
    for side_name, side in [("L", -1), ("R", 1)]:
        hip = make_empty(f"leg{side_name}_hip", (side * 0.112 * w_mult, 0, -0.05), parent=hips)
        thigh_rings = [
            (0.04, 0.095 * w_mult, 0.098, 0.0),
            (-0.15, 0.098 * w_mult, 0.102, 0.0),
            (-0.32, 0.080 * w_mult, 0.082, 0.0),
            (-0.43, 0.068 * w_mult, 0.070, 0.0),
        ]
        create_continuous_limb(f"thigh_{side_name}", thigh_rings, pants_mat, hip, subsurf=1, cap_top=True, cap_bot=False)

        knee = make_empty(f"leg{side_name}_knee", (0, 0, -0.425), parent=hip)
        create_sphere(f"knee_blend_{side_name}", 0.068 * w_mult, pants_mat, loc=(0, 0, 0), parent=knee, subsurf=1)
        shin_rings = [
            (0.02, 0.070 * w_mult, 0.072, 0.0),
            (-0.14, 0.078 * w_mult, 0.084, 0.008), # calf muscle
            (-0.30, 0.056 * w_mult, 0.058, 0.0),
            (-0.41, 0.048 * w_mult, 0.050, 0.0),
        ]
        create_continuous_limb(f"shin_{side_name}", shin_rings, pants_mat, knee, subsurf=1, cap_top=False, cap_bot=True)
        create_sculpted_boot(side_name, shoe_mat, sole_mat, knee)

    root.scale = (scale_mult, scale_mult, scale_mult)

    out_path = os.path.join(OUT_DIR, f"{cid}.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_apply=True,
        use_visible=True,
    )
    print(f"Exported {out_path}")
    return root


def render_preview(cfg_list):
    clear_scene()
    # Render Akira & OMEGA side by side in a studio scene to verify visually!
    preview_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets", "models", "preview_check.png"))
    # Build Akira
    build_fighter(cfg_list[0])
    # Add studio camera & lights to inspect
    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    cam_obj.location = (0.35, -2.4, 1.55)
    cam_obj.rotation_euler = (math.radians(82), 0, math.radians(8))
    bpy.context.scene.camera = cam_obj

    light_data = bpy.data.lights.new(name="Key", type="AREA")
    light_data.energy = 180
    light_obj = bpy.data.objects.new("Key", light_data)
    light_obj.location = (1.5, -2.0, 2.5)
    light_obj.rotation_euler = (math.radians(55), 0, math.radians(35))
    bpy.context.collection.objects.link(light_obj)

    bpy.context.scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "CYCLES"
    bpy.context.scene.render.resolution_x = 640
    bpy.context.scene.render.resolution_y = 640
    bpy.context.scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"Rendered preview to {preview_path}")


FIGHTERS = [
    {"id": "akira", "build": "athletic", "skin": "#f1c2a0", "top": "#f8fafc", "pants": "#f8fafc", "belt": "#111827", "shoe": "#1e293b", "glove": "#dc2626", "stripe": "#dc2626", "hair": "#111827", "hairStyle": "short", "weapon": "none"},
    {"id": "ace", "build": "athletic", "skin": "#e8b48e", "top": "#18181b", "pants": "#1e293b", "belt": "#78350f", "shoe": "#09090b", "glove": "#f59e0b", "stripe": "#dc2626", "hair": "#1c1917", "hairStyle": "pompadour", "weapon": "eskrima_sticks"},
    {"id": "bruno", "build": "athletic", "skin": "#6b3e26", "top": "#16a34a", "pants": "#f8fafc", "belt": "#facc15", "shoe": "#f8fafc", "glove": "#facc15", "stripe": "#facc15", "hair": "#111111", "hairStyle": "afro", "weapon": "none"},
    {"id": "claire", "build": "slim", "skin": "#f5d0bc", "top": "#1e3a8a", "pants": "#0f172a", "belt": "#d97706", "shoe": "#18181b", "glove": "#f8fafc", "stripe": "#facc15", "hair": "#92400e", "hairStyle": "tied_back", "beretColor": "#1d4ed8", "weapon": "small_dull_foil"},
    {"id": "ousmane", "build": "heavy", "skin": "#4a2c18", "top": "#1e40af", "pants": "#854d0e", "belt": "#dc2626", "shoe": "#1f2937", "glove": "#f59e0b", "stripe": "#f59e0b", "hair": "#111111", "hairStyle": "short", "weapon": "none"},
    {"id": "koa", "build": "heavy", "skin": "#b67c52", "top": "#78350f", "pants": "#451a03", "belt": "#a16207", "shoe": "#292524", "glove": "#b67c52", "stripe": "#dc2626", "hair": "#18181b", "hairStyle": "short", "weapon": "taiaha_staff"},
    {"id": "asher", "build": "athletic", "skin": "#f0c8b0", "top": "#0284c7", "pants": "#1e293b", "belt": "#38bdf8", "shoe": "#f8fafc", "glove": "#dc2626", "stripe": "#38bdf8", "hair": "#b45309", "hairStyle": "long_beanie", "beanieColor": "#dc2626", "weapon": "boxing_gloves"},
    {"id": "omega", "build": "heavy", "skin": "#94a3b8", "top": "#09090b", "pants": "#18181b", "belt": "#ff1e42", "shoe": "#09090b", "glove": "#334155", "stripe": "#ff1e42", "hair": "#09090b", "hairStyle": "fedora", "fedoraColor": "#18181b", "cybernetic": True, "weapon": "none"},
]

if "--preview" in sys.argv:
    render_preview(FIGHTERS)
else:
    glb_map = {}
    for f in FIGHTERS:
        build_fighter(f)
        glb_path = os.path.join(OUT_DIR, f"{f['id']}.glb")
        with open(glb_path, "rb") as fp:
            glb_map[f["id"]] = base64.b64encode(fp.read()).decode("ascii")

    js_out = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src", "data", "models_glb.js"))
    with open(js_out, "w", encoding="utf-8") as fp:
        fp.write("// Auto-generated by Blender 5.3.0 (scripts/build_sots_models.py)\n")
        fp.write("window.SOTS = window.SOTS || {};\n")
        fp.write("window.SOTS.GLB_DATA = " + json.dumps(glb_map) + ";\n")
    print(f"Bundled all 8 Blender GLB models into {js_out}")
