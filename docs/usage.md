# Multispace setup

This development build targets BB 0.52.0 and Plugin SDK 0.6.255. Use a disposable BB profile while evaluating it. The plugin runs with full BB privileges. Review the [upstream sources and adaptations](../vendor/README.md) before installation.

From the plugin directory with Node 24, npm and the BB CLI on PATH, run

```sh
npm ci --ignore-scripts
bb plugin types --check .
bb plugin build .
bb plugin install .
```

Open Settings → Appearance. Choose **Multispace Rail** for Navigation and **Multispace Thread list** for the thread list. BB's Automatic option can also select them. Both must be active in the same window. With only one selected, including when using Top list, Home shows the full list and spaces are unavailable. Multispace leaves BB's choices alone.

To roll back, select **Rail** and **Thread list** in Appearance, or disable Multispace in Plugins. Keep BB's bundled Navigation and Thread list plugins enabled. Their IDs are `navigation/rail` and `thread-list/thread-list`. No app rebuild is required. Uninstalling can delete plugin data.
