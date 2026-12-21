package kha.netsync;

import haxe.io.Bytes;
#if js
import js.Browser;
import js.html.BinaryType;
import js.html.WebSocket;
#end
import kha.System;

class State {
	public var time: Float;
	public var data: Bytes;

	public function new(time: Float, data: Bytes) {
		this.time = time;
		this.data = data;
	}
}

class Session {
	public static inline var START = 0;
	public static inline var ENTITY_UPDATES = 1;
	public static inline var CONTROLLER_UPDATES = 2;
	public static inline var REMOTE_CALL = 3;
	public static inline var PING = 4;
	public static inline var SESSION_ERROR = 5;
	public static inline var PLAYER_UPDATES = 6;

	public static inline var RPC_SERVER = 0;
	public static inline var RPC_ALL = 1;

	static var instance: Session = null;

	var entities: Map<Int, Entity> = new Map();
	var controllers: Map<Int, Controller> = new Map();

	public var maxPlayers: Int;
	public var currentPlayers: Int = 0;
	public var ping: Float = 1;

	var address: String;
	var port: Int;
	var startCallback: Void->Void;
	var refusedCallback: Void->Void;
	var resetCallback: Void->Void;
	var localClient: Client;

	public var network: Network;

	var updateTaskId: Int;
	var pingTaskId: Int;

	public var me(get, null): Client;

	function get_me(): Client {
		return localClient;
	}

	public function new(maxPlayers: Int, address: String, port: Int) {
		instance = this;
		this.maxPlayers = maxPlayers;
		this.address = address;
		this.port = port;
	}

	public static function the(): Session {
		return instance;
	}

	public function addEntity(entity: Entity): Void {
		entities.set(entity._id(), entity);
	}

	public function addController(controller: Controller): Void {
		trace("Adding controller id " + controller._id());
		controller._inputBufferIndex = 0;
		controllers.set(controller._id(), controller);
	}


	public function sendControllerUpdate(id: Int, bytes: haxe.io.Bytes) {
		if (controllers.exists(id)) {
			if (controllers[id]._inputBuffer.length < controllers[id]._inputBufferIndex + 4 + bytes.length) {
				var newBuffer = Bytes.alloc(controllers[id]._inputBufferIndex + 4 + bytes.length);
				newBuffer.blit(0, controllers[id]._inputBuffer, 0, controllers[id]._inputBufferIndex);
				controllers[id]._inputBuffer = newBuffer;
			}

			controllers[id]._inputBuffer.setInt32(controllers[id]._inputBufferIndex, bytes.length);
			controllers[id]._inputBuffer.blit(controllers[id]._inputBufferIndex + 4, bytes, 0, bytes.length);
			controllers[id]._inputBufferIndex += (4 + bytes.length);
		}
	}

	function sendPing() {
		var bytes = haxe.io.Bytes.alloc(5);
		bytes.set(0, kha.netsync.Session.PING);
		bytes.setFloat(1, Scheduler.realTime());

		sendToServer(bytes);
	}

	function sendPlayerUpdate() {
	}

	public function receive(bytes: Bytes, client: Client = null): Void {
		switch (bytes.get(0)) {
			case START:
				var index = bytes.get(1);
				localClient = new LocalClient(index);
				Scheduler.resetTime();
				startCallback();
			case ENTITY_UPDATES:
				var time = bytes.getDouble(1);
				var offset = 9;
				for (entity in entities) {
					entity._receive(offset, bytes);
					offset += entity._size();
				}
				Scheduler.warp(time);
			case REMOTE_CALL:
				switch (bytes.get(1)) {
					case RPC_SERVER:
					// Mainly a safeguard, packets with RPC_SERVER should not be received here
					case RPC_ALL:
						executeRPC(bytes);
				}
			case PING:
				var sendTime = bytes.getFloat(1);
				ping = Scheduler.realTime() - sendTime;
			case SESSION_ERROR:
				refusedCallback();
			case PLAYER_UPDATES:
				currentPlayers = bytes.getInt32(1);
		}
	}



	function executeRPC(bytes: Bytes) {
		var args = new Array<Dynamic>();
		var syncId = bytes.getInt32(2);
		var index: Int = 6;

		var classnamelength = bytes.getUInt16(index);
		index += 2;
		var classname = "";
		for (i in 0...classnamelength) {
			classname += String.fromCharCode(bytes.get(index));
			++index;
		}

		var methodnamelength = bytes.getUInt16(index);
		index += 2;
		var methodname = "";
		for (i in 0...methodnamelength) {
			methodname += String.fromCharCode(bytes.get(index));
			++index;
		}

		while (index < bytes.length) {
			var type = bytes.get(index);
			++index;
			switch (type) {
				case 0x42: // B
					var value: Bool = bytes.get(index) == 1;
					++index;
					trace("Bool: " + value);
					args.push(value);
				case 0x46: // F
					var value: Float = bytes.getDouble(index);
					index += 8;
					trace("Float: " + value);
					args.push(value);
				case 0x49: // I
					var value: Int = bytes.getInt32(index);
					index += 4;
					trace("Int: " + value);
					args.push(value);
				case 0x53: // S
					var length = bytes.getUInt16(index);
					index += 2;
					var str = "";
					for (i in 0...length) {
						str += String.fromCharCode(bytes.get(index));
						++index;
					}
					trace("String: " + str);
					args.push(str);
				default:
					trace("Unknown argument type.");
			}
		}
		if (syncId == -1) {
			Reflect.callMethod(null, Reflect.field(Type.resolveClass(classname), methodname + "_remotely"), args);
		}
		else {
			Reflect.callMethod(SyncBuilder.objects[syncId], Reflect.field(SyncBuilder.objects[syncId], methodname + "_remotely"), args);
		}
	}

	public function waitForStart(callback: Void->Void, refuseCallback: Void->Void, errorCallback: Void->Void, closeCallback: Void->Void,
			resCallback: Void->Void): Void {
		startCallback = callback;
		refusedCallback = refuseCallback;
		resetCallback = resCallback;
		network = new Network(address, port, errorCallback, function() {
			closeCallback();
			reset();
		});
		network.listen(function(bytes: Bytes) {
			receive(bytes);
		});
		updateTaskId = Scheduler.addFrameTask(update, 0);
		ping = 1;
		pingTaskId = Scheduler.addTimeTask(sendPing, 0, 1);
	}

	function reset() {
		Scheduler.removeFrameTask(updateTaskId);
		Scheduler.removeTimeTask(pingTaskId);
		currentPlayers = 0;
		ping = 1;
		controllers = new Map();
		entities = new Map();
		resetCallback();
	}

	public function update(): Void {
		for (controller in controllers) {
			if (controller._inputBufferIndex > 0) {
				var bytes = haxe.io.Bytes.alloc(22 + controller._inputBufferIndex);
				bytes.set(0, kha.netsync.Session.CONTROLLER_UPDATES);
				bytes.setInt32(1, controller._id());
				bytes.setDouble(5, Scheduler.time());
				bytes.setInt32(13, System.windowWidth(0));
				bytes.setInt32(17, System.windowHeight(0));
				bytes.set(21, 0); // System.screenRotation.getIndex());

				bytes.blit(22, controller._inputBuffer, 0, controller._inputBufferIndex);

				sendToServer(bytes);
				controller._inputBufferIndex = 0;
			}
		}
	}


	public function sendToServer(bytes: Bytes): Void {
		network.send(bytes, false);
	}
}
