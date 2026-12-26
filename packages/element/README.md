# @nova_js/element

[![npm](https://img.shields.io/npm/v/@nova_js/element?label=%40nova_js%2Felement)](https://www.npmjs.com/package/@nova_js/element)
[![CI](https://github.com/BharanitharanKR/NovaJS/actions/workflows/main-ci.yml/badge.svg?branch=main)](https://github.com/BharanitharanKR/NovaJS/actions/workflows/main-ci.yml)

Write a Web Component as a NovaJS component. `@nova_js/element` registers a custom element whose props are reactive and whose content NovaJS renders, inside a shadow root by default.

Use it when a component has to work outside a NovaJS app: in plain HTML, in a page built with another framework, or in a design system shipped as custom elements. Inside a NovaJS app, plain components are simpler.

## Install

```sh
npm i @nova_js/element @nova_js/core @nova_js/web
npm i -D vite @nova_js/vite-plugin
```

Or start from `npm create novajs@latest` and add `@nova_js/element`. The [NovaJS README](https://github.com/BharanitharanKR/NovaJS#add-novajs-to-an-existing-vite-project) has the Vite and TypeScript setup.

## Define an element

```tsx
import { createSignal } from "@nova_js/core";
import { customElement } from "@nova_js/element";

customElement("my-counter", { step: 1 }, props => {
  const [count, setCount] = createSignal(0);
  return <button onClick={() => setCount(c => c + props.step)}>Count: {count()}</button>;
});
```

`customElement(tag, defaults, component)` takes:

1. **The tag name.** Custom element names must contain a hyphen.
2. **Default prop values** (optional). Only the props listed here are tracked.
3. **The component.** Its first argument is the props, and its second is `{ element }`, the element instance.

It returns the element's class. To make an element without props, leave the defaults out: `customElement("my-badge", () => <span>New</span>)`.

Then use the element anywhere HTML goes:

```html
<my-counter step="5"></my-counter>
```

## Props

Each prop in the defaults becomes both a property on the element and an attribute, with camelCase names turned into hyphenated ones (`someProp` is the `some-prop` attribute). Reading `props.step` inside the component is reactive: setting `element.step = 10` or changing the attribute updates only what reads it.

Attribute values are strings. When a prop's default isn't a string, the attribute is parsed as JSON, so `step="5"` arrives as the number `5`. Props with string defaults keep the attribute text as it is.

## Shadow DOM and styles

The content renders into a shadow root, so page styles don't leak in and the element's styles don't leak out. Put the element's CSS inside it:

```tsx
customElement("my-badge", () => (
  <>
    <style>{`span { padding: 2px 8px; border-radius: 999px; background: #7c5cff; color: white; }`}</style>
    <span>New</span>
  </>
));
```

To render into the element itself instead, without a shadow root, call `noShadowDOM()` at the start of the component:

```tsx
import { customElement, noShadowDOM } from "@nova_js/element";

customElement("my-plain-badge", () => {
  noShadowDOM();
  return <span>New</span>;
});
```

Event handlers such as `onClick` work inside the shadow root. When the element is removed from the page, NovaJS disposes the component, so its `onCleanup` callbacks run.

## Inside a NovaJS app

An element placed inside a NovaJS tree reads context from that tree with `useContext`, including when it's placed into a slot.

If an element library bundles its own copy of `@nova_js/core`, context can't cross into it. The element still renders, without the context, and logs a warning that names the element.

## TypeScript

To use an element in NovaJS JSX with type checking, declare it in a module file (any `.ts` file with an import or export):

```ts
import type { JSX } from "@nova_js/web/jsx-runtime";

declare module "@nova_js/web/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      "my-counter": JSX.HTMLAttributes<HTMLElement> & { step?: number };
    }
  }
}
```

## Lower-level API

`customElement` is a shortcut over [component-register](https://github.com/ryansolid/component-register), the small library that does the custom element plumbing. To add your own behavior, compose its mixins with `withNova`:

```tsx
import { compose, register } from "component-register";
import { withNova } from "@nova_js/element";

compose(
  register("my-component", { someProp: "one" }),
  withNova
)((props, { element }) => <span>{props.someProp}</span>);
```

`getCurrentElement()` returns the element that's being set up, for code that runs inside the component but doesn't receive `{ element }`.

`hot(module, tag)` is component-register's hot reload hook. It uses webpack's and Parcel's `module.hot` API, which Vite doesn't have, so leave it out of Vite projects.
