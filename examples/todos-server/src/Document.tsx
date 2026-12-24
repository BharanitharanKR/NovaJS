import { HydrationScript, type JSX } from "@nova_js/web";

export default function Document(props: { children?: JSX.Element }) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="TodoMVC as a Nova Server Component" />
        <title>Nova 2.0 Todos (server components)</title>
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
