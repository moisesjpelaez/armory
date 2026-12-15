"""Armory material parameters (arm_material_param) in MaterialX materials.

Blender's MaterialX export folds a parameter node (a Value or RGB node flagged
`arm_material_param`) into the surface value it feeds, so the exported document
cannot tell which surface values come from parameters. parameter_inputs() reads
the Blender node tree instead: it follows each flagged node's output to the
surface input (an arm_gbuffer.mtlx input) it ends up in. That surface value
becomes a shader parameter: one per surface input, set from script with
UniformsManager.setFloatValue() / setVec3Value() under the flagged node's name,
like the Cycles exporter's link.

A parameter node only counts when its output reaches the material's surface:
directly, through transforming nodes (math, mix, ...), through group nodes, or
through reroutes. Only a link into a surface node's own input (a surface value)
counts; a link into a normal or a texture's vector is not a surface value, and
a node whose output is not connected to the surface at all is not a parameter.
"""
import arm

if not arm.is_reload(__name__):
    arm.enable_reload(__name__)

# Surface input each node input sets: (node type, input name) -> arm_gbuffer.mtlx input.
# Input names are Blender 5.x's Principled BSDF, Diffuse BSDF and Emission inputs,
# which Blender's MaterialX export maps to ND_open_pbr_surface_surfaceshader's inputs.
SURFACE_INPUTS = {
    'BSDF_PRINCIPLED': {
        'Base Color': 'base_color',
        'Metallic': 'base_metalness',
        'Roughness': 'specular_roughness',
        'IOR': 'specular_ior',
        'Alpha': 'opacity',
        'Specular IOR Level': 'specular_weight',
        'Specular Tint': 'specular_color',
        'Anisotropic': 'specular_roughness_anisotropy',
        'Emission Color': 'emission_color',
        'Emission Strength': 'emission_luminance',
        'Transmission Weight': 'transmission_weight',
        'Coat Weight': 'coat_weight',
        'Coat Roughness': 'coat_roughness',
        'Coat IOR': 'coat_ior',
        'Coat Tint': 'coat_color',
        'Sheen Weight': 'fuzz_weight',
        'Sheen Roughness': 'fuzz_roughness',
        'Sheen Tint': 'fuzz_color',
        'Subsurface Weight': 'subsurface_weight',
        'Subsurface Radius': 'subsurface_radius',
        'Subsurface Scale': 'subsurface_radius_scale',
    },
    'BSDF_DIFFUSE': {
        'Color': 'base_color',
        'Roughness': 'specular_roughness',
    },
    'EMISSION': {
        'Color': 'emission_color',
        'Strength': 'emission_luminance',
    },
}

# Nodes that turn a value into another value: a link entering them continues
# from any of their outputs (a surface node is the end, see SURFACE_INPUTS)
TRANSFORMS = ('MATH', 'MIX', 'MIX_RGB', 'MAP_RANGE', 'VALTORGB', 'VECT_MATH', 'CLAMP', 'GAMMA',
              'BRIGHTCONTRAST', 'HUE_SAT', 'INVERT', 'SEPARATE_RGB', 'SEPARATE_COLOR',
              'COMBINE_RGB', 'COMBINE_COLOR', 'TEX_IMAGE', 'BUMP', 'NORMAL_MAP')

# Nodes that pass a value on unchanged
PASSTHROUGH = ('REROUTE', 'FRAME')

MAX_DEPTH = 64


def is_parameter(node) -> bool:
    """Whether `node` is flagged arm_material_param. The flag is the RNA BoolProperty
    the add-on adds to bpy.types.Node (props.py), which is also what the Cycles
    exporter reads; it is stored on the node itself, not as an ID property."""
    return bool(getattr(node, 'arm_material_param', False) or node.get('arm_material_param'))


def parameter_inputs(material) -> dict:
    """The material's parameters: surface input name -> link name.

    The link name is the flagged node's name, like the Cycles exporter's link
    ("EmissionStrength" for a Value node named EmissionStrength), so the same
    script code works in both renderers. When more than one flagged node reaches
    the same surface input, there is one surface value to set and the link is the
    surface input's own name instead."""
    tree = getattr(material, 'node_tree', None)
    if tree is None:
        return {}
    reached = {}  # surface input -> node names that reach it
    # The material's tree and every node group tree it uses; `trees` is the chain
    # of (tree, group node in the tree above it) from the material down.
    stack = [(tree, [(tree, None)])]
    visited = set()
    while stack:
        t, trees = stack.pop()
        if t.as_pointer() in visited:
            continue
        visited.add(t.as_pointer())
        for node in t.nodes:
            if is_parameter(node):
                for surface in _surface_inputs(node, trees, 0):
                    reached.setdefault(surface, []).append(node.name)
            if node.type == 'GROUP' and node.node_tree is not None:
                stack.append((node.node_tree, trees + [(node.node_tree, node)]))
    return {surface: names[0] if len(names) == 1 else surface for surface, names in reached.items()}


def _surface_inputs(node, trees, depth) -> set:
    """Surface inputs reached from `node`'s outputs in the current tree."""
    if depth > MAX_DEPTH:
        return set()
    tree = trees[-1][0]
    found = set()
    for link in tree.links:
        if not link.is_valid or link.is_muted or link.from_node != node:
            continue
        found |= _enter(link.to_node, link.to_socket, trees, depth + 1)
    return found


def _from_output(node, identifier, trees, depth) -> set:
    """Surface inputs reached from the output `identifier` of `node`."""
    if depth > MAX_DEPTH:
        return set()
    tree = trees[-1][0]
    found = set()
    for link in tree.links:
        if not link.is_valid or link.is_muted or link.from_node != node:
            continue
        if link.from_socket.identifier == identifier:
            found |= _enter(link.to_node, link.to_socket, trees, depth + 1)
    return found


def _enter(node, socket, trees, depth) -> set:
    """Surface inputs reached once a link in the current tree enters `node` at
    `socket`."""
    if node.type in PASSTHROUGH:
        return _surface_inputs(node, trees, depth)
    surface = SURFACE_INPUTS.get(node.type, {}).get(socket.name)
    if surface is not None:
        return {surface}
    if node.type == 'GROUP':
        return _through_group(node, socket, trees, depth)
    if node.type == 'GROUP_OUTPUT' and len(trees) > 1:
        # Leaving a group: continue from the group node's output of the same name
        group_node = trees[-1][1]
        return _from_output(group_node, socket.identifier, trees[:-1], depth + 1)
    if node.type in TRANSFORMS:
        return _surface_inputs(node, trees, depth)
    return set()


def _through_group(group_node, socket, trees, depth) -> set:
    """Surface inputs a link entering `group_node` at `socket` reaches: the
    group's own node tree is entered at the matching Group Input output."""
    inner = group_node.node_tree
    if inner is None or socket is None or any(tree.as_pointer() == inner.as_pointer() for tree, _ in trees):
        return set()
    group_input = next((n for n in inner.nodes if n.type == 'GROUP_INPUT'), None)
    if group_input is None:
        return set()
    inner_trees = trees + [(inner, group_node)]
    found = set()
    for link in inner.links:
        if not link.is_valid or link.is_muted or link.from_node != group_input:
            continue
        if link.from_socket.identifier == socket.identifier:
            found |= _enter(link.to_node, link.to_socket, inner_trees, depth + 1)
    return found
