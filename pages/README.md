# Public GitHub Pages mirror

Public URL: https://abbyleshui.github.io/leshui-li-portfolio/
Editor: https://artist-desktop-studio.lileshui0220.chatgpt.site/admin

The dependency-free builder reads only the public `/api/studio` endpoint. It renders published works and public profile text into HTML. Media remains on the original host; the original Site must stay online. No private data, credentials, artwork binaries, or drafts are committed to this repository. Artwork rights remain reserved under CONTENT-RIGHTS.md.

The workflow runs on relevant pushes, manual dispatch, and twice an hour (at minutes 17 and 47). Scheduled runs may be delayed by GitHub. Public repositories' scheduled workflows can be disabled after 60 days without repository activity; re-enable the workflow in Actions if needed. Publish/delete changes appear on the mirror after a successful sync. Unpublished media becomes inaccessible at the source immediately, while previously generated text remains until sync.

To sync immediately: Actions → Sync portfolio and deploy Pages → Run workflow. Select GitHub Actions under Settings → Pages → Build and deployment → Source.

Local build: `node pages/build.mjs` (Node 22+); output: `_site/`. Links are rooted at `/leshui-li-portfolio/`. To preview locally serve `_site` under that path. A failed fetch/build leaves the previous successful deployment live. The mirror's `/admin/` shortcut opens the original editor, including its existing ChatGPT sign-in.
