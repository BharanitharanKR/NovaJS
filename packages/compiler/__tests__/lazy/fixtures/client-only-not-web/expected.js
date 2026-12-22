import { clientOnly } from "@solidjs/start";
import { clientOnly as webClientOnly } from "@novajs/web";
const A = clientOnly(() => import("./A"));
const B = webClientOnly(() => import("./B"));
export default [A, B];
