#if macro
import haxe.macro.Compiler;
import haxe.macro.Context;
import haxe.macro.Expr;
#end

// Runs Kha's Kore-HL backend on the HashLink JIT, without changes to Kha.
@:keep
class KhaHL {
	#if macro
	static function init() {
		// Bytecode instead of the C sources Kha asks for
		Compiler.setOutput(~/-build[\\\/]sources\.c$/.replace(Compiler.getOutput(), "/hlboot.dat"));
		Compiler.addGlobalMetadata("kha", "@:build(KhaHL.build())");
	}

	// Kha's natives are declared in "std", load them from kha.hdll instead.
	static function build(): Array<Field> {
		final fields = Context.getBuildFields();
		for (field in fields) {
			for (meta in field.meta ?? []) {
				if (meta.name == ":hlNative") meta.params[0] = macro "kha";
			}
		}
		return fields;
	}
	#else
	static function __init__() {
		setFrame(kha.SystemImpl.frame);
	}

	@:hlNative("kha", "set_frame") static function setFrame(callback: Void->Void): Void {}
	#end
}
