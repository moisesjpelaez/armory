import * as fs from 'fs-extra';
import * as path from 'path';
import {convert} from '../Converter';
import {Exporter} from './Exporter';
import {Options} from '../Options';
import {Library} from '../Project';
import * as log from '../log';

function writeU64(buffer: Buffer, value: number, offset: number) {
	buffer.writeUInt32LE(value % 0x100000000, offset);
	buffer.writeUInt32LE(Math.floor(value / 0x100000000), offset + 4);
}

export abstract class KhaExporter extends Exporter {
	width: number;
	height: number;
	sources: string[];
	libraries: Library[];
	name: string;
	safename: string;
	options: Options;
	projectFiles: boolean;
	parameters: string[];
	systemDirectory: string;
	private packed = new Set<string>();

	constructor(options: Options) {
		super();
		this.options = options;
		this.width = 640;
		this.height = 480;
		this.sources = [];
		this.libraries = [];
		this.addSourceDirectory(path.join(options.kha, 'Sources'));
		this.projectFiles = !options.noproject;
		this.parameters = [];
		// this.parameters = ['--macro kha.internal.GraphicsBuilder.build("' + this.backend().toLowerCase() + '")'];
		this.addSourceDirectory(path.join(options.kha, 'Backends', this.backend()));
	}

	sysdir(): string {
		return this.systemDirectory;
	}

	abstract backend(): string;

	abstract haxeOptions(name: string, targetOptions: any, defines: Array<string>): any;

	async export(name: string, targetOptions: any, haxeOptions: any): Promise<void> {
		return new Promise<void>((resolve, reject) => {
			reject('Called an abstract function');
		});
	}

	setWidthAndHeight(width: number, height: number): void {
		this.width = width;
		this.height = height;
	}

	setName(name: string): void {
		this.name = name;
		this.safename = name.replace(/ /g, '-');
	}

	setSystemDirectory(systemDirectory: string): void {
		this.systemDirectory = systemDirectory;
	}

	addShader(shader: string): void {

	}

	addSourceDirectory(path: string): void {
		this.sources.push(path);
	}

	addLibrary(library: Library): void {
		this.libraries.push(library);
	}

	removeSourceDirectory(path: string): void {
		for (let i = 0; i < this.sources.length; ++i) {
			if (this.sources[i] === path) {
				this.sources.splice(i, 1);
				return;
			}
		}
	}

	updatePak() {
		const deploy = path.join(this.options.to, this.sysdir());
		if (this.options.pak && !this.options.jit) {
			this.writePak(deploy);
		}
		else {
			fs.removeSync(path.join(deploy, 'data.pak'));
		}
	}

	// "KPAK", u32 index size, u32 count, index: count * (u64 offset, u64 size, u64 name offset) + names, data
	private writePak(deploy: string) {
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

	async copyImage(platform: string, from: string, to: string, options: any, cache: any): Promise<{ files: Array<string>, sizes: Array<number>}> {
		return {files: [], sizes: []};
	}

	async copySound(platform: string, from: string, to: string, options: any): Promise<{ files: Array<string>, sizes: Array<number>}> {
		return {files: [], sizes: []};
	}

	async copyVideo(platform: string, from: string, to: string, options: any): Promise<{ files: Array<string>, sizes: Array<number>}> {
		return {files: [], sizes: []};
	}

	async copyBlob(platform: string, from: string, to: string, options: any): Promise<{ files: Array<string>, sizes: Array<number>}> {
		return {files: [], sizes: []};
	}

	async copyFont(platform: string, from: string, to: string, options: any): Promise<{ files: Array<string>, sizes: Array<number>}> {
		return await this.copyBlob(platform, from, to + '.ttf', options);
	}
}
