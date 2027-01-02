#define HL_NAME(n) hl_##n
#include "../../../../Kha/Backends/Kore-HL/kinc-bridge/bridge.c"

static void (*frame_callback)(void);

// Called by Kha's bridge every frame, HL/C builds define it in kore_sources.c
void frame() {
	frame_callback();
}

HL_PRIM void HL_NAME(set_frame)(vclosure *callback) {
	frame_callback = (void (*)(void))callback->fun;
}

DEFINE_PRIM(_VOID, set_frame, _FUN(_VOID, _NO_ARG));

#include "prims.h"
