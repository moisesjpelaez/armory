# hashlink

HashLink 1.16 runtime, runs Kha's Kore-HL backend as JIT bytecode.

- `Sources`, `extraParams.hxml`: Haxe library added to the project on Play.
- `bridge`: builds `kha.hdll` (Kore and the Kore-HL natives) from the Kha submodule.
- `windows_x64`: HashLink binaries, with one `kha.hdll` per graphics API.

## Building kha.hdll

Rebuild it when Kore or `Kha/Backends/Kore-HL/kinc-bridge` change. New natives also need a line in `bridge/prims.h`.

```bash
cd bridge
../../../../Kha/Kore/Tools/windows_x64/kmake.exe --dynlib --compile --noshaders -g direct3d11
```

Move the resulting `bridge/kha.dll` to `windows_x64/direct3d11/kha.hdll`. Do the same with `-g opengl` for `windows_x64/opengl`.

`bullet.hdll` and `recast.hdll` build the same way, without `-g`, from `lib/haxebullet/hl` and `lib/haxerecast/hl`.
