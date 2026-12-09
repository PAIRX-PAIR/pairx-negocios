# PairX · escena del hero: laptop + rocas cristalinas (Blender 4.5, Cycles)
# Uso: blender -b -P build_hero.py -- --scale 100 --samples 64 --out <carpeta>
# Genera 3 capas PNG transparentes (laptop, roca superior, roca inferior), el .blend y
# screen.json con las 4 esquinas de la pantalla proyectadas (para poner la web real encima).
import bpy, bmesh, math, random, json, sys, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default
SCALE = int(arg("--scale", "100")); SAMPLES = int(arg("--samples", "64")); ONLY = arg("--only", "").split(",") if "--only" in argv else None; OUT = arg("--out", ".")
os.makedirs(OUT, exist_ok=True)

# ---------- limpiar ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception: pass
sc.render.film_transparent = True
sc.render.resolution_x = 1600; sc.render.resolution_y = 1280
sc.render.resolution_percentage = SCALE
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"

def hexc(h, a=1.0):
    h = h.lstrip("#"); r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c ** 2.2
    return (f(r), f(g), f(b), a)

# ---------- materiales ----------
def mat(name, color, metal=0.0, rough=0.5, spec=0.5, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    try: b.inputs["Coat Weight"].default_value = coat
    except Exception: pass
    return m

alu = mat("alu", hexc("#e8b3ab"), metal=1.0, rough=0.3)
alu_dark = mat("alu_dark", hexc("#3a1a2c"), metal=1.0, rough=0.35)
black_glass = mat("bezel", hexc("#050408"), metal=0.0, rough=0.08, coat=0.6)
key_mat = mat("keys", hexc("#1b1620"), metal=0.0, rough=0.55)
pad_mat = mat("pad", hexc("#c98e8a"), metal=0.8, rough=0.25)
hinge_mat = mat("hinge", hexc("#17121b"), metal=1.0, rough=0.4)

screen_mat = bpy.data.materials.new("screen_holdout"); screen_mat.use_nodes = True
nt = screen_mat.node_tree; nt.nodes.clear()
ho = nt.nodes.new("ShaderNodeHoldout"); out = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(ho.outputs[0], out.inputs["Surface"])

rock_mat = bpy.data.materials.new("rock"); rock_mat.use_nodes = True
rn = rock_mat.node_tree; bsdf = rn.nodes["Principled BSDF"]
bsdf.inputs["Metallic"].default_value = 0.0; bsdf.inputs["Roughness"].default_value = 0.34
try: bsdf.inputs["Coat Weight"].default_value = 0.5; bsdf.inputs["Coat Roughness"].default_value = 0.15
except Exception: pass
tcr = rn.nodes.new("ShaderNodeTexCoord"); sep = rn.nodes.new("ShaderNodeSeparateXYZ")
rmp = rn.nodes.new("ShaderNodeMapRange"); rmp.inputs["From Min"].default_value = -1.0; rmp.inputs["From Max"].default_value = 1.0
ramp = rn.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = hexc("#1e0208"); ramp.color_ramp.elements[1].color = hexc("#c4183e")
ramp.color_ramp.elements.new(0.5).color = hexc("#6a0c22")
rn.links.new(tcr.outputs["Object"], sep.inputs[0]); rn.links.new(sep.outputs["Z"], rmp.inputs["Value"])
rn.links.new(rmp.outputs[0], ramp.inputs["Fac"]); rn.links.new(ramp.outputs[0], bsdf.inputs["Base Color"])
lw = rn.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.5
mul = rn.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 0.7
rn.links.new(lw.outputs["Fresnel"], mul.inputs[0])
rn.links.new(mul.outputs[0], bsdf.inputs["Emission Strength"])
bsdf.inputs["Emission Color"].default_value = hexc("#0a4dff")
# ---------- objetos ----------
def box(name, size, loc, material, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    if bevel:
        bm = o.modifiers.new("bev", "BEVEL"); bm.width = bevel; bm.segments = 4
    bpy.ops.object.shade_smooth()
    return o

root = bpy.data.objects.new("laptop_root", None); bpy.context.collection.objects.link(root)
parts = []
base = box("base", (0.36, 0.25, 0.016), (0, 0, 0.008), alu, 0.004); parts.append(base)
deck = box("deck", (0.33, 0.125, 0.0014), (0, 0.045, 0.0165), black_glass, 0.0004); parts.append(deck)
# teclas: una sola malla con 14 x 5 cubos
km = bpy.data.meshes.new("keys"); kbm = bmesh.new()
for r in range(5):
    for c in range(14):
        m = Matrix.Translation((-0.1495 + c * 0.0229, 0.0925 - r * 0.0229, 0.0182)) @ Matrix.Diagonal((0.0188, 0.0188, 0.003, 1))
        bmesh.ops.create_cube(kbm, size=1.0, matrix=m)
kbm.to_mesh(km); kbm.free()
key = bpy.data.objects.new("key", km); bpy.context.collection.objects.link(key)
key.data.materials.append(key_mat)
kb = key.modifiers.new("bev", "BEVEL"); kb.width = 0.0007; kb.segments = 2
parts.append(key)
pad = box("pad", (0.11, 0.07, 0.0008), (0, -0.065, 0.0163), pad_mat, 0.003); parts.append(pad)
# tapa (origen en la bisagra, apunta a -Y cuando está cerrada)
hinge_pt = Vector((0, 0.125, 0.0175))
lid_empty = bpy.data.objects.new("lid_pivot", None); bpy.context.collection.objects.link(lid_empty)
lid_empty.location = hinge_pt; lid_empty.rotation_euler = (math.radians(-107), 0, 0)
lid = box("lid", (0.36, 0.25, 0.008), (0, -0.125, 0.004), alu, 0.004)
bez = box("bezel", (0.352, 0.242, 0.0004), (0, -0.125, -0.0002), black_glass, 0.0)
scr = box("screen", (0.332, 0.208, 0.0001), (0, -0.131, -0.0006), screen_mat, 0.0)
cam_dot = box("dot", (0.003, 0.003, 0.0003), (0, -0.0075, -0.0007), alu_dark, 0.0)
for o in (lid, bez, scr, cam_dot): o.parent = lid_empty
hinge = None
bpy.ops.mesh.primitive_cylinder_add(radius=0.0045, depth=0.30, location=(0, 0.125, 0.0175), rotation=(0, math.radians(90), 0))
hinge = bpy.context.active_object; hinge.name = "hinge"; hinge.data.materials.append(hinge_mat); bpy.ops.object.shade_smooth()
parts.append(hinge)
for o in parts + [lid_empty]: o.parent = root
root.location = (0.0, 0.0, 0.0)
root.rotation_euler = (math.radians(7), math.radians(-4), math.radians(-27))

# ---------- rocas ----------
def rock(name, loc, size, seed, rot):
    random.seed(seed)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=loc)
    o = bpy.context.active_object; o.name = name
    bm = bmesh.new(); bm.from_mesh(o.data)
    big = [Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))).normalized() for _ in range(5)]
    for v in bm.verts:
        n = v.co.normalized()
        spike = max(0.0, max(n.dot(d) for d in big)) ** 6          # picos grandes tipo cristal
        v.co = n * (0.82 + 0.5 * spike + random.uniform(-0.07, 0.07)) * Vector((1.0, 0.74, 0.62))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    o.scale = (size, size, size); o.rotation_euler = rot
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    o.data.materials.append(rock_mat)
    bpy.ops.object.shade_flat()
    return o
