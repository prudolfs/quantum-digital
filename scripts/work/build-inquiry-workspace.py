"""Build the Inquiry Workspace hero with blender -b -P scripts/work/build-inquiry-workspace.py."""
import json
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'assets/work/inquiry-workspace'
PUBLIC = ROOT / 'public/work/inquiry-workspace'
SOURCE.mkdir(parents=True, exist_ok=True)
PUBLIC.mkdir(parents=True, exist_ok=True)

if not bpy.app.background:
    raise RuntimeError('Run this generator in a background Blender process.')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Quantum Digital — Inquiry Workspace'
model = bpy.data.collections.new('Inquiry board and follow-up')
scene.collection.children.link(model)
bpy.context.preferences.filepaths.save_version = 0

def material(name, color, metallic=0, roughness=.4):
    rgb = tuple(int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    linear = tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb)
    mat = bpy.data.materials.new('Inquiry ' + name)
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
        modifier.segments = 1 if bevel < .03 else 2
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



# Three standing rails share a weighted base. Each inquiry is a removable slip.
box('Desktop plinth', (-.25, .26, .19), (4.72, 1.36, .34), navy, .14)
box('Brass inset rail', (-.25, -.435, .22), (3.85, .035, .045), gold, .012)
for lane, (x, accent, count) in enumerate([(-1.76, blue, 3), (-.27, gold, 1), (1.22, ice, 2)]):
    box('Column spine', (x, .31, 1.75), (1.37, .25, 2.94), ink, .10)
    box('Column face', (x, .15, 1.74), (1.20, .09, 2.66), navy, .06)
    box('Status marker', (x, .075, 2.91), (.64, .09, .12), accent, .045)
    for row in range(count):
        z = 2.43 - row * .69
        box('Inquiry slip', (x, .015, z), (1.02, .15, .55), paper, .065)
        disc('Status pin', (x-.32, -.073, z+.10), .06, accent)
        box('Inquiry subject', (x+.09, -.076, z+.1), (.48, .025, .055), ink, .01)
        box('Inquiry excerpt', (x-.03, -.076, z-.075), (.68, .025, .04), muted, .01)

# A slip pulled forward opens into a larger summary and a private conversation.
box('Expanded inquiry', (-.30, -.80, 1.33), (1.83, .20, 1.38), ice, .09)
box('Summary accent', (-1.10, -.91, 1.34), (.075, .035, 1.07), blue, .025)
for z, width, material in [(1.74,.81,navy),(1.49,1.27,muted),(1.33,1.08,muted),(1.17,.73,muted)]:
    box('Summary line', (-.94+width/2, -.918, z), (width,.035,.065), material, .012)
box('Follow-up tab', (-.66, -.92, .91), (.57, .045, .15), gold, .035)

def bubble(name, x, y, z, width, height, surface):
    box(name, (x,y,z), (width,.20,height), surface, .095)
    tail = box(name+' tail', (x-width*.27,y,z-height*.39), (.26,.16,.26), surface,.025)
    tail.rotation_euler.y = math.radians(45)

bubble('Private note', 2.04, -.04, 2.40, 1.49, .85, blue)
for i, width in enumerate([.88, .61]):
    box('Note line', (1.62+width/2,-.16,2.52-i*.20),(width,.035,.065),paper,.012)
bubble('Assistant reply', 2.06, -.46, 1.56, 1.26, .71, gold)
for x in [1.77,2.06,2.35]:
    disc('Reply dot', (x,-.575,1.58), .07, navy)
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = 1600
scene.render.resolution_y = 1400
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'AgX'
world = bpy.data.worlds.new('Inquiry neutral studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.15, .2, .3, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = .45
scene.world = world
target = Vector((-.03, .05, 1.77))
for name, location, energy, size, color in [
    ('Soft key', (0, -6, 8), 900, 6, (1, .95, .86)),
    ('Blue rim', (4, 3, 6), 1100, 5, (.55, .76, 1)),
    ('Soft fill', (-5, -2, 3), 550, 4, (.75, .85, 1)),
]:
    bpy.ops.object.light_add(type='AREA', location=location)
    light = bpy.context.object
    light.name = 'Inquiry ' + name
    light.data.energy, light.data.size, light.data.color = energy, size, color
    light.rotation_euler = (target - light.location).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.camera_add(location=(4.2, -11, 5.4))
camera = bpy.context.object
camera.name = 'Inquiry hero initial camera'
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 7.1
camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
scene.camera = camera
scene.render.filepath = str(SOURCE / 'inquiry-workspace-hero.png')

bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / 'inquiry-workspace-hero.blend'))
bpy.ops.object.select_all(action='DESELECT')
for obj in list(model.objects):
    obj.select_set(True)
    if obj.type == 'CURVE':
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.convert(target='MESH')
bpy.ops.export_scene.gltf(
    filepath=str(PUBLIC / 'inquiry-workspace-hero.glb'), export_format='GLB',
    use_selection=True, export_apply=True, export_cameras=False, export_lights=False,
    export_texcoords=False,
)
bpy.ops.render.render(write_still=True)
depsgraph = bpy.context.evaluated_depsgraph_get()
triangles = 0
for obj in model.objects:
    if obj.type == 'MESH':
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        triangles += len(mesh.loop_triangles)
        evaluated.to_mesh_clear()
(SOURCE / 'manifest.json').write_text(json.dumps({
    'blender': bpy.app.version_string,
    'camera': list(camera.location), 'target': list(target),
    'orthographicScale': camera.data.ortho_scale,
    'resolution': [1600, 1400], 'triangles': triangles,
    'glbBytes': (PUBLIC / 'inquiry-workspace-hero.glb').stat().st_size,
    'illustration': 'Three Kanban columns, an expanded inquiry summary and a private message exchange.',
}, indent=2) + '\n')
print('Inquiry Workspace exported:', triangles, 'triangles')
