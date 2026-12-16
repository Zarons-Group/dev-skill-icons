# Skill Icons

Sen UI's Skill Icons is a community-maintained SVG icon library for developer portfolios and GitHub READMEs.

[Browse the icon gallery](https://skill.sen-ui.com/icons/)

## Example

<img src="./public/icons/react.svg" width="48" height="48" alt="React">
<img src="./public/icons/python.svg" width="48" height="48" alt="Python">
<img src="./public/icons/typescript.svg" width="48" height="48" alt="TypeScript">
<img src="./public/icons/docker.svg" width="48" height="48" alt="Docker">

Paste this into your GitHub README to show a React icon that links back to the gallery.

```markdown
[![React](https://skill.sen-ui.com/icons/react.svg)](https://skill.sen-ui.com/icons/)
```

## Use the gallery

1. Search by name or filter by category.
2. Compare light and dark previews where both are available.
3. Choose **Download SVG**, **Copy URL**, **Copy HTML**, or **Copy Markdown**.

The HTML and Markdown link the icon back to the gallery. The default SVG is at `/icons/{slug}.svg`. Icons with a light variant also have a `/icons/{slug}-light.svg` URL.

## Attribution

The gallery SVGs come from [Skill Icons by tandpfun](https://github.com/tandpfun/skill-icons) and include its [MIT copyright and permission notice](public/skill-icons-license.txt). Third-party logos and trademarks belong to their respective owners. Check each brand’s terms for your intended use.

- **Codeberg** (`codeberg`, `codeberg-light`): Codeberg logo (`codeberg.org`) by Robert Martinez, published by Codeberg e.V. under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Codeberg and the Codeberg Logo are trademarks of Codeberg e.V.
- **Discord** (`discord`, `discord-light`): Discord mark from supplied `discord.svg`. Discord and the Discord logo are trademarks of Discord Inc.
- **discord.py** (`discordpy`, `discordpy-light`): discord.py logo from supplied `discord-py.svg` ([discordpy.readthedocs.io](https://discordpy.readthedocs.io/)). discord.py name and logo belong to their respective owners.
- **Drupal** (`drupal`, `drupal-light`): Drupal drop logo from supplied `Drupal Drop_Blue.svg`. Drupal is a registered trademark of Dries Buytaert.
- **Forgejo** (`forgejo`, `forgejo-light`): [Forgejo logo](https://codeberg.org/forgejo/meta/src/branch/readme/branding#logo) by [Caesar Schinas](https://caesarschinas.com/), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Forgejo name and logo trademarks belong to their respective owners.
- **Invidious** (`invidious`, `invidious-light`): Invidious logo from supplied `Invidious-logo.svg` ([invidious.io](https://invidious.io/)). Invidious name and logo belong to their respective owners.
- **KeePassXC** (`keepassxc`, `keepassxc-light`): KeePassXC icon from supplied `KeePassXC.svg` ([keepassxc.org](https://keepassxc.org/)). KeePassXC name and logo belong to their respective owners.
- **Linear** (`linear`, `linear-light`): Linear symbol from supplied `Linear_Symbol_0.svg`. Linear and the Linear logo are trademarks of Linear Orbit, Inc.
- **REST API** (`restapi`, `restapi-light`): REST API icon from supplied `rest-api-icon.svg`.
- **Retool** (`retool`, `retool-light`): Retool logo from supplied `retool-icon.svg`. Retool name and logo are trademarks of Retool, Inc.
- **shadcn/ui** (`shadcn`, `shadcn-light`): shadcn/ui logo from supplied `shadcn-ui-seeklogo.svg` ([ui.shadcn.com](https://ui.shadcn.com/)). shadcn/ui name and logo belong to their respective owners.
- **Thunder Client** (`thunderclient`, `thunderclient-light`): Thunder Client logo from supplied `Thunder_Client_id6mVsgmYi_1.svg`. Thunder Client name and logo belong to their respective owners.

## Contribute

Request an icon or report a problem through [GitHub Issues](https://github.com/Zarons-Group/sen-ui-skill-icons/issues). For SVG and logo sourcing conventions, see [AGENTS.md](AGENTS.md).

### Preview a logo

Put a symbol-only SVG in `public/work/`. After `npm ci`, run this from the project directory.

```sh
npm run icon:add
```

Enter the SVG filename (with or without `.svg`) and a background hex color. The command prints the padding and saves the centered, proportionally scaled 256 × 256 badge in `public/review/`. For example, `Example_Tool.svg` with `#242938` produces `public/review/example-tool-242938.svg`. Try another color to create another preview.

Use a viewBox or pixel dimensions, outline any text, and use presentation attributes for styling. The production build excludes `public/work/` and `public/review/`. After reviewing a badge, record the source, license or permission, attribution, and trademark terms, then copy the approved SVG to `public/icons/{slug}.svg` and add its entry in `src/icons.ts`.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Build and preview the production site with local Wrangler.

```sh
npm run lint
npm run build
npx wrangler dev
```

Open `/icons/react.svg` on the URL printed by Wrangler to check the standalone SVG response.

## Hosting

Wrangler serves `dist/` as Workers Static Assets. Stable icon URLs use [Cloudflare’s default browser revalidation](https://developers.cloudflare.com/workers/static-assets/headers/) so clients can pick up revised SVGs.

[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) builds and deploys from `main` using `npm run build` and `npx wrangler deploy`.
