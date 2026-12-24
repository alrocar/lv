# Branches, pull requests and previews

Production remains GitHub Pages from `main`. Every source change goes through
a branch and a pull request. The Cloudflare Worker `lv` was deployed separately
through the dashboard; its availability alone does not prove deployment from
GitHub Actions.

## Two independent Actions workflows

| Workflow | Purpose | Cloudflare credentials |
|---|---|---|
| Static site checks | Five tests, preview build and downloadable artifact | None |
| Cloudflare PR deployment | Publish and verify the exact PR commit | Required |

## Cloudflare deployment from Actions

`.github/workflows/cloudflare-preview.yml` runs for same-repository PRs into
`main`. It does not deploy untrusted fork PRs with repository credentials.

1. Check that the runner received the required credential names, without
   printing their values. Fail explicitly if either is missing.
2. Check out the exact PR head commit, run tests and build `_preview`.
3. Generate `__deployment.json` with the commit, workflow run and PR number.
4. Deploy a separate static Worker named `lv-pr-<PR number>`, using
   `wrangler.preview.jsonc` and pinned Wrangler 4.177.0.
5. Fetch the marker from the returned HTTPS URL and require an exact match.
6. Require the homepage to return HTML and both responses to carry `noindex`.
7. Publish the verified URL in the Actions job summary and deployment environment.

This never overwrites `lv`, attaches a custom domain, or deploys to GitHub Pages.
Each PR has its own Worker; subsequent commits update that PR's Worker.
These URLs are public, with `noindex`; noindex is not access control.

## One-time CI credentials

Configure the repository's Actions secrets at:
https://github.com/alrocar/lv/settings/secrets/actions

| Name | Location | Meaning |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Actions secret | Token allowed to edit Workers in the intended account |
| `CLOUDFLARE_ACCOUNT_ID` | Actions secret or repository variable | Cloudflare account ID, not user ID or build ID |

Use the intended account only. The Cloudflare Edit Cloudflare Workers token
template is the provider's standard starting point for deployment permissions;
check its current permission list and account restriction before authorizing.
Never paste token values into issues, PRs, source files, workflow logs or chat.

Browser authorization for Wrangler and the Cloudflare dashboard's GitHub app
connection do not automatically populate these GitHub Actions credentials.
An existing dashboard build may use Cloudflare Workers Builds; that is a
different execution path from a GitHub Actions deployment.

## Preview build

`python tools/build_preview.py` copies tracked site assets into `_preview`.
It adds noindex metadata and headers, and excludes CNAME, sitemap, dotfiles,
documentation and tooling. Internal root-relative links remain on the preview
host. Existing absolute links to production need separate review.

Never deploy `_preview` to the production GitHub Pages site: it is deliberately
non-indexable. Analytics stays disabled on preview hosts even if a visitor
accepts the consent banner.

## What counts as a successful test

A green Static site checks job only verifies tests and packaging. An existing
live homepage only verifies that some version is serving.

Claim an Actions-to-Cloudflare deployment only when Cloudflare PR deployment
finishes successfully and its verification step confirms the exact commit and
run ID at the returned URL. A missing-credential failure is a blocked test,
not a completed deployment.

## Agent setup

The official remote MCP URL is declared in `.codex/config.toml` without secrets.
Cloudflare skills have been installed in the current execution environment.
MCP activation and local OAuth depend on the host's supported configuration and
network access; neither substitutes for the Actions credentials above.
