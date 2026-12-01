# iot-comm.js

A JavaScript client library for secure communication with ESP IoT devices running the
[esp-iot-comm](https://github.com/mxmauro/esp-components/tree/master/esp_iot_comm) server component.

## Overview

`iot-comm.js` provides a secure, WebSocket-based client for connecting to ESP32 IoT devices that use the esp-iot-comm component. It
implements the same cryptographic protocols and communication patterns as the server, ensuring end-to-end security and reliable device
control.

## Key Features

- **Secure Communication**: AES-256 encryption with ECDH key exchange, ECDSA authentication, and challenge-response protection against
  replay attacks.
- **WebSocket Transport**: Real-time bidirectional communication.
- **User Management**: Create, delete, and manage user accounts on the device.
- **Credential Management**: Change and reset user credentials securely.
- **Device Lifecycle**: Reboot a connected device.
- **Cross-Platform**: Works in both Node.js and browser environments.
- **Event-Driven**: Listen for messages and connection events.
- **TypeScript Support**: Full TypeScript definitions included.
- **Server Identity Hook**: Optional SHA-256 fingerprint approval callback before authentication continues.

## Installation

### NodeJS

Install from npm:

```bash
npm install @mxmauro/iot-comm.js
```

### CDN

You can use the library directly in the browser via jsDelivr CDN without installing it:

```html
<script src="https://cdn.jsdelivr.net/gh/mxmauro/iot-comm.js@v0.1.0/dist/umd/index.js"></script>
```

Replace `v0.1.0` with the desired version tag.

## Examples

See the `examples/` directory for complete implementations:

- `examples/browser/` - Web browser demo with user interface
- `examples/nodejs/` - Node.js console and key generation examples

## Quick Start

### Generate ECDSA key pair

```ts
import { Client, toB64 } from '@mxmauro/iot-comm.js';

const { privateKey, publicKey } = await Client.generateECDSAKeyPair();

console.log('Private key:', toB64(privateKey));
console.log('Public key:', toB64(publicKey));
```

### Connect to a device

```ts
import { Client } from '@mxmauro/iot-comm.js';

const client = new Client();

await client.connect({
	hostname: '192.168.1.25:80',
	username: 'admin',
	privateKey: '<base64-private-key>',
	verifyServerFingerprint: async (fingerprint) => {
		return fingerprint === '<sha256-device-public-key-hex>';
	}
});
```

The `verifyServerFingerprint` callback receives the uppercase hexadecimal `SHA-256(devicePublicKey)` fingerprint derived
from the `/ws/init` response after the library verifies the server-provided device signature. Returning `true` continues
the connection, returning `false` aborts it with `ConnectionAbortedError`, and thrown errors are propagated from
`connect()`.

After a successful connection, `client.maxPacketSize` reports the maximum packet size advertised by the device and
`client.isAdmin` indicates whether the authenticated user has administrator privileges.

### Probe an unauthenticated device version

```ts
import { Client } from '@mxmauro/iot-comm.js';

const version = await Client.getDeviceVersion('192.168.1.25:80');
if (version) {
	console.log(`${version.project} ${version.version}`);
}
```

`Client.getDeviceVersion()` reads `http://<hostname>/version` without authenticating. It returns `undefined` when the endpoint is absent,
returns an error, provides malformed JSON, or is blocked by browser CORS policy.

### Cancel connection setup

Pass an `AbortSignal` to cancel an in-progress `connect()` call. The signal affects only setup; aborting it after a
successful connection does not close the session.

```ts
const abortController = new AbortController();
const connecting = client.connect({
	hostname: '192.168.1.25:80',
	username: 'admin',
	privateKey: '<base64-private-key>',
	signal: abortController.signal
});

abortController.abort(new Error('Connection cancelled'));
await connecting;
```

### Upload firmware with OTA

```ts
await client.uploadFirmware({
	image: firmwareBlob,
	onProgress: ({ sentBytes, totalBytes }) => {
		console.log(`Uploaded ${sentBytes}/${totalBytes}`);
	}
});
```

For browser use, `Blob` is the simplest input type. For Node.js or advanced cases, you can also pass an `ArrayBuffer`, `Uint8Array`,
`Buffer`, or a sync/async iterable of chunks. When the image source is iterable, you must also provide `imageSize`.

```ts
await client.uploadFirmware({
	image: async function* () {
		yield chunk1;
		yield chunk2;
		yield chunk3;
	}(),
	imageSize: totalFirmwareSize,
	chunkSize: 1024,
	signal: abortController.signal
});
```

The lower-level command methods are also available when you need manual control over the OTA session:

```ts
await client.otaBeginCommand(firmwareSize);
await client.otaWriteCommand(chunk);
await client.otaCancelCommand();
```

### Extend a device-specific protocol

`sendCommand()` and `sendCommandAndWaitReply()` are available for a device-specific adapter that owns its command identifiers and
payload codecs. For commands that return the standard four-byte error envelope, call `Client.throwIfCommandError(reply)` before
accepting a successful reply. This library intentionally does not define device-specific command payloads.

`openUdpChannel()` reserves the UDP-open API but currently rejects as unsupported.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Please ensure all changes maintain compatibility with the esp-iot-comm server protocol.
