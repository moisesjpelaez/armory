package armory.renderpath.viewport.raster;

import iron.math.Mat4;
import iron.object.BoneAnimation;
import iron.object.Object;

/**
	Last frame's world matrix of each mesh, and this and last frame's pose of each
	skinned object, for motion vectors. The renderer calls updatePoses() before
	drawing each frame and endFrame() after it. RasterUniforms gives the values to
	the shaders.

	Iron's MeshObject.prevMatrix is not used: it changes after every draw call, so
	a mesh drawn twice in a frame (the material pass, then the opaque pass of a
	Blended material) would read this frame's matrix the second time. Every mesh is
	recorded, seen by the camera or not, so one coming back into view moves from
	where it was last frame.
**/
class RasterMotionHistory {

	static var prevWorld = new Map<Object, Mat4>();
	static var meshCount = -1;
	static var meshScene: iron.Scene = null;

	/** The object's world matrix in the last frame. In its first frame, this frame's: no motion. **/
	public static function previousWorld(object: Object): Mat4 {
		if (object == null) return null;
		var prev = prevWorld.get(object);
		return prev != null ? prev : object.transform.worldUnpack;
	}

	/** Called after drawing the frame. Remembers every mesh for the next frame's motion vectors. **/
	public static function endFrame() {
		var scene = iron.Scene.active;
		if (scene == null) return;
		// Forget meshes that left the scene. Checked only when the mesh count or the scene changes.
		if (scene.meshes.length != meshCount || scene != meshScene) {
			meshCount = scene.meshes.length;
			meshScene = scene;
			var kept = new Map<Object, Mat4>();
			for (mesh in scene.meshes) {
				var prev = prevWorld.get(mesh);
				if (prev != null) kept.set(mesh, prev);
			}
			prevWorld = kept;
		}
		for (mesh in scene.meshes) {
			var prev = prevWorld.get(mesh);
			if (prev == null) prevWorld.set(mesh, prev = Mat4.identity());
			prev.setFrom(mesh.transform.worldUnpack);
		}
	}

	#if arm_skin
	// This and last frame's pose of each skinned object, as the shaders read it
	// (Shaders/vpraster/vpraster_skin.inc).
	static var poses = new Map<BoneAnimation, kha.Image>();
	static var prevPoses = new Map<BoneAnimation, kha.Image>();
	static var animationCount = -1;
	static var animationScene: iron.Scene = null;

	/** The object's skin animation, or null when it has none. **/
	static inline function skin(object: Object): BoneAnimation {
		return object != null ? Std.downcast(object.animation, BoneAnimation) : null;
	}

	/** The pose of the object's skin in this frame. **/
	public static function pose(object: Object): kha.Image {
		var anim = skin(object);
		return anim != null ? poses.get(anim) : null;
	}

	/** The pose of the object's skin in the last frame. In its first frame, this frame's: no motion. **/
	public static function previousPose(object: Object): kha.Image {
		var anim = skin(object);
		var prev = anim != null ? prevPoses.get(anim) : null;
		return prev != null ? prev : pose(object);
	}

	/**
		Called before drawing the frame. Writes every skin's pose, animated or not, so
		a paused or skipped animation has no motion.
	**/
	public static function updatePoses(scene: iron.Scene) {
		var animations = scene.animations;
		for (a in animations) {
			var anim = Std.downcast(a, BoneAnimation);
			if (anim == null || anim.skinBuffer == null) continue;
			var image = prevPoses.get(anim);
			var last = poses.get(anim);
			if (last != null) prevPoses.set(anim, last);
			if (image == null) {
				// A single row: on Krom, the rows of a locked image can have padding
				var floats = anim.skinMatrices.length + anim.skinBuffer.length;
				image = kha.Image.create(floats, 1, kha.graphics4.TextureFormat.A32, kha.graphics4.Usage.DynamicUsage);
			}
			write(image, anim);
			poses.set(anim, image);
		}
		// Forget animations that left the scene. Checked only when the animation count
		// or the scene changes, so a swap that keeps the count waits for the next change.
		if (animations.length != animationCount || scene != animationScene) {
			animationCount = animations.length;
			animationScene = scene;
			for (images in [poses, prevPoses]) {
				for (anim in [for (k in images.keys()) k]) {
					if (animations.indexOf(anim) < 0) {
						images.get(anim).unload();
						images.remove(anim);
					}
				}
			}
		}
	}

	/** Writes each bone's skinMatrices, then its skinBuffer. **/
	static function write(image: kha.Image, anim: BoneAnimation) {
		var bytes = image.lock();
		var matrices = anim.skinMatrices, quats = anim.skinBuffer;
		for (bone in 0...Std.int(matrices.length / 12)) {
			for (i in 0...12) bytes.setFloat((bone * 20 + i) * 4, matrices[bone * 12 + i]);
			for (i in 0...8) bytes.setFloat((bone * 20 + 12 + i) * 4, quats[bone * 8 + i]);
		}
		image.unlock();
	}
	#end
}
