# OLD LENS Portfolio

A responsive, animated portfolio for **Muhammad Ansar** (OLD LENS), a photographer, videographer, graphic designer and frontend developer based in Peshawar, Pakistan.

The site combines three areas in one page: photography, graphic design, and frontend work with certificates. It is built with plain HTML, CSS and JavaScript, with no build step.

## Features

- **Scroll-driven hero** with a pinned transition and a page-load intro
- **Smooth scrolling** powered by Lenis
- **Animated sections** with GSAP and ScrollTrigger, including reveals, parallax and sticky cards
- **Full-screen navigation menu** with keyboard support
- **Photo gallery** of 84 images with category filters
- **Lightbox viewer** with keyboard arrows, Escape, swipe on touch devices, and screen-reader labels
- **Graphic design section** with posters, a website mockup, a logo system, concept ads and a design process
- **Certificates section** with links to each issuer's verification page
- **Responsive layout** tested from phone to desktop widths
- **Reduced-motion support**: animations switch off for users who prefer less motion, and all content stays visible
- **Graceful fallback**: the page still works if the animation libraries fail to load

## Tech stack

| Area | Tools |
| --- | --- |
| Markup and styling | HTML5, CSS3 (custom properties, grid, flexbox) |
| Behaviour | Vanilla JavaScript (ES2020, no framework) |
| Animation | [GSAP 3.12](https://gsap.com) with ScrollTrigger |
| Smooth scroll | [Lenis 1.1](https://lenis.darkroom.engineering) |
| Typography | Archivo and Space Mono (Google Fonts) |
| Images | WebP, full-size and thumbnail versions |

## Project structure

```
.
├── index.html      Page structure and content
├── style.css       Styles, responsive breakpoints and reduced-motion rules
├── main.js         Animations, menu, gallery filters and lightbox
├── photos.js       Gallery data: file name, dimensions and category per photo
├── images/
│   ├── full/       Full-size WebP images (lightbox)
│   └── thumb/      Thumbnail WebP images (gallery)
└── certs/          Certificate images
```

## Running locally

No build step is needed. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. An internet connection is needed to load the fonts and animation libraries from their CDNs.

## Updating content

- **Text and links:** edit the relevant section in `index.html`.
- **Certificates:** add an image to `certs/` and a matching card in the certificates section.
- **Photos:**
  1. Save the image as WebP: up to 2400 px wide in `images/full/`, and up to 900 px wide in `images/thumb/`. Use the same file name in both folders.
  2. Add an entry to `photos.js`, for example `{"f":"name.webp","w":900,"h":600,"c":"Category"}`.
  3. Use a category that already exists, or a new one, which will appear as a filter button automatically.

## Deployment

The site is static, so it can be hosted for free:

- **GitHub Pages:** in the repository's **Settings → Pages**, choose the branch that holds the site and the `/ (root)` folder.
- **Netlify:** drag the project folder into [Netlify Drop](https://app.netlify.com/drop).

## Contact

- Email: [muhammadansar03085412239@gmail.com](mailto:muhammadansar03085412239@gmail.com)
- Phone: 0308 5412239
- Instagram: [@anx.__ler18](https://instagram.com/anx.__ler18)
- GitHub: [Muhammadansar18lys](https://github.com/Muhammadansar18lys)

## License

See [LICENSE](LICENSE).
