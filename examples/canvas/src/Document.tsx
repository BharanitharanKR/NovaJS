import { HydrationScript, type JSX } from "@nova_js/web";

export default function Document(props: { children?: JSX.Element }) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="Nova Canvas — a multiplayer canvas over one broadcast" />
        <title>Nova Canvas</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
