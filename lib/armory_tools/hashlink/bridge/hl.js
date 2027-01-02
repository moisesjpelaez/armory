const fs = require('fs');
const hl = '../../../../Kha/Backends/Kore-HL/hl/';
const project = new Project('hl');
project.kore = false;
project.cmd = true;

// FastFloat fixes from newer HashLink versions: constants, NaN comparisons and dynamic callbacks
let jit = fs.readFileSync(hl + 'src/jit.c', 'utf8');
for (const [bug, fix] of [
	['HF32 ? MOVSS : MOVSD,alloc_fpu(ctx,dst,false),pcodeaddr', 'HF32 ? CVTSD2SS : MOVSD,alloc_fpu(ctx,dst,false),pcodeaddr'],
	['o == COMISD && bop', '(o == COMISD || o == COMISS) && bop'],
	['double d = (double)*(float*)v;', 'double d = 0; *(float*)&d = *(float*)v;']
]) {
	if (!jit.includes(bug)) throw new Error('jit.c has changed, check if this is still needed: ' + bug);
	jit = jit.replace(bug, fix);
}
fs.mkdirSync('build', { recursive: true });
fs.writeFileSync('build/jit.c', jit);

project.addFiles('build/jit.c', hl + 'src/code.c', hl + 'src/main.c', hl + 'src/module.c', hl + 'src/debugger.c', hl + 'src/profile.c');
project.addIncludeDirs(hl + 'src');
if (platform === Platform.Windows) {
	project.addLib('../windows_x64/libhl');
	project.addLib('user32');
}
project.cStd = 'c11';

resolve(project);
