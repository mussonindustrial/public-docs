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

`npm run build` fetches the [Embr](https://github.com/mussonindustrial/embr) repository into `generated/embr.git` and generates, from its release tags:

- the release catalog behind the Embr downloads, releases and changelog pages, and
- the Embr docs, one version per Ignition version, taken from the latest release's `modules/<id>/docs` and `docs/core` folders, and
- each module's component reference, read from `doc/reference.json` in its released `.modl` (or its pull request build, for previews). `<ComponentProperties id="..." />`, `<ComponentEvents id="..." />` and `<ComponentVariants id="..." />` render it in a page, and components no page covers get a generated page under Components.

It then builds the site.

| Command                 | Purpose                                                   |
| ----------------------- | --------------------------------------------------------- |
| `npm start`             | Local dev server. Run `npm run embr:generate` once first. |
| `npm run build`         | Generate Embr content and build for production.           |
| `npm run serve`         | Serve the production build.                               |
| `npm run typecheck`     | Type check the site and scripts.                          |
| `npm run embr:generate` | Regenerate the Embr catalog and docs only.                |

| Variable            | Purpose                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN`      | Optional. Raises the GitHub API rate limit used to read Embr releases. Required for preview references, which come from Embr build artifacts.                                     |
| `EMBR_REPOSITORY`   | Optional. Path to a local Embr clone to use instead of fetching one.                                                                                                              |
| `EMBR_DOCS_PREVIEW` | Optional. Build docs for an Ignition version from a branch instead of its latest release, e.g. `8.3=8.3/docs/move-into-repo`. Preview versions are not indexed by search engines. |

## Links

- [Musson Industrial](https://mussonindustrial.com/)
