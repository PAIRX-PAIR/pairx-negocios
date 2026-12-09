# PairX · montañas cristalinas fijas del hero (arriba y abajo), Blender 4.5 Cycles
# Uso: blender -b -P build_mountains.py -- --scale 100 --samples 48 --out <carpeta>
# Genera mountain_bot.png (sube desde el borde inferior) y mountain_top.png (cuelga del borde superior).
# Cámara ortográfica de frente: lo que queda bajo z=0 se recorta con el borde del hero.
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, noise

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default):
    return argv[argv.index(name) + 1] if name in argv else default
SCALE = int(arg("--scale", "100")); SAMPLES = int(arg("--samples", "48")); OUT = arg("--out", ".")
ONLY = arg("--only", "").split(",") if "--only" in argv else None
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception: pass
sc.render.film_transparent = True
sc.render.resolution_x = 1800; sc.render.resolution_y = 900; sc.render.resolution_percentage = SCALE
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"

def hexc(h, a=1.0):
    h = h.lstrip("#"); return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (a,)

# ---------- material: rojo oscuro con facetas brillantes ----------
mat = bpy.data.materials.new("mountain"); mat.use_nodes = True
nt = mat.node_tree; bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Metallic"].default_value = 0.0; bsdf.inputs["Roughness"].default_value = 0.42
try: bsdf.inputs["Coat Weight"].default_value = 0.25; bsdf.inputs["Coat Roughness"].default_value = 0.12
except Exception: pass
tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -0.2; mr.inputs["From Max"].default_value = 1.1
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = hexc("#16020a"); ramp.color_ramp.elements[1].color = hexc("#d21f48")
ramp.color_ramp.elements.new(0.45).color = hexc("#5c0b20")
nt.links.new(tc.outputs["Object"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
nt.links.new(mr.outputs[0], ramp.inputs["Fac"]); nt.links.new(ramp.outputs[0], bsdf.inputs["Base Color"])

# ---------- montaña: malla con relieve de crestas ----------
def ridged(x, y, z, off):
    v = noise.noise(Vector((x + off, y + off * 0.7, z)), noise_basis="PERLIN_ORIGINAL")
    return 1.0 - abs(v) * 2.0

def mountain(name, seed, width, depth, height, peaks):
    random.seed(seed); off = seed * 3.1
    nx, ny = 24, 10
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    verts = [[None] * (ny + 1) for _ in range(nx + 1)]
    cs = [(random.uniform(-0.62, 0.62), random.uniform(0.55, 1.0)) for _ in range(peaks)]   # picos principales (x, altura relativa)
    for i in range(nx + 1):
        for j in range(ny + 1):
            u = (i / nx) * 2 - 1; v = (j / ny) * 2 - 1
            jx = random.uniform(-0.42, 0.42) / nx * 2 if 0 < i < nx else 0.0
            jy = random.uniform(-0.42, 0.42) / ny * 2 if 0 < j < ny else 0.0
            u += jx; v += jy
            x = u * width / 2; y = v * depth / 2
            m = max(0.0, 1 - u * u * 0.98) * max(0.0, 1 - v * v)           # sube hacia el centro
            peak = 0.0
            for cx, ch in cs:
                d = math.hypot((u - cx) * 1.6, v * 1.9)
                peak = max(peak, ch * max(0.0, 1 - d) ** 1.25)
            r = ridged(u * 1.7, v * 1.7, 0.0, off) * 0.5 + 0.5
            z = height * (0.62 * peak + 0.30 * m * r * r) + (random.random() - 0.5) * 0.16 * height
            z -= (1 - m) ** 2 * 0.45 * height                                  # caída profunda en los bordes
            verts[i][j] = bm.verts.new((x, y, z))
    for i in range(nx):
        for j in range(ny):
            bm.faces.new((verts[i][j], verts[i + 1][j], verts[i + 1][j + 1], verts[i][j + 1]))
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.data.materials.append(mat)
    for p in me.polygons: p.use_smooth = False
    return o

# ---------- cámara ortográfica y luces ----------
cam_d = bpy.data.cameras.new("cam"); cam_d.type = "ORTHO"; cam_d.ortho_scale = 2.0
cam = bpy.data.objects.new("cam", cam_d); bpy.context.collection.objects.link(cam)
cam.location = (0.0, -6.0, 0.5); cam.rotation_euler = (math.radians(90 - 11), 0, 0)
sc.camera = cam
tgt = bpy.data.objects.new("tgt", None); tgt.location = (0, 0, 0.45); bpy.context.collection.objects.link(tgt)

def area(name, loc, energy, size, color):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.size = size; ld.color = color[:3]
    lo = bpy.data.objects.new(name, ld); bpy.context.collection.objects.link(lo); lo.location = loc
    t = lo.constraints.new("TRACK_TO"); t.target = tgt; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"
    return lo
area("key", (-2.2, -2.6, 2.6), 170, 3.0, (1.0, 0.78, 0.9))
area("rim_blue", (2.6, 1.4, 1.2), 420, 1.8, (0.12, 0.38, 1.0))
area("rim_viol", (2.2, -2.4, 0.4), 110, 1.6, (0.62, 0.35, 1.0))
area("fill_plum", (0.0, -3.0, -0.8), 30, 3.0, (0.85, 0.3, 0.6))
under = area("under", (-1.6, -2.6, -0.2), 380, 2.6, (1.0, 0.55, 0.78))
under_blue = area("under_blue", (2.4, -1.2, -0.6), 360, 1.6, (0.2, 0.42, 1.0))

w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = hexc("#a5467c")
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35

bot = mountain("mountain_bot", 11, 2.4, 1.6, 1.15, 3)
top = mountain("mountain_top", 29, 2.0, 1.4, 1.0, 2)
top.rotation_euler = (0, math.radians(180), 0)          # colgante: patas arriba
top.location = (0, 0, 1.0)

def render(obj, other, fname, zshift):
    obj.hide_render = False; other.hide_render = True
    for l in (under, under_blue): l.hide_render = (obj is bot)
    tgt.location = (0, 0, zshift)
    cam.location = (0.0, -6.0, zshift + 6.0 * math.tan(math.radians(11)))
    sc.render.filepath = os.path.join(OUT, fname)
    bpy.ops.render.render(write_still=True)

if not ONLY or "bot" in ONLY:
    render(bot, top, "mountain_bot.png", 0.5)
if not ONLY or "top" in ONLY:
    render(top, bot, "mountain_top.png", 0.5)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "mountains.blend"))
print("LISTO", OUT)
