import * as fs from 'fs-extra';
import * as path from 'path';
import * as defaults from '../defaults';
import * as exec from '../exec';
import {KhaExporter} from './KhaExporter';
import {convert} from '../Converter';
import {executeHaxe} from '../Haxe';
import {GraphicsApi} from '../GraphicsApi';
import {Platform} from '../Platform';
import {exportImage} from '../ImageTool';
import {Options} from '../Options';
import {AssetMatcher, AssetMatcherOptions, Library} from '../Project';
import * as log from '../log';

function writeU64(buffer: Buffer, value: number, offset: number) {
	buffer.writeUInt32LE(value % 0x100000000, offset);
	buffer.writeUInt32LE(Math.floor(value / 0x100000000), offset + 4);
}

export class KoreHLExporter extends KhaExporter {
	private packed = new Set<string>();

	constructor(options: Options) {
		super(options);
		// Files.removeDirectory(this.directory.resolve(Paths.get(this.sysdir() + "-build", "Sources")));
	}

	backend(): string {
		return 'Kore-HL';
	}

	haxeOptions(name: string, targetOptions: any, defines: Array<string>) {
		defines.push('no-compilation');

		defines.push('sys_' + this.options.target);
		defines.push('sys_g1');
		defines.push('sys_g2');
		defines.push('sys_g3');
		defines.push('sys_g4');
		defines.push('sys_a1');
		defines.push('sys_a2');

		defines.push('kha_hl');
		defines.push('hl_ver=1.16.0');
		defines.push('kha_' + this.options.target);
		defines.push('kha_' + this.options.target + '_hl');
		defines.push('kha_' + this.graphicsApi());
		defines.push('kha_g1');
		defines.push('kha_g2');
		defines.push('kha_g3');
		defines.push('kha_g4');
		defines.push('kha_a1');
		defines.push('kha_a2');

		if (this.options.vr === 'gearvr') {
			defines.push('vr_gearvr');
		}
		else if (this.options.vr === 'cardboard') {
			defines.push('vr_cardboard');
		}
		else if (this.options.vr === 'rift') {
			defines.push('vr_rift');
		}

		if (this.options.raytrace === 'dxr') {
			defines.push('kha_dxr');
		}

		return {
			from: this.options.from,
			to: this.options.jit ? path.join(this.sysdir(), 'hlboot.dat') : path.join(this.sysdir() + '-build', 'sources.c'),
			sources: this.sources,
			libraries: this.libraries,
			defines: defines,
			parameters: this.parameters,
			haxeDirectory: this.options.haxe,
			system: this.sysdir(),
			language: 'hl',
			width: this.width,
			height: this.height,
			name: name,
			main: this.options.main,
		};
	}

	async export(name: string, targetOptions: any, haxeOptions: any): Promise<void> {
		const deploy = path.join(this.options.to, this.sysdir());
		if (this.options.pak && !this.options.jit) {
			this.writePak(deploy);
		}
		else {
			fs.removeSync(path.join(deploy, 'data.pak'));
		}
		if (!this.options.jit) return;

		// TODO: Linux and macOS need Tools/linux_x64/hl and Tools/macos_arm64/hl (macOS arm64 needs an arm64 HashLink JIT)
		const runtime = path.join(this.options.kha, 'Tools', exec.sysdir(), 'hl');
		const kha = path.join(runtime, this.graphicsApi(), 'kha.hdll');
		if (!fs.existsSync(kha)) {
			throw 'No kha.hdll for ' + this.graphicsApi() + ' in ' + runtime;
		}
		const hl = 'hl' + exec.sys();
		fs.copySync(path.join(runtime, hl), path.join(deploy, name + exec.sys()), { overwrite: true });
		for (const file of fs.readdirSync(runtime)) {
			if (file !== hl && !file.endsWith('.lib') && fs.statSync(path.join(runtime, file)).isFile()) {
				fs.copySync(path.join(runtime, file), path.join(deploy, file), { overwrite: true });
			}
		}
		fs.copySync(kha, path.join(deploy, 'kha.hdll'), { overwrite: true });
	}

