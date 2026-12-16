"""Generate workshop particle targets from the same Blender meshes as the cards."""
from pathlib import Path
import random
import struct
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
source = root / 'assets/workshop/workshop-forms.blend'
camera = Vector((4.5, -6.4, 3.3)).to_track_quat('Z', 'Y').inverted()


def export(collection):
    rng = random.Random(collection.name)
    edges, faces = [], []
    for obj in collection.objects:
        vertices = [camera @ (obj.matrix_basis @ v.co) for v in obj.data.vertices]
        for edge in obj.data.edges:
            a, b = [vertices[i] for i in edge.vertices]
            edges.append((a, b, (b - a).length))
        obj.data.calc_loop_triangles()
        for triangle in obj.data.loop_triangles:
            a, b, c = [vertices[i] for i in triangle.vertices]
            faces.append((a, b, c, triangle.area))

    points = [a.lerp(b, rng.random()) for a, b, _ in
              rng.choices(edges, weights=[e[-1] for e in edges], k=2700)]
    for a, b, c, _ in rng.choices(faces, weights=[f[-1] for f in faces], k=3300):
        u, v = rng.random(), rng.random()
        if u + v > 1:
            u, v = 1 - u, 1 - v
        points.append(a + (b - a) * u + (c - a) * v)
    # Smaller GPU profiles draw only a prefix of the buffer.
    rng.shuffle(points)
    center = Vector([(min(axis) + max(axis)) / 2 for axis in zip(*points)])
    radius = max((p - center).length for p in points)
    target = root / 'public/hero/targets' / (collection.name.lower() + '.i16')
    with target.open('wb') as out:
        for point in points:
            out.write(struct.pack('<hhh', *(round(x * 32767 / radius) for x in point - center)))


with bpy.data.libraries.load(str(source), link=True) as (_, data):
    data.collections = ['Explore', 'Plan', 'Build']
try:
    for collection in data.collections:
        export(collection)
finally:
    bpy.data.batch_remove(ids=data.collections)
