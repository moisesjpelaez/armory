const project = new Project('kha');

await project.addProject('../../../../Kha/Kore');

project.addFile('kha.c');
project.addIncludeDir('../../../../Kha/Backends/Kore-HL/hl/src');
if (platform === Platform.Windows) {
	project.addLib('../windows_x64/libhl');
}

project.addDefine('KINC_NO_MAIN');
project.addDefine('KINC_MULTITHREADED_AUDIO');
project.cStd = 'c11';
project.flatten();

resolve(project);
