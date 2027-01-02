// Skinning for the material and shadow vertex shaders: deforms a vertex the way
// Blender's Armature modifier does. vertex.py sets the options:
//   ARM_SKIN_LINEAR    blends the bones' matrices (Preserve Volume off, Blender's default)
//   ARM_SKIN_DUAL      blends dual quaternions (Preserve Volume on)
//   ARM_SKIN_PREVIOUS  also has last frame's pose, for the screen motion
// Each vertex has 4 bones and weights from Armory's mesh data.
// arm_skin() returns the skinned position `sp` and normal `sn` (not normalized).

#ifdef ARM_SKIN
ivec4 armBones; // set from the `bone` attribute in main() (arm_bone_indices())

// The 4 bone indices of the `bone` attribute. The mesh stores them as normalized
// shorts (index / 32767), rounded here back to whole numbers.
ivec4 arm_bone_indices(vec4 encoded) {
	return ivec4(encoded * 32767.0 + 0.5);
}

// The bones' poses, which RasterMotionHistory writes. Each bone has 5 vec4s: 3 rows of
// its matrix, then its dual quaternion (its real part, then its dual part). They are in
// a texture because Kore's Direct3D 11 backend limits a shader's uniforms to 4 KB, and
// each texel is one float because that backend cannot update a texture of vec4s.
uniform sampler2D skinPose;
#ifdef ARM_SKIN_PREVIOUS
uniform sampler2D skinPosePrev;
#endif

float arm_skin_float(int i, bool previous) {
#ifdef ARM_SKIN_PREVIOUS
	if (previous) return texelFetch(skinPosePrev, ivec2(i, 0), 0).r;
#endif
	return texelFetch(skinPose, ivec2(i, 0), 0).r;
}

vec4 arm_skin_vec4(int bone, int part, bool previous) {
	int i = (bone * 5 + part) * 4;
	return vec4(arm_skin_float(i, previous), arm_skin_float(i + 1, previous), arm_skin_float(i + 2, previous), arm_skin_float(i + 3, previous));
}

#ifdef ARM_SKIN_LINEAR

void arm_skin(vec3 p, vec3 n, bool previous, out vec3 sp, out vec3 sn) {
	sp = vec3(0.0);
	sn = vec3(0.0);
	for (int k = 0; k < 4; k++) {
		vec4 r0 = arm_skin_vec4(armBones[k], 0, previous);
		vec4 r1 = arm_skin_vec4(armBones[k], 1, previous);
		vec4 r2 = arm_skin_vec4(armBones[k], 2, previous);
		sp += weight[k] * vec3(dot(r0, vec4(p, 1.0)), dot(r1, vec4(p, 1.0)), dot(r2, vec4(p, 1.0)));
		sn += weight[k] * vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n));
	}
}
#endif

#ifdef ARM_SKIN_DUAL
// Dual quaternion skinning (Kavan et al. 2008). Each bone's quaternion is flipped into
// the first bone's hemisphere before blending, so the blend takes the short way round.
void arm_skin(vec3 p, vec3 n, bool previous, out vec3 sp, out vec3 sn) {
	vec4 first = arm_skin_vec4(armBones[0], 3, previous);
	vec4 real = vec4(0.0);
	vec4 dual = vec4(0.0);
	for (int k = 0; k < 4; k++) {
		vec4 r = arm_skin_vec4(armBones[k], 3, previous);
		float w = dot(r, first) < 0.0 ? -weight[k] : weight[k];
		real += w * r;
		dual += w * arm_skin_vec4(armBones[k], 4, previous);
	}
	float inv = 1.0 / length(real);
	real *= inv;
	dual *= inv;
	sp = p + 2.0 * cross(real.xyz, cross(real.xyz, p) + real.w * p)
	       + 2.0 * (real.w * dual.xyz - dual.w * real.xyz + cross(real.xyz, dual.xyz));
	sn = n + 2.0 * cross(real.xyz, cross(real.xyz, n) + real.w * n);
}
#endif
#endif
