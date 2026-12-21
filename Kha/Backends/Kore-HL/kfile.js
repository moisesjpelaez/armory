const path = require('path');

let project = new Project('Kha', __dirname);

project.addFiles('kinc-bridge/**');
project.addIncludeDirs('hl/src');

if (platform == Platform.OSX) project.addDefine('KINC_DEBUGDIR="osx-hl"');
if (platform == Platform.iOS) project.addDefine('KINC_DEBUGDIR="ios-hl"');
if (platform !== Platform.Windows || audio !== AudioApi.DirectSound) {
	project.addDefine('KINC_MULTITHREADED_AUDIO');
}

project.addDefine('KORE');
project.addDefine('KOREC');
project.addDefine('ROTATE90');
project.cStd = 'c11';

if (Options.hdll) {
	// kha.hdll for the HashLink JIT: Kinc and the bridge, linked to libhl.dll
	await project.addProject(path.resolve(__dirname, '../../Kore'));
	project.flatten();
	project.addDefine('KINC_NO_MAIN');
	project.addLib(path.resolve(__dirname, '../../Tools/windows_x64/hl/libhl').replace(/\\/g, '/'));
}
else {
	project.addFiles('hl/include/**', 'hl/src/std/**', 'hl/src/gc.c', 'hl/src/hl.h', 'hl/src/hlc.h', 'hl/src/hlmodule.h', 'hl/src/opcodes.h');
	project.addExcludes('hl/src/std/unicase.c', 'hl/src/std/debug.c', 'hl/include/pcre/pcre2_jit_match.c', 'hl/include/pcre/pcre2_jit_misc.c');
	project.addIncludeDirs('hl/include/pcre', 'hl/include/mbedtls/include', 'hl/include/zlib', 'hl/libs/ssl');
	project.addFiles('hl/include/mbedtls/library/**', 'hl/include/zlib/**', 'hl/libs/fmt/fmt.c', 'hl/libs/fmt/sha1.c', 'hl/libs/ssl/ssl.c');

	project.addDefine('LIBHL_STATIC');
	project.addDefine('PCRE2_CODE_UNIT_WIDTH=16');
	project.addDefine('PCRE2_STATIC');
	project.addDefine('HAVE_CONFIG_H');
	project.addDefine('MBEDTLS_USER_CONFIG_FILE=<mbedtls_user_config.h>');

	if (platform === Platform.Windows) {
		project.addDefine('_WINSOCK_DEPRECATED_NO_WARNINGS');
		project.addLib('ws2_32');
		project.addLib('winmm');
		project.addLib('Crypt32'); // SSL
		project.addLib('bcrypt'); // SSL
		project.addLib('dbghelp'); // Stack traces
	}
}

resolve(project);
