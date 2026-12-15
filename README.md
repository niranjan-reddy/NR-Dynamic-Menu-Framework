# NR's Dynamic Menu Framework

A dependency-free TypeScript menu renderer for web and hybrid apps. It reads a JSON map and configuration, rendering a sidebar, header, or hamburger menu with nested expandable sections. It works with plain JavaScript and with frameworks that provide a DOM element, including Angular, React, and Vue.

## License

The framework is proprietary; see [LICENSE.txt](LICENSE.txt). Personal and qualifying not-for-profit use is permitted under its terms. Commercial and enterprise use requires prior written permission, and modifications must be contributed back and notified to the Licensor.

## Try the Angular shopping-cart sample

The [Angular + TypeScript sample](sample-implementation-project-angular+ts/README.md) includes a multi-level menu, Angular Router integration, and an in-memory shopping cart. Its `vendor/` directory contains a local snapshot of the menu binaries; no remote menu package is needed.

With Node.js 20.19+, 22.12+, or 24, run from the repository root:

```sh
cd sample-implementation-project-angular+ts
npm install
npm start
```

Open the address printed by Angular CLI (normally `http://localhost:4200/`). Expand the menu, navigate the catalog, and add or remove items from the cart. See the [sample README](sample-implementation-project-angular+ts/README.md) for build and binary update instructions.

## Adopt the framework in your project

**1. Build the framework.** Review the [license](LICENSE.txt), then clone or download this repository. From its root, install the development dependencies and build the framework:

```sh
npm install
npm run build
```

**2. Add the framework locally.** For a Node-based project, install the built repository by filesystem path (replace the path with your local checkout):

```sh
npm install /path/to/NR-Dynamic-Menu-Framework
```

The package provides CommonJS `dist/index.js` and TypeScript declarations; your application's bundler must support CommonJS dependencies. Alternatively, copy `dist/nr-dynamic-menu.js` into your application's public assets for use as a browser script. The build output is generated locally and is not committed under the root `dist/` directory.

**3. Provide the JSON files.** Copy the root `dynamic-menu-map.json` and `dynamic-menu-config.json` into your application's public assets so they are served at `/dynamic-menu-map.json` and `/dynamic-menu-config.json`. Edit them for your menu and make their versions match. If your app is hosted under a subpath, serve the files there and pass their URLs using `mapUrl` and `configUrl`. Serve the application over HTTP(S), not `file:`.

**4. Configure routes.** Configure the pages and routes in your host application, and use their paths as the menu items' `href` values. The menu does not create routes or pages.

**5. Mount the menu.** Add a container such as `<div id="menu"></div>` to your application. After it is mounted, initialize the menu and handle errors:

```ts
import { createMenu } from 'nr-dynamic-menu-framework';

const element = document.getElementById('menu');
if (!element) throw new Error('Missing menu element');
try {
  const menu = await createMenu(element);
  // Retain menu and call menu.destroy() when the host unmounts.
} catch (error) {
  console.error('Could not load navigation', error);
}
```

For a script tag, load your local copy of `nr-dynamic-menu.js` before calling `NRDynamicMenu.createMenu(element)`; handle the returned promise and errors in the same way.

**6. Integrate and verify.** For client-side routing and component cleanup, follow [Routing and lifecycle](#routing-and-lifecycle). Verify that the JSON URLs load, menu links reach your configured routes, and expansion works. To run the framework's own tests from its repository root, use `npm test`.

## Framework compatibility

The renderer is framework-independent and can be integrated with Vue.js, React, and Angular wherever a browser DOM element is available. The included Angular sample demonstrates the integration; React and Vue integrations have not been independently demonstrated or verified in this repository. Mount on the client after the element exists, use the framework's lifecycle cleanup, and adapt routing as described below. Server-side rendering must defer initialization until the browser. Compatibility depends on your bundler, browser, and host application's setup, and is not a guarantee of support for every version or browser.

## JSON format

See the two root JSON files for complete examples. Both files require a nonempty `version` string; their versions must match exactly. The map contains an `items` array; every item requires a unique `id` and `label`, and can have an `href`, a plain-text `icon`, and a nested `children` array. Links and branches can coexist on one item. Branches start collapsed. Labels and icons are always rendered as text, never HTML.

The config accepts `layout` (`sidebar`, the default, `header`, or `hamburger`), `language` (a language tag such as `en`, applied to the navigation element), `webFramework` (informational), `colors` (`background`, `text`, `accent`) and `size` (a font size such as `16px`, `1rem`, `medium`, or `100%`). Colors accept named colors, hex, and supported numeric `rgb`/`hsl` forms. Invalid input, mismatched versions, failed HTTP requests and malformed JSON reject the promise.

## Routing and lifecycle

By default, links use normal browser navigation. Point `href` at routes already configured in the host application; this library does not discover components, register routes, enforce permissions, or load application modules. To use a client-side router, intercept ordinary clicks and delegate to that router:

```ts
const menu = await createMenu(element, {
  onNavigate(item, event) {
    // Preserve new-tab and other modified-click behavior.
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // This example handles only root-relative paths; check that your router owns them.
    if (!item.href || !item.href.startsWith('/') || item.href.startsWith('//')) return;
    event.preventDefault();
    router.navigate(item.href); // Adapt to your router's API.
  }
});
```

Only intercept routes your application owns; leave external, `mailto:` and `tel:` links to the browser. Mount after the element exists and call `destroy()` when its component unmounts. For example, use a React effect, Vue `onMounted`/`onUnmounted`, or Angular's view initialization and destruction hooks. Account for the promise resolving after unmount: destroy the returned controller immediately if the host has already unmounted. Multiple instances are supported. See the [Angular sample component](sample-implementation-project-angular+ts/src/app/app.component.ts) for a concrete integration.

## Security and compatibility

Menu JSON is data, not code. URLs are restricted to HTTP(S), `mailto:`, `tel:`, and relative paths; validate and authorize destinations on the server as well. Only load trusted configuration from origins permitted by your application and CORS policy. The generated styles use an inline `<style>` element and CSS custom properties, so a restrictive Content Security Policy must allow them. Buttons use native keyboard behavior and expose `aria-expanded` and `aria-controls`; no custom arrow-key menu navigation is provided.

The output targets ES2016 and requires browser DOM APIs, `fetch`, `Promise`, `URL`, and CSS custom properties. Older browsers and hybrid WebViews may need polyfills or a separate transpilation step; compatibility with every browser cannot be guaranteed. Test against your target browsers and assistive technologies.