	// "KPAK", u32 index size, u32 count, index: count * (u64 offset, u64 size, u64 name offset) + names, data
	writePak(deploy: string) {
		const files = Array.from(this.packed).map(file => ({ file: file, name: Buffer.from(file.replace(/\\/g, '/') + '\0'), size: fs.statSync(path.join(deploy, file)).size }));
		files.sort((a, b) => Buffer.compare(a.name, b.name));
		const index = Buffer.alloc(files.length * 24 + files.reduce((total, entry) => total + entry.name.length, 0));
		let offset = 12 + index.length;
		let nameOffset = files.length * 24;
		files.forEach((entry, i) => {
			writeU64(index, offset, i * 24);
			writeU64(index, entry.size, i * 24 + 8);
			writeU64(index, nameOffset, i * 24 + 16);
			entry.name.copy(index, nameOffset);
			offset += entry.size;
			nameOffset += entry.name.length;
		});
		const header = Buffer.alloc(12);
		header.write('KPAK', 0, 'ascii');
		header.writeUInt32LE(index.length, 4);
		header.writeUInt32LE(files.length, 8);

		const pak = fs.openSync(path.join(deploy, 'data.pak'), 'w');
		fs.writeSync(pak, header);
		fs.writeSync(pak, index);
		const dirs = new Set<string>();
		for (const entry of files) {
			fs.writeSync(pak, fs.readFileSync(path.join(deploy, entry.file)));
			fs.unlinkSync(path.join(deploy, entry.file));
			for (let dir = path.dirname(entry.file); dir !== '.'; dir = path.dirname(dir)) dirs.add(dir);
		}
		fs.closeSync(pak);
		for (const dir of Array.from(dirs).sort((a, b) => b.length - a.length)) {
			if (fs.readdirSync(path.join(deploy, dir)).length === 0) fs.rmdirSync(path.join(deploy, dir));
		}
		log.info('Packed ' + files.length + ' assets into data.pak');
	}

	pack(result: { files: string[], sizes: number[] }) {
		for (const file of result.files) this.packed.add(file);
		return result;
	}

	graphicsApi(): string {
		return this.options.graphics === GraphicsApi.Default ? defaults.graphicsApi(this.options.target) : this.options.graphics;
	}

	async copySound(platform: string, from: string, to: string, options: AssetMatcherOptions) {
		if (options.quality < 1) {
			fs.ensureDirSync(path.join(this.options.to, this.sysdir(), path.dirname(to)));
			let ogg = await convert(from, path.join(this.options.to, this.sysdir(), to + '.ogg'), this.options.ogg);
			return this.pack({ files: [to + '.ogg'], sizes: [1] });
		}
		else {
			if (from.endsWith('.wav')) {
				fs.copySync(from.toString(), path.join(this.options.to, this.sysdir(), to + '.wav'), { overwrite: true });
			}
			else {
				log.error('Can not convert ' + from + ' to wav format.\nSet `{quality: 0.99}` in `project.addAssets` if you want to convert your files to `ogg`.');
				process.exit(1);
			}
			return this.pack({ files: [to + '.wav'], sizes: [1] });
		}
	}

	async copyImage(platform: string, from: string, to: string, options: any, cache: any) {
		if (platform === Platform.iOS && options.quality < 1) {
			let format = await exportImage(this.options.kha, this.options.kraffiti, from, path.join(this.options.to, this.sysdir(), to), options, 'pvr', true, false, cache);
			return this.pack({ files: [to + '.' + format], sizes: [1] });
		}
		else if (platform === Platform.Windows && options.quality < 1 && (this.options.graphics === GraphicsApi.OpenGL || this.options.graphics === GraphicsApi.Vulkan)) {
			// let format = await exportImage(this.options.kha, from, path.join(this.options.to, this.sysdir(), to), options, 'ASTC', true, false, cache);
			let format = await exportImage(this.options.kha, this.options.kraffiti, from, path.join(this.options.to, this.sysdir(), to), options, 'DXT5', true, false, cache);
			return this.pack({ files: [to + '.' + format], sizes: [1] });
		}
		else {
			let format = await exportImage(this.options.kha, this.options.kraffiti, from, path.join(this.options.to, this.sysdir(), to), options, 'lz4', true, false, cache);
			return this.pack({ files: [to + '.' + format], sizes: [1] });
		}
	}

	async copyBlob(platform: string, from: string, to: string) {
		fs.copySync(from.toString(), path.join(this.options.to, this.sysdir(), to).toString(), { overwrite: true });
		return this.pack({ files: [to], sizes: [1] });
	}

	async copyVideo(platform: string, from: string, to: string) {
		fs.ensureDirSync(path.join(this.options.to, this.sysdir(), path.dirname(to)));
		if (platform === Platform.Windows) {
			await convert(from, path.join(this.options.to, this.sysdir(), to + '.avi'), this.options.h264);
			return { files: [to + '.avi'], sizes: [1] };
		}
		else if (platform === Platform.iOS || platform === Platform.OSX) {
			await convert(from, path.join(this.options.to, this.sysdir(), to + '.mp4'), this.options.h264);
			return { files: [to + '.mp4'], sizes: [1] };
		}
		else if (platform === Platform.Android) {
			await convert(from, path.join(this.options.to, this.sysdir(), to + '.ts'), this.options.h264);
			return { files: [to + '.ts'], sizes: [1] };
		}
		else {
			await convert(from, path.join(this.options.to, this.sysdir(), to + '.ogv'), this.options.theora);
			return { files: [to + '.ogv'], sizes: [1] };
		}
	}
}
