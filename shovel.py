"""Run from this directory with blender -b -P shovel.py."""
import bpy, json, math, pathlib
bpy.ops.wm.read_factory_settings(use_empty=True)
vertices=[]
faces=[]
for i in range(16):
    t=i/15
    for j in range(23):
        u=j/11-1
        vertices.append((.26*t-.13, .061*u**4+.019*t**3,.104*u*(1-.22*t)))
        k=len(vertices)-1
        if i*j: faces.append([k-24,k-23,k,k-1])
mesh=bpy.data.meshes.new('Fluted shovel')
mesh.from_pydata(vertices,[],faces)
obj=bpy.data.objects.new('Scoop',mesh)
bpy.context.collection.objects.link(obj)
obj.modifiers.new('Plate','SOLIDIFY').thickness=.005
bevel=obj.modifiers.new('Edge','BEVEL')
bevel.width=.0016
bevel.segments=2
m=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
m.calc_loop_triangles()
pathlib.Path(__file__).with_name('shovel.json').write_text(json.dumps([round(x,5) for tri in m.loop_triangles for j in tri.vertices for x in m.vertices[j].co]))
