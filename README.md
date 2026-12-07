# Leshui Li Portfolio

Source code for Leshui Li’s artist website: black background, large typographic navigation, chronological project indexes, continuous image galleries, and an owner-only editor.

## Included

- Works, collaboration and publication categories with year-grouped anchor links.
- Artist biography, contact email and Instagram link.
- Image upload, drafts, preview, publication and editing.
- D1 structured data and R2 image storage.
- Optional small homepage animation aligned to a twelve-column grid.

Artwork files, database content, production identifiers, credentials and Git history are **not included**. This is a clean source distribution, not a backup of the live site’s content. Publishing changes here does not update the live website automatically.

## Requirements

Node.js 22.13+ and npm. Built with React, TypeScript, Vinext, Vite, Cloudflare Workers, D1 and R2. The included configuration targets **OpenAI Sites**; it is not a ready-made independent email/password hosting setup.

## Run locally

```sh
npm ci
cp .dev.vars.example .dev.vars
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_wonderful_lila_cheney.sql
npm run dev
```

Apply the initial migration once per new local database. Subsequent previews use the same `.wrangler/state` directory.

Open the Local URL printed by the development server, then visit `/admin`. Portable development provides loopback-only mock sign-in as `seedy@sites.test`, matching `.dev.vars.example`. This simulated identity must never be used to authorize a public deployment.

## Add content

In `/admin`, choose Works, Collaboration or Publication, then Add work. Upload images and enter title and creation date. Save draft keeps the work private; Save & publish makes it visible. Profile edits the biography, contact information and Instagram URL. The home animation is configured separately:

1. Put your own MP4 and optional JPG poster under `public/media/`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_HOME_VIDEO=/media/your-animation.mp4` and, optionally, `NEXT_PUBLIC_HOME_POSTER=/media/your-poster.jpg`.
4. Restart the development server or rebuild for deployment.

No animation is rendered if the video variable is empty. Media paths are public; do not put private files in `public/`.

## Authentication and deployment

The original hosted website uses Sites-managed ChatGPT authentication. `app/chatgpt-auth.ts` reads identity headers supplied by that trusted host. The server checks the configured `OWNER_EMAIL` before allowing all management operations. Missing owner configuration denies access.

To deploy through Sites, create **your own Site** and put its returned project ID in `.openai/hosting.json`; configure `OWNER_EMAIL` as a secret in that Site and provision its D1/R2 bindings. Use the Sites source/build/deployment workflow. Do not reuse another owner’s IDs or credentials.

**Independent hosting requires adapting authentication first.** The identity headers in this source are not secure proof of identity on an arbitrary host. Do not expose this app directly without trusted authentication middleware that strips untrusted identity headers and verifies the user. Email/password authentication and migration to independent hosting are not implemented here.

Public pages and media display published works; draft images require owner authentication. Deleting a work removes its public access but does not delete the underlying R2 image objects. Local preview data and production data are separate. Back up production content separately.

## Checks

```sh
npx tsc --noEmit
npm run build
```

## License

Code: [MIT](LICENSE). Artworks and personal content are excluded; see [CONTENT-RIGHTS.md](CONTENT-RIGHTS.md). Third-party dependencies and bundled files retain their respective licenses and notices.
