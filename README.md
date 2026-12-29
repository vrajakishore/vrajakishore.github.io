# vraja-cloud-ai | Personal Portfolio

Welcome to my personal portfolio site at **[vrajakishore.github.io](https://vrajakishore.github.io)**.

## About

This is the home for my professional brand — **vraja-cloud-ai** — focused on:

- 🤖 Enterprise AI & agentic systems
- ☁️ Cloud architecture & infrastructure
- 📊 Data platforms & integration
- 🛠️ Developer tools & automation

## Features

- **Five illustrated chapters** from Microsoft back to Capgemini: a factory desk, a streaming switch on a bridge, a library, a server hall and a theatre
- **Optional Three.js cutaways** with pause, replay and static alternatives
- **Public projects** linked separately from employer work
- **Technical writing** links to Medium articles
- **Social integration** with GitHub, LinkedIn, Medium

## Local Development

GitHub Pages builds the site with Jekyll from the repository root. The homepage
is static HTML with relative assets; Jekyll copies it unchanged. Other pages
and posts still use the existing layouts.

### Preview the homepage

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`. Use HTTP, not `file://`, for the SVG and ES
modules. For the full site, run `jekyll serve` in an environment with a
GitHub Pages-compatible Jekyll installation. This repo has no Gemfile.

### Structure

- `index.html` — Career story, projects, writing and contact links
- `img/studio.svg` — Five original scenes with a shared character; SVG fragments also serve as stills without JavaScript
- `css/story.css` — Responsive layout and typography
- `js/story.js` — Chapter selection, character poses, playback and fallback
- `js/cutaway.js` — Three.js factory cutaway and in-scene transfers, loaded only for supported motion
- `js/three/` — [Three.js r170](https://github.com/mrdoob/three.js/releases/tag/r170), unmodified ES module and MIT license
- `about.md` — About page
- `_config.yml` — Site configuration
- `_layouts/` — Page templates
- `_includes/` — Reusable components
- `css/` — Stylesheets
- `js/` — JavaScript

## Content

- **Home** — Follow the [Foundry factory lab](https://github.com/vrajakishore/foundry-agents-workshop/tree/main/factory) from a simulated press overheating to a proposed work order awaiting supervisor approval. Scroll back through streaming, retrieval, recovery and event management.
- **About** — Professional background and expertise
- **Projects** — [GhostTrace](https://github.com/vrajakishore/ghosttrace), an independent simulated toll investigation, leads the public work, followed by the Foundry Agents Workshop, Society Voice Gate and other examples.
- **Writing** — Links to Medium articles
- **Connect** — Social media links

## Links

- **GitHub**: [github.com/vrajakishore](https://github.com/vrajakishore)
- **LinkedIn**: [linkedin.com/in/mvrajakishore](https://www.linkedin.com/in/mvrajakishore)
- **Medium**: [medium.com/@vrajakishore](https://medium.com/@vrajakishore)
- **Main Repo**: [github.com/vrajakishore/vrajakishore](https://github.com/vrajakishore/vrajakishore)

## License

MIT License — See LICENSE.txt for details.

