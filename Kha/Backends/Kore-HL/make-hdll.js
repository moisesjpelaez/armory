// Rebuilds Tools/windows_x64/hl/<api>/kha.hdll for the HashLink JIT with llvm-mingw:
// nodejs/node.exe Kha/Backends/Kore-HL/make-hdll.js
// TODO: build kha.hdll (opengl) for Linux and macOS
const child_process = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const LlvmMingw = require('../../Tools/khamake/out/LlvmMingw');

const kha = path.resolve(__dirname, '../..');

(async () => {
	for (const api of ['direct3d11', 'opengl']) {
		const build = path.join(os.tmpdir(), 'kha-hdll', api);
		child_process.execFileSync(path.join(kha, 'Kore', 'Tools', 'windows_x64', 'kmake.exe'),
			['windows', '-g', api, '--dynlib', '--json', '--option', 'hdll', '--from', '.', '--to', build], {cwd: __dirname, stdio: 'inherit'});
		const hdll = await LlvmMingw.compile(build, 'Kha', null, 0, {kha: kha, from: __dirname, debug: false}, true);
		fs.copyFileSync(hdll, path.join(kha, 'Tools', 'windows_x64', 'hl', api, 'kha.hdll'));
	}
})().catch(error => {
	console.error(error);
	process.exit(1);
});
