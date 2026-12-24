import { createServerReference as createServerReference_1 } from "@nova_js/web/server-functions";
import { rows } from "./db";
const count = [];
for (const {} of rows) {
  count.push(1);
}
export const version = createServerReference_1("version-4691ef5d", "version");
export const keep = () => count.length;
