# QuickBang interface

## How a search travels

The homepage submits a GET form to `/?q=…`. The browser's address bar uses the same route when configured with `https://quickbang.aysh.me/?q=%s`. Both paths use the [redirect handler](../src/main.ts).

The handler builds a lookup table from [the bundled shortcuts](../bang.ts), applies local overrides and looks for a standalone `!` or `:` shortcut token. For example, `!gh vite pwa` opens GitHub search, `:yt street food` opens YouTube and `!w` opens Wikipedia. `site:github.com` and `10:30` stay in the query. An unrecognized shortcut falls back to the selected engine. Brave is the initial default.

With a destination, the handler calls `location.replace`. With an empty query or a `page` parameter, it loads [the interface](../src/webui.ts). The stylesheet and [keycap illustration](../src/art.ts) load with the interface so direct searches can skip them.

## Views and state

| Route | Behavior |
| --- | --- |
| `/` | Press `/` to focus search. Select a shortcut to prefill the input. Escape clears it. Browser setup, a copyable URL and the default-engine selector are below search. |
| `/?page=directory` | Filter by name, domain or shortcut. The directory puts exact matches first and renders 24 results at a time. Selecting one returns to the search field. |
| `/?page=custom-bangs` | Add, edit or delete a shortcut. Its domain handles a bare bang. Its HTTP or HTTPS URL must include `{{{s}}}` for the encoded query. |

The browser stores the engine key in `default-bang`, custom entries in `custom-bangs` and the theme override in `qb-theme`. Each custom entry has `shortcut`, `domain` and `searchUrl` fields. These settings belong to the current browser and origin. Deleting an override restores the built-in shortcut.

## Release checks

Run `pnpm install --frozen-lockfile` and `pnpm build`. The build type-checks the app and creates the Vite bundle and PWA service worker. Use `pnpm preview` for a local production preview.

1. Check both themes on a narrow phone and a desktop. Copy the setup URL and verify the final `%s`.
2. Try `!g C++`, `:yt coffee`, `!w` and a query with no shortcut. Confirm the configured default handles the last case.
3. Search the directory, page through it, select a result and use browser Back.
4. Add a custom shortcut in one tab. Edit another in a second tab. Confirm both survive a reload and canceling deletion leaves the list unchanged.
