import { clientOnly } from '@solidjs/start';
import { clientOnly as webClientOnly } from '@novajs/web';

// Wrong source: only named imports from `@novajs/web` match.
const A = clientOnly(() => import('./A'));

// Aliased local: the callee must be spelled `clientOnly`.
const B = webClientOnly(() => import('./B'));

export default [A, B];
