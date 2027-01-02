const project = new Project('recast');
project.kore = false;

await project.addProject('..');

project.addIncludeDir('../../../Kha/Backends/Kore-HL/hl/src');
project.addLib('../../armory_tools/hashlink/windows_x64/libhl');
project.flatten();

resolve(project);
