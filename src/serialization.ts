import { stringToNulTerminatedBuffer } from './utils/buffer';
import { validateUserName } from './utils/validation';

// -----------------------------------------------------------------------------

export const encodeUserName = (name: string): Buffer => stringToNulTerminatedBuffer(validateUserName(name));
