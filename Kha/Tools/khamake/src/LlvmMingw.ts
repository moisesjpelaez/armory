import * as child_process from 'child_process';
import * as crypto from 'crypto';
import * as fs from 'fs-extra';
import * as os from 'os';
import * as path from 'path';
import * as Icon from './Icon';
import * as log from './log';
import {Options} from './Options';

// Builds the project that kmake exported with --json, using the llvm-mingw toolchain in Tools/windows_x64

function spawn(exe: string, args: string[], cwd?: string): Promise<void> {
	return new Promise<void>((resolve, reject) => {
		const child = child_process.spawn(exe, args, {cwd: cwd});
		let output = '';
		child.stdout.on('data', (data: any) => { output += data.toString(); });
		child.stderr.on('data', (data: any) => { output += data.toString(); });
		child.on('error', (err: any) => { reject('Could not start ' + exe + ': ' + err); });
		child.on('close', (code: number) => {
			if (code === 0) {
				if (output.trim() !== '') log.info(output.trim());
				resolve();
			}
			else {
				reject(output.trim() || path.basename(exe) + ' exited with code ' + code);
			}
		});
	});
}

function upToDate(object: string, depfile: string): boolean {
	if (!fs.existsSync(object) || !fs.existsSync(depfile)) return false;
	const time = fs.statSync(object).mtimeMs;
	const deps = fs.readFileSync(depfile, 'utf8').replace(/\\\r?\n/g, ' ').match(/(\\ |\S)+/g).slice(1);
	return deps.every(dep => {
		const file = dep.replace(/\\ /g, ' ');
		return fs.existsSync(file) && fs.statSync(file).mtimeMs <= time;
	});
}

async function parallel(jobs: (() => Promise<void>)[]): Promise<void> {
	let next = 0;
	let failure: any = null;
	const worker = async () => {
		while (next < jobs.length && failure === null) {
			try {
				await jobs[next++]();
			}
			catch (error) {
				failure = error;
			}
		}
	};
	const workers: Promise<void>[] = [];
	for (let i = 0; i < os.cpus().length; ++i) workers.push(worker());
	await Promise.all(workers);
	if (failure !== null) throw failure;
}

export async function compile(buildDir: string, name: string, icon: string, stackSize: number, options: Options, dll: boolean = false): Promise<string> {
	buildDir = path.resolve(buildDir);
	const bin = path.join(options.kha, 'Tools', 'windows_x64', 'llvm-mingw', 'bin');
	const project = fs.readJsonSync(path.join(buildDir, name + '.json'));
	const objDir = path.join(buildDir, '.obj', options.debug ? 'debug' : 'release');

	const flags = options.debug ? ['-O0', '-g', '-gcodeview'] : ['-O2', '-DNDEBUG'];
	flags.push('-w', '-DUNICODE', '-D_UNICODE');
	for (const define of project.defines) flags.push('-D' + define);
	for (const include of project.includes) flags.push('-I' + path.resolve(options.from, include));
	const cFlags = flags.concat(project.cStd ? ['-std=' + project.cStd] : [], project.cFlags);
	const cppFlags = flags.concat(project.cppStd ? ['-std=' + project.cppStd] : [], project.cppFlags);

	// Different flags rebuild everything
	const flagsFile = path.join(objDir, 'flags.json');
	const flagsJson = JSON.stringify([cFlags, cppFlags]);
	if (!fs.existsSync(flagsFile) || fs.readFileSync(flagsFile, 'utf8') !== flagsJson) {
		fs.emptyDirSync(objDir);
		fs.writeFileSync(flagsFile, flagsJson);
	}

	const objects: string[] = [];
	const jobs: (() => Promise<void>)[] = [];
	let started = 0;
	for (const file of project.files) {
		if (!/\.(c|cc|cpp|cxx)$/.test(file)) continue;
		const cpp = !file.endsWith('.c');
		const source = path.resolve(options.from, file);
		const object = path.join(objDir, path.basename(source) + '-' + crypto.createHash('md5').update(source).digest('hex').substr(0, 8) + '.o');
		const depfile = object + '.d';
		objects.push(object);
		if (!upToDate(object, depfile)) {
			jobs.push(() => {
				log.info('Compiling file ' + ++started + ' of ' + jobs.length + ' (' + path.basename(source) + ').');
				return spawn(path.join(bin, cpp ? 'clang++.exe' : 'clang.exe'), ['-c', source, '-o', object, '-MMD', '-MF', depfile].concat(cpp ? cppFlags : cFlags));
			});
		}
	}
	log.info('Compiling ' + jobs.length + ' of ' + objects.length + ' files with llvm-mingw.');
	await parallel(jobs);

	if (!dll) {
		await Icon.exportIco(icon, path.join(buildDir, 'icon.ico'), options.from, options);
		fs.copySync(path.join(__dirname, '..', 'Data', 'hl', 'app.manifest'), path.join(buildDir, 'app.manifest'));
		fs.writeFileSync(path.join(buildDir, 'resources.rc'), '107 ICON "icon.ico"\n1 24 "app.manifest"\n');
		const resources = path.join(objDir, 'resources.o');
		await spawn(path.join(bin, 'llvm-windres.exe'), ['--no-preprocess', 'resources.rc', resources], buildDir);
		objects.push(resources);
	}

	const output = dll ? path.join(buildDir, name + '.hdll') : path.join(project.debugDir, name + '.exe');
	const objectsFile = path.join(objDir, 'objects.rsp');
	fs.writeFileSync(objectsFile, objects.map(object => '"' + object.replace(/\\/g, '/') + '"').join('\n'));
	const args = ['@' + objectsFile, '-o', output, '-static', dll ? '-shared' : '-mwindows'];
	if (options.debug) args.push('-g', '-Wl,--pdb=');
	else fs.removeSync(output.replace(/\.\w+$/, '.pdb'));
	if (stackSize) args.push('-Wl,--stack,' + stackSize);
	for (const lib of project.libraries) args.push(/[\\/]/.test(lib) ? path.resolve(options.from, lib) + '.lib' : '-l' + lib);
	log.info('Linking ' + output);
	await spawn(path.join(bin, 'clang++.exe'), args);
	return output;
}
