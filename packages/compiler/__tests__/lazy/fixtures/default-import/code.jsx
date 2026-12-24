import lazy from '@nova_js/core';
import * as nova from '@nova_js/core';

// Default and namespace bindings never match: the Babel plugin requires the
// binding path to be an ImportSpecifier (a *named* import).
const E = lazy(() => import('./E'));
const N = nova.lazy(() => import('./N'));
export { E, N };
