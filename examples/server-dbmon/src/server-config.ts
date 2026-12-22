// Evaluated in the server-function handler graph before any dispatch (see
// `serverFunctions.configure` in vite.config.ts).
import { configureServerFunctionsServer } from "@novajs/web/server-functions/server";
import { createFlightDataCollector } from "@novajs/router/server";
import { Router } from "./router";

configureServerFunctionsServer({
  collectFlightData: createFlightDataCollector(Router)
});
