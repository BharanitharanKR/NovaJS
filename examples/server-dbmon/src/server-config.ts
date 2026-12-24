// Evaluated in the server-function handler graph before any dispatch (see
// `serverFunctions.configure` in vite.config.ts).
import { configureServerFunctionsServer } from "@nova_js/web/server-functions/server";
import { createFlightDataCollector } from "@nova_js/router/server";
import { Router } from "./router";

configureServerFunctionsServer({
  collectFlightData: createFlightDataCollector(Router)
});
