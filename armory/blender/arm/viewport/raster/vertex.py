"""Vertex stages for the material pass and for drawing meshes into shadow tiles.

The shaders are templates in Shaders/vpraster (vpraster_mesh.vert.glsl,
vpraster_shadow.vert.glsl, vpraster_skin.inc). This module only picks their options:
  - texture coordinates
  - skinning, LINEAR or DUAL, as set by Blender's Armature modifier
  - the varyings the material's pixel shader declares, in the same order,
    because D3D11 links the stages by register order
Vertex elements and constants are read from the resolved shader, so the shader
data always matches what is compiled.
"""
import re

import arm
import arm.viewport.glsl as glsl
import arm.viewport.raster.state as state

if arm.is_reload(__name__):
    glsl = arm.reload_module(glsl)
    state = arm.reload_module(state)
else:
    arm.enable_reload(__name__)

LINEAR = 'linear'
DUAL = 'dual'

# Varying name (after glsl_rewrite) -> GLSL computing it in vpraster_mesh.vert.glsl's main()
VARYINGS = {
    'vd_positionWorld': 'positionWorld.xyz',
    'vd_positionObject': 'objectPos',
    'vd_normalObject': 'normalize(objectNor)',
    'vd_normalWorld': 'normalWorld',
    'vd_tangentWorld': 'tangentWorld',
    'vd_bitangentWorld': 'cross(normalWorld, tangentWorld)',
    # Blender's UV. The exporter stores 1 - v because Kha images start at the top.
    # MaterialX flips v back for images only (mx_codegen: fileTextureVerticalFlip).
    'vd_texcoord_0': 'vec2(tex.x * texUnpack, 1.0 - tex.y * texUnpack)',
    'vd_armClip': 'armVP * positionWorld',
    'vd_armPrevClip': 'armPrevVP * (prevW * vec4(prevObjectPos / posUnpack, 1.0))',
}

# Vertex inputs Armory's meshes provide
ELEMENTS = {'pos': 'short4norm', 'nor': 'short2norm', 'tex': 'short2norm', 'bone': 'short4norm', 'weight': 'short4norm'}

# Uniforms of the templates -> (shader data type, link)
CONSTANTS = {
    'W': ('mat4', '_worldMatrix'),
    'N': ('mat3', '_normalMatrix'),
    'VP': ('mat4', '_viewProjectionMatrix'),
    'posUnpack': ('float', '_posUnpack'),
    'texUnpack': ('float', '_texUnpack'),
    'armVP': ('mat4', '_vprasterVP'),
    'armPrevVP': ('mat4', '_vprasterPrevVP'),
    'prevW': ('mat4', '_vprasterPrevWorld'),  # RasterMotionHistory: last frame's, recorded once per frame
    'shadowVP': ('mat4', '_vprasterShadowVP'),
    'shadowDepth': ('vec4', '_vprasterShadowDepth'),
}
# Textures of the templates -> link
TEXTURES = {'skinPose': '_vprasterSkinPose', 'skinPosePrev': '_vprasterSkinPosePrev'}


def make(varyings: list, skin: str = None) -> tuple:
    """The material pass's vertex shader. `varyings` is [(type, name)] from the
    pixel shader, and `skin` is None, LINEAR or DUAL.
    Returns (source, vertex_elements, uniforms)."""
    unknown = [name for _, name in varyings if name not in VARYINGS]
    if unknown:
        raise RuntimeError('No vertex recipe for MaterialX varyings: %s' % unknown)
    names = [name for _, name in varyings]
    flags = skin_flags(skin, previous=True)
    if 'vd_texcoord_0' in names:
        flags.add('ARM_TEXCOORD')
    source = glsl.resolve(state.shaders('vpraster_mesh.vert.glsl'), flags)
    source = replace_marker(source, 'varyings', '\n'.join('out %s %s;' % v for v in varyings))
    source = replace_marker(source, 'writes', '\n'.join('\t%s = %s;' % (name, VARYINGS[name]) for name in names))
    return (source,) + bindings(source)


def replace_marker(source: str, marker: str, text: str) -> str:
    """Replaces the line `// @<marker>` of vpraster_mesh.vert.glsl, whatever its
    indentation, with `text`. A missing marker is an error: the shader would
    silently lose its varyings."""
    source, count = re.subn(r'^[ \t]*// @%s\b' % marker, lambda match: text, source, flags=re.M)
    if count == 0:
        raise RuntimeError('Viewport renderer: vpraster_mesh.vert.glsl has no "// @%s" line' % marker)
    return source


SHADOW_FRAG = 'vpraster_shadow.frag.glsl'
SHADOW_PERSPECTIVE_FRAG = 'vpraster_shadow_perspective.frag.glsl'


def make_shadow(skin: str = None, perspective: bool = False) -> tuple:
    """Shaders of the depth-only pass into a shadow tile. Returns (vertex source,
    pixel source, vertex_elements, uniforms). With `perspective`, for perspective
    views, the pixel shader writes the view's linear depth
    (RasterShadows.PERSPECTIVE_CONTEXT)."""
    flags = skin_flags(skin, previous=False) | ({'ARM_SHADOW_PERSPECTIVE'} if perspective else set())
    vert = glsl.resolve(state.shaders('vpraster_shadow.vert.glsl'), flags)
    with open(state.shaders(SHADOW_PERSPECTIVE_FRAG if perspective else SHADOW_FRAG), encoding='utf-8') as f:
        frag = f.read()
    return (vert, frag) + bindings(vert)


def skin_flags(skin: str, previous: bool) -> set:
    if skin is None:
        return set()
    flags = {'ARM_SKIN', 'ARM_SKIN_LINEAR' if skin == LINEAR else 'ARM_SKIN_DUAL'}
    if previous:
        flags.add('ARM_SKIN_PREVIOUS')
    return flags


def bindings(source: str) -> tuple:
    """Vertex elements and uniforms (its shader data's texture_units and constants) of a resolved vertex shader."""
    elements = [{'name': name, 'data': ELEMENTS[name]} for _, name in glsl.inputs(source)]
    texture_units = []
    constants = []
    for _, name in glsl.uniforms(source):
        if name in TEXTURES:
            texture_units.append({'name': name, 'link': TEXTURES[name], 'addressing_u': 'clamp', 'addressing_v': 'clamp',
                                  'filter_min': 'point', 'filter_mag': 'point', 'mipmap_filter': 'none'})
        else:
            data_type, link = CONSTANTS[name]
            constants.append({'name': name, 'type': data_type, 'link': link})
    return elements, {'texture_units': texture_units, 'constants': constants}
