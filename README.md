# OLD LENS - Portfolio

Portfolio of **Muhammad Ansar** (OLD LENS) from Peshawar, Pakistan: street, sky and portrait photography, videography, graphic design (posters, social ads, logos), certificates, and a full photo gallery.

## Run locally

No build step is needed. Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8000

Then visit http://localhost:8000. An internet connection is needed for the fonts and the animation libraries (GSAP and Lenis, loaded from cdnjs and jsDelivr).

## Structure

    index.html   page structure and content
    style.css    styles, responsive layout and reduced-motion rules
    main.js      animations, menu, gallery filters and lightbox
    photos.js    gallery data (file name, size and category per photo)
    images/      full-size (full/) and thumbnail (thumb/) WebP images
    certs/       certificate images

## Adding photos

1. Save the image as WebP: up to 2400 px wide in `images/full/`, and up to 900 px wide in `images/thumb/`, using the same file name.
2. Add an entry to `photos.js`: `{"f":"name.webp","w":900,"h":600,"c":"Category"}`.

## Deploy

Drag the folder into Netlify Drop, or enable GitHub Pages on the `main` branch.
