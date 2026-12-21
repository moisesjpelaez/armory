package kha.js;

import haxe.io.Bytes;
import js.html.XMLHttpRequest;

class MobileWebAudioSound extends kha.Sound {
	public var _buffer: Dynamic;

	public function new(filename: String, done: kha.Sound->Void, failed: AssetError->Void) {
		super();
		#if kha_pak
		final data = kha.LoaderImpl.pakData(filename);
		if (data != null) {
			decode(data.slice().buffer, filename, done, failed);
			return;
		}
		#end
		var request = untyped new XMLHttpRequest();
		request.open("GET", filename, true);
		request.responseType = "arraybuffer";

		request.onerror = function() {
			failed({url: filename});
		};

		request.onload = function() {
			decode(request.response, filename, done, failed);
		};
		request.send(null);
	}

	function decode(data: js.lib.ArrayBuffer, filename: String, done: kha.Sound->Void, failed: AssetError->Void): Void {
		compressedData = Bytes.ofData(data);
		uncompressedData = null;
		MobileWebAudio._context.decodeAudioData(compressedData.getData(), function(buffer) {
			length = buffer.duration;
			channels = buffer.numberOfChannels;
			_buffer = buffer;
			done(this);
		}, function() {
			failed({url: filename, error: "Audio format not supported"});
		});
	}

	override public function uncompress(done: Void->Void): Void {
		done();
	}
}
