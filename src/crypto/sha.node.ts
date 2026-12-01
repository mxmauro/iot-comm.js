import { createHash } from 'node:crypto';
import { type InputBuffer, toDataView } from '../utils/buffer';

// -----------------------------------------------------------------------------

// Computes a SHA-256 digest in Node.js environments.
export const sha256 = async (data: InputBuffer[]): Promise<ArrayBuffer> => {
	return new Promise((resolve) => {
		const h = createHash('sha256');

		data.forEach((buf) => {
			h.update(toDataView(buf));
		});
		const digest = h.digest();

		resolve(digest.buffer.slice(digest.byteOffset, digest.byteOffset + digest.byteLength) as ArrayBuffer);
	});
};
