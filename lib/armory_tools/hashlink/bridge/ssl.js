const hl = '../../../../Kha/Backends/Kore-HL/hl/';
const project = new Project('ssl');
project.kore = false;

project.addFiles(hl + 'libs/ssl/ssl.c', hl + 'include/mbedtls/library/**');
project.addIncludeDirs(hl + 'src', hl + 'include/mbedtls/include');
if (platform === Platform.Windows) {
	project.addLib('../windows_x64/libhl');
	project.addLib('ws2_32');
	project.addLib('Crypt32');
}
project.cStd = 'c11';

resolve(project);
