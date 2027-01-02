const hl = '../../../../Kha/Backends/Kore-HL/hl/';
const project = new Project('fmt');
project.kore = false;

project.addFiles('fmt.c', hl + 'libs/fmt/sha1.c', hl + 'include/zlib/**');
project.addIncludeDirs(hl + 'src', hl + 'include/zlib');
if (platform === Platform.Windows) {
	project.addLib('../windows_x64/libhl');
}
project.cStd = 'c11';

resolve(project);
