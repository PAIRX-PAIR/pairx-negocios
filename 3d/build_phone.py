"""Marco de celular con pantalla transparente para el carrusel del portafolio.

blender -b -P 3d/build_phone.py   ->  media/phone-frame.webp (792x1638, alfa)

Medidas en px CSS del teléfono de 252x538; el lienzo es 264x546 (margen para botones).
"""
import math
import os

import bpy

PX = 0.01
W, H, R = 252, 538, 42
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "media", "phone-frame.webp")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def loop(w, h, r, z, n=24):
    """Contorno de rectángulo redondeado (siempre la misma cantidad de puntos)."""
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                       (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append(((cx + r * math.cos(a)) * PX, (cy + r * math.sin(a)) * PX, z * PX))
    return pts


def mesh(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob


def loft(name, profile, mat, w=W, h=H, r=R):
    """profile: lista de (margen hacia adentro, altura z) de afuera hacia adentro."""
    loops = [loop(w - 2 * d, h - 2 * d, r - d, z) for d, z in profile]
    n = len(loops[0])
    verts = [v for lp in loops for v in lp]
    faces = []
    for k in range(len(loops) - 1):
        a, b = k * n, (k + 1) * n
        for i in range(n):
            j = (i + 1) % n
            faces.append((a + i, a + j, b + j, b + i))
    return mesh(name, verts, faces, mat)


def material(name, color, metal, rough, spec=0.5, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Coat Weight"].default_value = coat
    return m


titanium = material("titanio", (0.46, 0.43, 0.42), 1.0, 0.24)
steel = material("canto", (0.62, 0.59, 0.57), 1.0, 0.14)
glass = material("vidrio", (0.003, 0.003, 0.004), 0.0, 0.12, spec=0.25)
black = material("isla", (0.0, 0.0, 0.0), 0.0, 0.35, spec=0.15)
lens = material("lente", (0.01, 0.02, 0.07), 0.6, 0.05, coat=1.0)

# Aro de titanio: canto redondeado + filo pulido
loft("aro", [(0, -14), (0, 0), (0.25, 4), (0.8, 7.2), (1.7, 9.2), (2.8, 10.2), (3.9, 10.4)], titanium)
loft("filo", [(3.9, 10.4), (4.3, 11.2), (4.8, 10.4)], steel)
# Bisel de vidrio negro; hacia adentro queda el hueco transparente de la pantalla
loft("bisel", [(4.8, 10.4), (5.4, 10.9), (9.4, 10.9), (10, 10.2)], glass)

# Botones laterales (x, desde arriba, alto)
for side, top, tall in ((-1, 96, 26), (-1, 140, 48), (-1, 198, 48), (1, 160, 78)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(side * (W / 2 + 0.6) * PX, (H / 2 - top - tall / 2) * PX, -2 * PX))
    c = bpy.context.object
    c.scale = (5 * PX, tall * PX, 12 * PX)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bv = c.modifiers.new("b", "BEVEL")
    bv.width, bv.segments = 2.3 * PX, 6
    bpy.ops.object.shade_smooth()
    c.data.materials.append(titanium)


def pill(name, w, h, cx, cy, z, mat):
    pts = [(x + cx * PX, y + cy * PX, zz) for x, y, zz in loop(w, h, h / 2 - 0.01, z)]
    return mesh(name, pts, [tuple(range(len(pts)))], mat, smooth=False)


island_y = H / 2 - 29
pill("isla", 76, 22, 0, island_y, 11.0, black)
pill("lente", 9, 9, 25, island_y, 11.3, lens)
pill("lente2", 3.4, 3.4, 25, island_y, 11.6, black)

# Cámara frontal ortográfica
cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.sensor_fit = "VERTICAL"
cam_data.ortho_scale = 546 * PX
cam = bpy.data.objects.new("cam", cam_data)
cam.location = (0, 0, 20)
scene.collection.objects.link(cam)
scene.camera = cam

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.09, 0.07, 0.08, 1)
bg.inputs["Strength"].default_value = 1.0


def softbox(loc, size_x, size_y, power, color=(1, 1, 1)):
    ld = bpy.data.lights.new("l", "AREA")
    ld.shape, ld.size, ld.size_y = "RECTANGLE", size_x, size_y
    ld.energy, ld.color = power, color
    ob = bpy.data.objects.new("l", ld)
    ob.location = loc
    ob.rotation_euler = (-ob.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)


softbox((-5.0, 1.0, 1.6), 0.9, 7.0, 190)                    # raya larga a la izquierda
softbox((5.0, -0.6, 1.4), 0.6, 6.0, 130, (1.0, 0.82, 0.92))  # contraluz rosado a la derecha
softbox((0.4, 6.0, 2.2), 4.0, 0.8, 120)                     # arriba
softbox((-0.6, -6.0, 2.0), 3.0, 0.6, 60, (0.75, 0.82, 1.0))  # abajo, azulado
softbox((-3.5, 4.0, 5.0), 1.5, 1.5, 40)                     # brillo diagonal

scene.render.engine = "CYCLES"
scene.cycles.samples = 160
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 792, 1638
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 92
scene.render.filepath = os.path.abspath(OUT)
bpy.ops.render.render(write_still=True)
print("OK", scene.render.filepath)
