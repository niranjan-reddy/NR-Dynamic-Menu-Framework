# Angular shopping cart sample

This standalone Angular application uses a local copy of NR's Dynamic Menu Framework in `vendor/`; it does not depend on the parent project or a remote menu package. The menu map and settings are in `public/dynamic-menu-map.json` and `public/dynamic-menu-config.json`. The Angular router maps their links to sample pages, and the cart is held in memory for the current browser session.

Use Node.js 20.19+, 22.12+, or 24 (Angular 21's supported versions), then run from this directory:

```sh
npm install
npm start
```

Open the address printed by Angular CLI (normally `http://localhost:4200/`). Expand the menu sections, navigate between categories, add products to the cart, and remove them on the cart page. To create a production build, run `npm run build`; output is placed in `dist/shopping-sample/`.

The framework files in `vendor/` are a snapshot of the parent project's `dist/index.js` and `dist/index.d.ts`. To update them, build the framework separately and copy those two files into `vendor/`. The sample itself does not need the parent project to run.