rock_top = rock("rock_top", (0.36, -0.02, 0.40), 0.12, 7, (0.6, 0.4, 0.9))
rock_bot = rock("rock_bot", (-0.10, -0.16, -0.02), 0.15, 21, (0.3, -0.5, 0.2))

# ---------- cámara y luces ----------
cam_d = bpy.data.cameras.new("cam"); cam_d.lens = 52
cam = bpy.data.objects.new("cam", cam_d); bpy.context.collection.objects.link(cam)
cam.location = (0.12, -1.05, 0.22); sc.camera = cam
tgt = bpy.data.objects.new("tgt", None); tgt.location = (0.0, 0.0, 0.1); bpy.context.collection.objects.link(tgt)
tc = cam.constraints.new("TRACK_TO"); tc.target = tgt; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"

def area(name, loc, energy, size, color, target=(0, 0, 0.1)):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.size = size; ld.color = color[:3]
    lo = bpy.data.objects.new(name, ld); bpy.context.collection.objects.link(lo); lo.location = loc
    t = lo.constraints.new("TRACK_TO"); t.target = tgt; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"
    return lo
area("key", (-0.7, -0.8, 0.8), 140, 0.9, (1.0, 0.78, 0.9))
area("rim_blue", (0.9, 0.6, 0.5), 260, 0.7, (0.1, 0.35, 1.0))
area("fill_plum", (0.5, -0.9, -0.2), 60, 1.0, (0.85, 0.3, 0.6))
area("top", (0.0, -0.2, 1.1), 45, 1.2, (1.0, 0.9, 1.0))

