const hl = '../../../../Kha/Backends/Kore-HL/hl/';
const project = new Project('libhl');
project.kore = false;

project.addFiles(hl + 'src/gc.c', hl + 'src/std/**', hl + 'include/pcre/**');
project.addExcludes(hl + 'src/std/debug.c', hl + 'include/pcre/pcre2_jit_match.c', hl + 'include/pcre/pcre2_jit_misc.c');
project.addIncludeDirs(hl + 'src', hl + 'include/pcre');
project.addDefine('LIBHL_EXPORTS');
project.addDefine('PCRE2_CODE_UNIT_WIDTH=16');
project.addDefine('PCRE2_STATIC');
project.addDefine('HAVE_CONFIG_H');
if (platform === Platform.Windows) {
	project.addLib('ws2_32');
	project.addLib('user32');
}
project.cStd = 'c11';

resolve(project);
