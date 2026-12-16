"""Render three transparent workshop models and save their Blender scene."""
from pathlib import Path
import math
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
output = root / 'public' / 'workshop'
output.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.render.resolution_x = 540
scene.render.resolution_y = 500
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.color_mode = 'RGBA'
scene.world.color = (.28, .34, .42)

def material(name, color, roughness, metallic):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metallic
    return mat

blue = material('Anodized blue', (.022, .20, .52), .27, .61)
ice = material('Cerulean enamel', (.075, .49, .85), .25, .48)
gold = material('Warm gold', (.96, .44, .092), .28, .51)
plate = material('Frosted blue acrylic', (.16, .56, .93), .32, .25)
plate.node_tree.nodes.get('Principled BSDF').inputs['Transmission Weight'].default_value = .58

def box(name, pos, dimensions, mat, radius=.055):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    bevel = obj.modifiers.new('Softened edges', 'BEVEL')
    bevel.width = radius
    bevel.segments = 4
    obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return obj

def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat('-Z', 'Y').to_euler()

bpy.ops.object.camera_add(location=(4.5, -6.4, 4))
camera = bpy.context.object
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 3.8
aim(camera, (0, 0, .7))
scene.camera = camera
for position, energy, size, color in [
    ((-3, -4, 6), 520, 4, (.85, .92, 1)),
    ((2, 4, 4), 660, 3, (.56, .78, 1)),
    ((4, -1, 2), 240, 2, (1, .83, .67)),
]:
    bpy.ops.object.light_add(type='AREA', location=position)
    lamp = bpy.context.object
    lamp.data.energy = energy
    lamp.data.shape = 'DISK'
    lamp.data.size = size
    lamp.data.color = color
    aim(lamp, (0, 0, .5))

groups = {}
def model(name):
    col = bpy.data.collections.new(name.title())
    scene.collection.children.link(col)
    groups[name] = col
    def add(*args, **kwargs):
        obj = box(*args, **kwargs)
        for previous in list(obj.users_collection):
            previous.objects.unlink(obj)
        col.objects.link(obj)
        return obj
    return add

add = model('explore')
for i in range(3):
    z = .17 + i*.54
    y = (i-1)*.23
    add('Acrylic research sheet', (0,y,z), (2.35,1.37,.11), plate)
    add('Guide', (-.38,y-.19,z+.07), (.79,.035,.04), ice,.01)
    add('Finding', (.53,y+.22,z+.075), (.34,.14,.08), gold if i==2 else blue,.025)
add = model('plan')
board = add('Blueprint panel', (0,0,.62), (2.5,1.58,.22), blue)
for x,y,w in [(-.55,-.34,.66),(-.49,.28,.8),(.55,.28,.65),(.53,-.34,.55)]:
    add('Blueprint block', (x,y,.75), (w,.31,.05), ice,.024)
add('First step marker', (-.55,-.34,.86), (.28,.22,.21), gold,.045)
add('Connecting route', (0,.28,.755), (.36,.035,.03), ice,.01)
add = model('build')
add('Foundation', (0,0,.10), (2.34,.72,.37), blue)
add('Left module', (-.89,0,.8), (.56,.71,1.17), ice)
add('Right module', (.89,0,.8), (.56,.71,1.17), blue)
add('Keystone', (0,0,1.49), (1.22,.72,.37), gold)

for name, collection in groups.items():
    for other in groups.values():
        other.hide_render = other != collection
        other.hide_viewport = other != collection
    scene.render.filepath = str(output / f'{name}.png')
    bpy.ops.render.render(write_still=True)

bpy.ops.wm.save_as_mainfile(filepath=str(root / 'assets' / 'workshop' / 'workshop-forms.blend'))
