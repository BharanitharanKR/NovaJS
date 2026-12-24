import { renderToStream } from "@nova_js/web";
import manifest from "virtual:nova-manifest";
import Shell from "../shared/src/components/Shell";
import App from "../shared/src/components/App";

export function render(url: string) {
  return renderToStream(
    () => (
      <Shell clientEntry="/client.tsx">
        <App url={url} />
      </Shell>
    ),
    { manifest }
  );
}
