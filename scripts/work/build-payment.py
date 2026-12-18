"""Original Payment hero. Run in Blender, including via MCP."""

import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'assets/work/payment'
PUBLIC = ROOT / 'public/work/payment'
SOURCE.mkdir(parents=True, exist_ok=True)
PUBLIC.mkdir(parents=True, exist_ok=True)

# Set PAYMENT_ERROR in the Blender execution namespace for the red cross variant.
error = globals().get('PAYMENT_ERROR', False)
asset = 'payment-error' if error else 'payment-hero'
previous = bpy.context.window.scene
scene = bpy.data.scenes.new('Quantum Digital — Payment')
bpy.context.window.scene = scene
model = bpy.data.collections.new('Payment — editable conceptual workflow')
scene.collection.children.link(model)



def material(name, color, metallic=0, roughness=.4):
    rgb = tuple(int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    linear = tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb)
    mat = bpy.data.materials.new('Payment ' + name)
    mat.use_nodes = True
    mat.diffuse_color = (*linear, 1)
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*linear, 1)
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    return mat


navy = material('Navy #0A2038', '#0A2038', .3)
blue = material('Blue #238BFF', '#238BFF', .2)
gold = material('Gold #F5B85B', '#F5B85B', .35)
paper = material('Warm paper #F7FBFF', '#F7FBFF', 0, .65)
ink = material('Panel #17334A', '#17334A')
ice = material('Ice #CCE9FA', '#CCE9FA', .15)
muted = material('Metadata #8FA8BA', '#8FA8BA')


def register(obj, name, mat):
    obj.name = name
    for collection in list(obj.users_collection):
        collection.objects.unlink(obj)
    model.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def box(name, location, dimensions, mat, bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = register(bpy.context.object, name, mat)
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        modifier = obj.modifiers.new('Rounded edges', 'BEVEL')
        modifier.width = bevel
        modifier.segments = 5
        obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return obj


def line(name, points, mat, radius=.018):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for vertex, coordinate in zip(spline.points, points):
        vertex.co = (*coordinate, 1)
    obj = bpy.data.objects.new(name, curve)
    model.objects.link(obj)
    curve.materials.append(mat)
    return obj


def disc(name, location, radius, mat, depth=.035):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24, radius=radius, depth=depth,
        location=location, rotation=(math.pi / 2, 0, 0),
    )
    return register(bpy.context.object, name, mat)



# Tilt the card and its inlays as one piece.
box('Card core', (0, 0, 0), (3.9, .18, 2.45), navy, .088)
box('Blue enamel', (0, -.1, 0), (3.87, .09, 2.42), blue, .044)
box('Chip', (-1.1, -.16, .15), (.73, .065, .54), gold, .032)
for x in [-1.23, -.97]:
    line('Contact seam', [(x, -.195, -.115), (x, -.195, .41)], navy, .011)
for z in [.07, .23]:
    for x in [-1.45, -.97]:
        line('Contact seam', [(x, -.195, z), (x+.22, -.195, z)], navy, .011)
for i in range(3):
    r = .18 + .105*i
    line('Contactless', [(-.68+r*math.cos(j/20), -.17, .15+r*math.sin(j/20)) for j in range(-14,15)], paper, .026)
for i in range(12):
    disc('Masked digit', (-1.4+i*.16+i//4*.18, -.17, -.51), .046, paper)
box('Cardholder', (-.83, -.164, -.87), (1.25, .04, .084), ice, .019)
for i in range(3):
    line('Contour', [(.15+i*.39, -.16, 1.18), (1.9, -.16, -.84+i*.45)], ice, .012)
from mathutils import Euler
tilt = Euler((-.12, -.40, .10)).to_matrix()
for obj in model.objects:
    obj.matrix_world = tilt.to_4x4() @ obj.matrix_world
disc('Seal rim', (1.31, -.81, -.38), .79, navy, .21)
if error:
    coral = material('Error red', '#E63745')
    disc('Error seal', (1.31, -.95, -.38), .71, coral, .12)
    for angle in (-math.pi / 4, math.pi / 4):
        bar = box('Cross', (1.31, -1.05 + .003 * angle, -.38), (1.02, .10, .16), paper, .045)
        bar.rotation_euler.y = angle
else:
    disc('Approval seal', (1.31, -.95, -.38), .71, gold, .12)
    line('Check', [(.92,-1.035,-.37),(1.20,-1.035,-.64),(1.72,-1.035,-.08)],navy,.082)

scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = 1200
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'AgX'
world = bpy.data.worlds.new('Payment neutral studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.15, .2, .3, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = .45
scene.world = world
target = Vector((0, 0, 0))
for name, location, energy, size, color in [
    ('Soft key', (0, -6, 8), 900, 6, (1, .95, .86)),
    ('Blue rim', (4, 3, 6), 1100, 5, (.55, .76, 1)),
    ('Soft fill', (-5, -2, 3), 550, 4, (.75, .85, 1)),
]:
    bpy.ops.object.light_add(type='AREA', location=location)
    light = bpy.context.object
    light.name = 'Payment ' + name
    light.data.energy, light.data.size, light.data.color = energy, size, color
    light.rotation_euler = (target - light.location).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.camera_add(location=(4.2, -11, 5.4))
camera = bpy.context.object
camera.name = 'Payment hero initial camera'
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 5.65
camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
scene.camera = camera
scene.render.filepath = str(SOURCE / f'{asset}.png')

bpy.data.libraries.write(str(SOURCE / ('payment-error.blend' if error else 'payment.blend')), {scene}, compress=True)
bpy.ops.object.select_all(action='DESELECT')
for obj in list(model.objects):
    obj.select_set(True)
    if obj.type == 'CURVE':
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.convert(target='MESH')
bpy.ops.export_scene.gltf(
    filepath=str(PUBLIC / f'{asset}.glb'), export_format='GLB',
    use_active_scene=True, use_selection=True, export_apply=True, export_cameras=False, export_lights=False,
    export_texcoords=False,
)
bpy.ops.render.render(write_still=True)
bpy.context.window.scene = previous
