/**
 * `@nova_js/core/attribution` — the "why did this run" engine, re-exported from
 * `@nova_js/signals/attribution` so apps never import signals directly.
 *
 * One build for every tier and environment: this file has no wiring of its
 * own, and which engine it resolves to (the real one in dev/observe, the inert
 * twin in prod) is decided where `@nova_js/signals/attribution` is resolved —
 * by the same export conditions that pick the `@nova_js/core` runtime, so the two
 * always agree.
 */
export * from "@nova_js/signals/attribution";
