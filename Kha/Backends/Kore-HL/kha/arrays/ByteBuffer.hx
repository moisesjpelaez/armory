package kha.arrays;

abstract ByteBuffer(Pointer) from Pointer to Pointer {
	function new(bytearray: Pointer) {
		this = bytearray;
	}

	public static function create(length: Int): ByteBuffer {
		return new ByteBuffer(new hl.Bytes(length));
	}
}
