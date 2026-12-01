import { type InputBuffer, toArrayBuffer } from '../utils/buffer';

// -----------------------------------------------------------------------------

// Computes a SHA-256 digest in browser environments.
export const sha256 = async (data: InputBuffer[]): Promise<ArrayBuffer> => {
	const digest = await crypto.subtle.digest('SHA-256', toArrayBuffer(data));

	return digest;
};
