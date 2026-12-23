const project = new Project('bullet');
project.kore = false;

await project.addProject('..');

project.addIncludeDir('../../armory_tools/hashlink/include');
project.addLib('../../armory_tools/hashlink/windows_x64/libhl');
project.flatten();

resolve(project);
