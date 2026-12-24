import type { Component, Element, ParentProps, ResolvedChildren } from "@nova_js/core";
import { children, createSignal, Show } from "@nova_js/core";

const [value] = createSignal(1);

const Primitive: Component = () => "ready";
const Parent: Component<ParentProps> = props => props.children;

children((): Element => ["a", 1, false, null]);

const resolved: ResolvedChildren = "child";

Show({
  get when() {
    return value();
  },
  children: current => current(),
  fallback: resolved
});

Show({
  get when() {
    return value();
  },
  keyed: true,
  children: current => current.toFixed(),
  fallback: resolved
});

void Primitive;
void Parent;
