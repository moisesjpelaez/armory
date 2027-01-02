// Builds all the binaries in ../windows_x64

const { execFileSync } = require('child_process');
const fs = require('fs');

const kmake = '../../../../Kha/Kore/Tools/windows_x64/kmake.exe';
const bin = '../windows_x64/';

function build(kfile, output, target, ...args) {
	console.log('\nBuilding ' + target);
	execFileSync(kmake, ['--kfile', kfile, '--compile', '--noshaders', ...args], { stdio: 'inherit' });
	fs.renameSync(output, bin + target);
}

process.chdir(__dirname);
fs.rmSync('build', { recursive: true, force: true });

// The others link against libhl
build('libhl.js', 'libhl.dll', 'libhl.dll', '--dynlib');
fs.renameSync('build/x64/Release/libhl.lib', bin + 'libhl.lib');

build('hl.js', 'hl.exe', 'hl.exe');
build('fmt.js', 'fmt.dll', 'fmt.hdll', '--dynlib');
build('ssl.js', 'ssl.dll', 'ssl.hdll', '--dynlib');
build('kfile.js', 'kha.dll', 'direct3d11/kha.hdll', '--dynlib', '-g', 'direct3d11');
build('kfile.js', 'kha.dll', 'opengl/kha.hdll', '--dynlib', '-g', 'opengl');

fs.rmSync('build', { recursive: true });
