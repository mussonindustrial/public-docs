<div align="center">
  <h1>
    <i>Public Docs</i>
</h1>
<h3>Musson Industrial Public Documentation Site</h3>
  <a href="https://mussonindustrial.com">
        <img src="https://cdn.mussonindustrial.com/files/public/images/emblem.svg" alt="Musson Industrial Logo" width="90" height="40">
  </a>
 <br><br>
 <a href="https://docs.mussonindustrial.com/">https://docs.mussonindustrial.com/</a>
 </a>
  <br><br>
</div>

## About
This repo is the source for Musson Industrial's public documentation site, covering our Ignition modules.

The site is powered by [Docusaurus](https://github.com/facebook/docusaurus) and deployed to [Cloudflare Pages](https://pages.cloudflare.com/).

## Building
Requires Node 24.

```sh
npm install
npm run build
```

`npm run build` fetches the [Embr](https://github.com/mussonindustrial/embr) repository into `generated/embr.git`, builds the release catalog behind the Embr downloads, releases and changelog pages, then builds the site.

| Command | Purpose |
| -- | -- |
| `npm start` | Local dev server. Run `npm run embr:catalog` once first. |
| `npm run build` | Release catalog and production build. |
| `npm run serve` | Serve the production build. |
| `npm run typecheck` | Type check the site and scripts. |
| `npm run embr:catalog` | Rebuild the release catalog only. |

| Variable | Purpose |
| -- | -- |
| `GITHUB_TOKEN` | Optional. Raises the GitHub API rate limit used to read Embr releases. |
| `EMBR_REPOSITORY` | Optional. Path to a local Embr clone to use instead of fetching one. |

## Links
-   [Musson Industrial](https://mussonindustrial.com/)
