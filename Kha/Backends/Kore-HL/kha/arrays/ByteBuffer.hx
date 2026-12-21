package kha.arrays;

abstract ByteBuffer(Pointer) from Pointer to Pointer {
	function new(bytearray: Pointer) {
		this = bytearray;
	}

	public static function create(length: Int): ByteBuffer {
		var bytes = new hl.Bytes(length);
		bytes.fill(0, length, 0);
		return new ByteBuffer(bytes);
	}

	public function free() {}
}
