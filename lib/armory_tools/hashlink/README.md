# hashlink

HashLink JIT runtime, runs Kha's Kore-HL backend as bytecode. Everything is built from the HashLink sources in the Kha submodule (`Kha/Backends/Kore-HL/hl`), where the licenses are too.

- `Sources`, `extraParams.hxml`: Haxe library added to the project on Play.
- `bridge`: builds the binaries from the Kha submodule.
- `windows_x64`: built binaries, with one `kha.hdll` per graphics API.

## Building

```bash
node bridge/build_all.js
```

Run it when Kore or `Kha/Backends/Kore-HL` change. New natives also need a line in `bridge/prims.h`.

`recast.hdll` is built separately, from `lib/haxerecast/hl`. Rename the resulting `recast.dll`:

```bash
../../../Kha/Kore/Tools/windows_x64/kmake.exe --dynlib --compile --noshaders
```
