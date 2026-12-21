"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KhaExporter = void 0;
const fs = require("fs-extra");
const path = require("path");
const Exporter_1 = require("./Exporter");
const log = require("../log");
function writeU64(buffer, value, offset) {
    buffer.writeUInt32LE(value % 0x100000000, offset);
    buffer.writeUInt32LE(Math.floor(value / 0x100000000), offset + 4);
}
class KhaExporter extends Exporter_1.Exporter {
    constructor(options) {
        super();
        this.packed = new Set();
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
    sysdir() {
        return this.systemDirectory;
    }
    async export(name, targetOptions, haxeOptions) {
        return new Promise((resolve, reject) => {
            reject('Called an abstract function');
        });
    }
    setWidthAndHeight(width, height) {
        this.width = width;
        this.height = height;
    }
    setName(name) {
        this.name = name;
        this.safename = name.replace(/ /g, '-');
    }
    setSystemDirectory(systemDirectory) {
        this.systemDirectory = systemDirectory;
    }
    addShader(shader) {
    }
    addSourceDirectory(path) {
        this.sources.push(path);
    }
    addLibrary(library) {
        this.libraries.push(library);
    }
    removeSourceDirectory(path) {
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
    writePak(deploy) {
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
        const dirs = new Set();
        for (const entry of files) {
            fs.writeSync(pak, fs.readFileSync(path.join(deploy, entry.file)));
            fs.unlinkSync(path.join(deploy, entry.file));
            for (let dir = path.dirname(entry.file); dir !== '.'; dir = path.dirname(dir))
                dirs.add(dir);
        }
        fs.closeSync(pak);
        for (const dir of Array.from(dirs).sort((a, b) => b.length - a.length)) {
            if (fs.readdirSync(path.join(deploy, dir)).length === 0)
                fs.rmdirSync(path.join(deploy, dir));
        }
        log.info('Packed ' + files.length + ' assets into data.pak');
    }
    pack(result) {
        for (const file of result.files)
            this.packed.add(file);
        return result;
    }
    async copyImage(platform, from, to, options, cache) {
        return { files: [], sizes: [] };
    }
    async copySound(platform, from, to, options) {
        return { files: [], sizes: [] };
    }
    async copyVideo(platform, from, to, options) {
        return { files: [], sizes: [] };
    }
    async copyBlob(platform, from, to, options) {
        return { files: [], sizes: [] };
    }
    async copyFont(platform, from, to, options) {
        return await this.copyBlob(platform, from, to + '.ttf', options);
    }
}
exports.KhaExporter = KhaExporter;
//# sourceMappingURL=KhaExporter.js.map