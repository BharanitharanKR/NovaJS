import { lazy } from "@nova_js/core";
import { createRouter, defineRoute, int } from "@nova_js/router";
import Home from "./pages/Home";

// Routes are plain config objects. `lazy` code-splits a page into its own
// chunk; `defineRoute` types `props.params` from the route's own path.
export const Router = createRouter({
  routes: [
    { path: "/", component: Home },
    { path: "/about", component: lazy(() => import("./pages/About")) },
    defineRoute({
      path: "/users/:id",
      matchFilters: { id: int },
      component: lazy(() => import("./pages/User"))
    }),
    { path: "*404", component: lazy(() => import("./pages/NotFound")) }
  ]
});

export const { paths } = Router;
