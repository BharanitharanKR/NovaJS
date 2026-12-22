import lazy from 'nova-js';
import * as nova from 'nova-js';

// Default and namespace bindings never match: the Babel plugin requires the
// binding path to be an ImportSpecifier (a *named* import).
const E = lazy(() => import('./E'));
const N = nova.lazy(() => import('./N'));
export { E, N };
