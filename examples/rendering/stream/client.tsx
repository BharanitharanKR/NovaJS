import { hydrate } from "@nova_js/web";
import Shell from "../shared/src/components/Shell";
import App from "../shared/src/components/App";

hydrate(
  () => (
    <Shell clientEntry="/client.tsx">
      <App />
    </Shell>
  ),
  document
);
