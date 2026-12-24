// The published declarations, checked as a consumer with `skipLibCheck: false`
// sees them (tsconfig.test.libcheck.json). A declaration that imports a name
// `@nova_js/core` strips from its own (`@internal` + `stripInternal`) fails here:
// rc.22's client.d.ts imported `heldRead` from "@nova_js/core". A runtime seam
// comes from `@nova_js/core/internal`, which declares it.
import "@nova_js/web";
import "@nova_js/web/storage";
import "@nova_js/web/performance-tracks";
import "@nova_js/web/serialization";
import "@nova_js/web/serialization/decode";
import "@nova_js/web/server-functions";
import "@nova_js/web/server-functions/server";
import "@nova_js/web/server-functions/client";
import "@nova_js/web/server-functions/rich-args";
import "@nova_js/web/frames";
import "@nova_js/web/frames/server";
import "@nova_js/web/frames/client";
import "@nova_js/web/frames/trace";
import "@nova_js/web/frames/regions";
import "@nova_js/web/frames/assets";
import "@nova_js/web/frames/wire";
