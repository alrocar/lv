# Branches, pull requests and previews

Production remains GitHub Pages, publishing the existing site from `main`.
Changes go through a branch and a pull request. Merging `main` publishes them;
opening a PR does not change the production website.

## Automatic checks

GitHub Actions runs the preview tests and builds a static preview bundle for
every PR targeting `main`. The bundle is a downloadable Actions artifact, not
an automatically hosted URL. No deployment credentials are required by this job.

## Browser previews with Cloudflare Pages

Connect a **separate preview-only** Cloudflare Pages project to `alrocar/lv`:

| Setting | Value |
|---|---|
| Framework | None |
| Production branch | `main` |
| Build command | `python3 tools/build_preview.py` |
| Build output | `_preview` |
| Root directory | Repository root |
| Preview branches | Enabled for branches in this repository |
| Custom domain | None; do not attach `logopedavalencia.com` |

First deployment must select a branch containing this build script; if the
setup UI permits only `main`, wait until the infrastructure PR is merged.
After setup, each same-repository PR gets a preview link through the Cloudflare
GitHub integration. Open its deployment details from the PR to view it on mobile.

The build deliberately adds `noindex, nofollow` to every HTML page and an
`X-Robots-Tag` header to all responses, including the preview project's main
copy. It excludes the production CNAME and sitemap. This is for preview use
only: **never deploy `_preview` to the production GitHub Pages website**.
Noindex discourages indexing; it does not make the URL private.

The generated copy excludes repository tooling, documentation, dotfiles and
untracked files. Internal root-relative site links remain on the preview host.
Existing absolute links to production need separate review before using the
preview to validate all navigation.

## Acceptance before considering previews configured

- Confirm the Actions check passes on an actual PR.
- Confirm a hosted preview URL exists and displays the expected commit.
- Confirm navigation and assets work from the preview host.
- Confirm all preview responses include `X-Robots-Tag: noindex, nofollow`.
- Confirm production retains its normal indexing and custom domain.
- Once analytics is installed, exclude preview hosts from production tracking.

Cloudflare account login and repository authorization are still required.
Creating this configuration alone does not provision the hosted preview.
