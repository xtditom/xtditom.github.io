# XTDITOM OS v2.0

An interactive portfolio by Ditom Baroi Antu. It brings featured projects, a browser terminal, and a scroll-reactive 3D scene into an OS-themed interface.

[Portfolio](https://ditom.me/) · [YourDynamicDashboard demo](https://ditom.me/ydd/) · [Social links](https://ditom.cyou/)

## Highlights

- **3D background.** After about five seconds, the Three.js scene fades in. The grid rotates and the camera shifts as you scroll, while waves move across the mesh and particles rise and fade. Light and dark themes have distinct palettes, and the mobile layout uses a CSS background.
- **Scroll animations.** Section headings and cards reveal once per page load. Reloading returns to the top. With the reduced-motion setting on, both pages skip their animations.
- **Contribution calendar.** The Tech Explorer displays the past year of GitHub activity with gaps between months, readable theme colors, and horizontal scrolling on narrow screens.
- **Browser terminal and contact.** Use the terminal to explore the portfolio, change the theme, play Snake, or send a message. The contact form and terminal `mail` command both use Formspree.

## Featured work

| Project | What it does | Links |
| --- | --- | --- |
| **I. YourDynamicDashboard** | A new tab extension for Chrome, Firefox, and Edge that stores its data locally and uses IndexedDB for larger assets. | [GitHub](https://github.com/xtditom/YourDynamicDashboard) · [Demo](https://ditom.me/ydd/) |
| **II. Downwind** | An Android app in alpha that saves public YouTube videos as video or audio, with all processing on the phone. Built around yt-dlp and FFmpeg. | [GitHub](https://github.com/xtditom/Downwind) · [Releases](https://github.com/xtditom/Downwind/releases) |
| **III. YTDL** | A Windows desktop app in development for downloading video and extracting audio. Its Electron interface wraps yt-dlp and FFmpeg. | [GitHub](https://github.com/xtditom/ytdl) · [Releases](https://github.com/xtditom/ytdl/releases) |
| **IV. IslandDesk** | A Windows desktop widget in preview with media controls, system monitoring, quick controls, and a temporary file shelf. Built with C#, WPF, and .NET 10. | [GitHub](https://github.com/xtditom/Island-Desk) · [Releases](https://github.com/xtditom/Island-Desk/releases) |

Get YourDynamicDashboard from the [Chrome Web Store](https://chromewebstore.google.com/detail/fckmlnagohleefboaleepppikpdkckjn), [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/yourdynamicdashboard/), or [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/yourdynamicdashboard/phhofebhbmicnfhmmdgikiddaboljnec).

## Run locally

Use Node.js **20.19 or newer within 20.x**, or **22.12 or newer**, and npm.

```bash
git clone https://github.com/xtditom/xtditom.github.io.git
cd xtditom.github.io
npm ci
npm run dev
```

Vite serves the portfolio at `http://localhost:3000/` and the YourDynamicDashboard page at `http://localhost:3000/ydd/`.

```bash
npm run build    # Build both pages into dist/
npm run preview  # Preview the production build locally
```

## Terminal

Type `help` in the System Terminal for the in-page command list.

| Task | Example |
| --- | --- |
| Explore the portfolio | `whoami`, `projects`, `skills`, `socials` |
| Navigate to a section | `goto work`, `goto tech`, `goto rigs`, `goto contact` |
| Change themes | `theme light`, `theme dark` |
| Look up weather | `weather Dhaka` |
| Play a game or run a visual effect | `snake`, `matrix`, `glitch` |
| Send a message | `mail` |

Commands such as `ping` and `hack` are simulations. The contact form and `mail` can send real messages from the local site because they use the configured Formspree endpoint.

## Project layout

| Path | Purpose |
| --- | --- |
| [`index.html`](index.html) | Main portfolio markup, featured work, and contact form |
| [`src/main.js`](src/main.js) | Site startup, Lenis scrolling, GSAP reveals, and theme handling |
| [`src/scene/SceneManager.js`](src/scene/SceneManager.js) | Three.js renderer, camera, and scroll response |
| [`src/objects/`](src/objects/) | Scene effects, including the active `CyberGrid` and `RisingMotes` |
| [`src/ui/`](src/ui/) | Terminal commands and the contribution calendar renderer |
| [`src/styles/index.css`](src/styles/index.css) | Portfolio themes, layout, and CSS background |
| [`ydd/`](ydd/) | YourDynamicDashboard project page, with React and OGL for its SideRays effect |
| [`public/`](public/) | Static assets and the custom domain file |
| [`vite.config.js`](vite.config.js) | Build configuration for `/` and `/ydd/` |
| [`tailwind.config.js`](tailwind.config.js) | Tailwind theme for the `/ydd/` page |

## Hosting and services

The [GitHub Pages workflow](.github/workflows/deploy.yml) installs dependencies, builds both pages, and publishes `dist/` after a push to `main`. It can also be run manually from GitHub Actions.

The contribution calendar loads public activity from [GitHub Contributions API](https://github.com/grubersjoe/github-contributions-api) and falls back to a [ghchart](https://github.com/2016rshah/githubchart-api) image. Weather requests use [wttr.in](https://github.com/chubin/wttr.in), and the YourDynamicDashboard page loads some assets from external hosts.

## Copyright

© 2026 Ditom Baroi Antu. All rights reserved.
