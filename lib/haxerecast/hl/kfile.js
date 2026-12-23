const project = new Project('recast');
project.kore = false;

await project.addProject('..');

project.addIncludeDir('../../../Kha/Backends/Kore-HL/hl/src');
project.addLib('../../../Kha/Tools/windows_x64/hl/libhl');
project.flatten();

resolve(project);
