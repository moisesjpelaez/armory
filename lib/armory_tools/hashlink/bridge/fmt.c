#define HL_NAME(n) fmt_##n
#include <hl.h>

// Kha removes the image decoders from fmt.c but still lists them as natives
HL_PRIM void HL_NAME(jpg_decode)() { hl_error("JPG decoding is not available"); }
HL_PRIM void HL_NAME(png_decode)() { hl_error("PNG decoding is not available"); }

#include "../../../../Kha/Backends/Kore-HL/hl/libs/fmt/fmt.c"
