# Nova Element

[![npm](https://img.shields.io/npm/v/@nova_js/element?label=%40nova_js%2Felement)](https://www.npmjs.com/package/@nova_js/element)
[![CI](https://github.com/BharanitharanKR/NovaJS/actions/workflows/main-ci.yml/badge.svg?branch=main)](https://github.com/BharanitharanKR/NovaJS/actions/workflows/main-ci.yml)

`@nova_js/element` turns NovaJS components into standard custom elements. The result is a plain HTML tag that can be used in any page or framework, with shadow DOM style isolation by default.

Reach for it when you want to publish a component as a web component, or build an app out of nested custom elements. It is built on [Component Register](https://github.com/ryansolid/component-register) and its mixin pattern for composing behaviour.

## Quick start

The easiest way to start is a new Vite project:

```sh
npm create novajs@latest
```

To add custom elements to an existing Vite project, install the package and the Vite plugin:

```sh
npm i @nova_js/element @nova_js/core
npm i -D @nova_js/vite-plugin
```

Then add the plugin to your Vite config:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import nova from "@nova_js/vite-plugin";

export default defineConfig({
  plugins: [nova()],
});
```

## Custom elements

The simplest way to create a web component is the `customElement` method. Its arguments are:

1. The custom element tag, for example `"my-component"`. Tags must contain a hyphen.
2. Optional default prop values, for example `{ someProp: "one" }`. Props without a default are ignored by `customElement`.
3. The component function. It receives the wrapped props as the first argument and an object with the underlying `element` as the second.

```jsx
import { customElement } from "@nova_js/element";

customElement("my-component", { someProp: "one", otherProp: "two" }, (props, { element }) => {
  return <div>{props.someProp} {props.otherProp}</div>;
});
```

Import the file that defines the element once, then use the tag anywhere in your HTML:

```html
<my-component some-prop="hello"></my-component>
```

See [sample.jsx](./sample.jsx) for a complete example.

## Disabling the shadow DOM

A shadow DOM is used by default for style isolation. Call `noShadowDOM()` inside the component to render into the light DOM instead:

```jsx
import { customElement, noShadowDOM } from "@nova_js/element";

customElement("my-component", { someProp: "one" }, (props, { element }) => {
  noShadowDOM();
  return <div>{props.someProp}</div>;
});
```

## Exports

- `customElement(tag, defaultProps, component)` registers a NovaJS component as a custom element.
- `noShadowDOM()` opts the current component out of shadow DOM rendering.
- `withNova` is the mixin used by `customElement`, for composing your own element with Component Register.
- `getCurrentElement()` returns the custom element for the component currently rendering.
- `hot(module, tag)` marks a component for hot replacement with Component Register. Vite projects using `@nova_js/vite-plugin` do not need to call it directly.

## Composing with withNova

Under the hood, `customElement` uses Component Register mixins. If you want to add your own mixins, compose them with `withNova`:

```jsx
import { register, compose } from "component-register";
import { withNova } from "@nova_js/element";

compose(
  register("my-component", { someProp: "one", otherProp: "two" }),
  withNova,
)((props, { element }) => {
  return <div>{props.someProp}</div>;
});
```
