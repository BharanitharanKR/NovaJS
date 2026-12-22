// The published declarations, checked as a consumer with `skipLibCheck: false`
// sees them (tsconfig.test.libcheck.json). A declaration that imports a name
// `nova-js` strips from its own (`@internal` + `stripInternal`) fails here:
// rc.22's client.d.ts imported `heldRead` from "nova-js". A runtime seam
// comes from `nova-js/internal`, which declares it.
import "@novajs/web";
import "@novajs/web/storage";
import "@novajs/web/performance-tracks";
import "@novajs/web/serialization";
import "@novajs/web/serialization/decode";
import "@novajs/web/server-functions";
import "@novajs/web/server-functions/server";
import "@novajs/web/server-functions/client";
import "@novajs/web/server-functions/rich-args";
import "@novajs/web/frames";
import "@novajs/web/frames/server";
import "@novajs/web/frames/client";
import "@novajs/web/frames/trace";
import "@novajs/web/frames/regions";
import "@novajs/web/frames/assets";
import "@novajs/web/frames/wire";