w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
wn = w.node_tree; bgn = wn.nodes["Background"]
gr = wn.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "LINEAR"
tcn = wn.nodes.new("ShaderNodeTexCoord"); mp = wn.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, math.radians(-90), 0)
cr = wn.nodes.new("ShaderNodeValToRGB")
cr.color_ramp.elements[0].color = hexc("#a5467c"); cr.color_ramp.elements[1].color = hexc("#fac7e1")
wn.links.new(tcn.outputs["Generated"], mp.inputs["Vector"]); wn.links.new(mp.outputs[0], gr.inputs["Vector"])
wn.links.new(gr.outputs["Fac"], cr.inputs["Fac"]); wn.links.new(cr.outputs[0], bgn.inputs["Color"])
bgn.inputs["Strength"].default_value = 0.9

# ---------- esquinas de la pantalla en píxeles ----------
bpy.context.view_layer.update()
W, H = sc.render.resolution_x, sc.render.resolution_y
mw = scr.matrix_world
lv = sorted(scr.data.vertices, key=lambda v: v.co.z)[:4]
near = [scr.matrix_world @ v.co for v in lv]
pts = []
for p in near:
    c = world_to_camera_view(sc, cam, p)
    pts.append((c.x * W, (1 - c.y) * H))
cx = sum(p[0] for p in pts) / 4; cy = sum(p[1] for p in pts) / 4
def ang(p): return math.atan2(p[1] - cy, p[0] - cx)
pts.sort(key=ang)  # sentido horario en pantalla: arriba-izq, arriba-der, abajo-der, abajo-izq (desde -135°)
# reordenar: empezar por la esquina con menor x+y
i0 = min(range(4), key=lambda i: pts[i][0] + pts[i][1]); pts = pts[i0:] + pts[:i0]
json.dump({"w": W, "h": H, "corners": [[round(x, 1), round(y, 1)] for x, y in pts]}, open(os.path.join(OUT, "screen.json"), "w"))

# ---------- render por capas ----------
LIGHT0 = {}
groups = {
    "laptop": [root] + parts + [lid_empty, lid, bez, scr, cam_dot],
    "rock_top": [rock_top], "rock_bot": [rock_bot],
}
def show(names):
    allobjs = set(sum(groups.values(), []))
    for o in allobjs:
        o.hide_render = o not in groups[names]
for layer in groups:
    if ONLY and layer not in ONLY: continue
    show(layer)
    isrock = layer.startswith('rock'); k = 0.24 if isrock else 1.0
    sc.render.resolution_x = int(1600 * (1.4 if isrock else 1)); sc.render.resolution_y = int(1280 * (1.4 if isrock else 1)); cam_d.sensor_width = 36 * (1.4 if isrock else 1)
    for lo in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        lo.data.energy = LIGHT0.setdefault(lo.name, lo.data.energy) * k
    sc.render.filepath = os.path.join(OUT, f"{layer}.png")
    bpy.ops.render.render(write_still=True)
for o in set(sum(groups.values(), [])): o.hide_render = False
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "hero.blend"))
print("LISTO", OUT)
