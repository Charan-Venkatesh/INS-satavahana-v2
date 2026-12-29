# INS Satavahana: battery systems trainer

Web simulator with three circuits: battery agitation, ventilation and cooling.
It is a static site: no install or build step is needed to run it.

## Run

    python3 -m http.server 4182 --directory public

Then open http://localhost:4182

## Layout

    public/            the website, exactly as served
      *.html           home page and the three circuits
      js/  css/        scripts and styles the pages load
      assets/          3D models, pictures, voice clips
      sw.js            offline cache
    src/               readable source
      agitation/       circuit 1
      ventilation/     circuit 2
      cooling/         circuit 3
      shared/          battery, blower and pump views, guide, zoom
      vendor/          three.js and its loaders
    tools/             voice rendering and pump model scripts
    vercel.json        deploy settings

## Changing code

- The circuit pages run the minified bundles in `public/js/`, not the files in `src/`.
  There is no build step yet, so a change to a circuit has to be made in both.
- `stability.js` keeps drawing loops alive and limits canvas size on very large screens.
- `stability.js`, `fullscreen.js`, `vent-fit.js` and `offline-support.js` are edited directly in `public/js/`.
- After editing a file in `public/`, update its hash and the cache version in `public/sw.js`.
