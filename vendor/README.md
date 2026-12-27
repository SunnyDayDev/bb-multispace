# BB sidebar sources

Derived from [get-bb/bb at d7a3c5d](https://github.com/get-bb/bb/tree/d7a3c5d715c00f32decdbaf309e9b74e1ae89de7) (BB 0.52.0, [MIT](LICENSE)). The same notice covers the adapted Rail tests in [tests](../tests/rail.test.tsx).

- `navigation/` contains the Rail dependency tree from `plugins/navigation/app`. The host supplies Settings. Top list remains a bundled option.
- `thread-list/` contains the frontend dependencies from `plugins/thread-list`. The entry exports the list component. Only the RPC schema is retained from the backend. The bundled plugin owns Move and the original preferences.
- `ui/` contains the registry files selected by BB's `scripts/lib/plugin-fork.mjs` from `packages/plugin-registry/r` for the two components' alias imports.

When updating, compare both upstream plugins, regenerate the UI from the same revision, check the runtime shims and SDK pin, and rerun the standalone and live checks.

The preference synchronization tests in [tests/preferences-sync.test.ts](../tests/preferences-sync.test.ts) derive from the same upstream revision. The list reads and writes through a validated relay to the original plugin. It refreshes on focus, reconnection and periodically while visible. A failed read retains the layout and makes preferences read-only until a successful refresh.

The list entry supplies one filtered dataset to the original selection, reveal and grouping consumers. The sidebar model buckets a scoped row by its root project and passes the original row through for rendering and actions. Home retains the upstream data cache and paging. The model fixtures come from the same upstream source and are used by the rendering tests.
