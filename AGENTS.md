# Agent Guidelines for al-folio (v1.x)

`al-folio` is the **starter repo** for the pluginized v1 architecture.

## Standalone Project Pages

This site hosts Huijiang Wang's research project pages as top-level folders (`phantac/`, `selfsensing-hand/`, `jcpb-hand/`, `shug/`, `rehofin/`). Each one is served at `https://huijiang-wang.github.io/<slug>/`. When asked to create or update such a page, follow these rules:

1. Work only inside the page's folder `<slug>/` at the repo root. Do not create a new GitHub repository, and do not change other folders or site-wide configuration. The only exceptions: add `<slug>/**` to `.prettierignore`, and edit `_pages/research.md` when asked to link the page.
2. Keep the page self-contained. All CSS, JS, images, videos and PDFs live inside `<slug>/` and are referenced with relative paths. Never reference files from other websites, other folders or other repositories.
3. Do not name folders or files `vendor` or `node_modules`, and do not start them with `_` or `.`. `.gitignore`, `_config.yml` and Jekyll would silently drop them. Put third-party libraries in `<slug>/lib/`. Before committing, run `git check-ignore` on the new files to confirm nothing is ignored.
4. Do not add YAML front matter (a leading `---`) to `index.html`, so Jekyll copies it unchanged. The site minifies JS with terser and drops `console` calls, so the page must not depend on console output.
5. Encode videos as H.264 MP4, each file under 50 MB. Resize and compress images for the web. Keep raw source material out of the repository.
6. Stage and commit only `<slug>/` (plus `.prettierignore` or `_pages/research.md` when rule 1 allows it). The working tree often contains other uncommitted work; leave it untouched.
7. Commit as `Huijiang Wang <221150774+huijiang-wang@users.noreply.github.com>` (pushes with the private email are rejected). Commit messages must not contain any AI tool attribution or `Co-Authored-By` lines.
8. After pushing, wait until the `Deploy site` and `pages build and deployment` workflows succeed. Then confirm that every file under `https://huijiang-wang.github.io/<slug>/` returns HTTP 200 before reporting the result.

## Read This First

- Start with `.github/copilot-instructions.md` for architecture, ownership boundaries, and CI expectations.
- Use `docs/BOUNDARIES.md` as the source of truth for starter-vs-plugin ownership.
- Use `.agents/skills/al-folio-bootstrap/SKILL.md` for new-site setup tasks.
- Use `.agents/skills/al-folio-v1-migration/SKILL.md` for customized fork migrations.
- `.codex/skills` is a symlink to `.agents/skills` for agent-specific discovery.

## What This Repo Owns

- Starter wiring (`Gemfile`, `_config.yml`)
- Starter content and documentation
- Cross-plugin integration tests
- Visual regression tests

Runtime/component logic belongs in owning plugin repos (`al_folio_core`, `al_folio_distill`, `al_search`, `al_icons`, `al_cookie`, and other `al-*` gems).
Long-form documentation lives in `docs/`; keep this root file as the short discovery entry point for coding agents.

## Validated Local Command Set

Run from repo root:

```bash
npm ci
npm run lint:prettier
npm run lint:style-contract
bundle exec jekyll build --baseurl /al-folio
bash test/integration_comments.sh
bash test/integration_plugin_toggles.sh
bash test/integration_distill.sh
bash test/integration_bootstrap_compat.sh
bash test/integration_upgrade_cli.sh
npx playwright install chromium webkit
npm run test:visual
bundle exec al-folio upgrade audit
bundle exec al-folio upgrade overrides audit
bundle exec al-folio upgrade report
docker compose up -d
curl -fsS http://127.0.0.1:8080/al-folio/ >/dev/null
docker compose logs --tail=80
docker compose down
```

Docker note: v1 uses `/srv/jekyll/bin/entry_point.sh` and serves from container-local `/tmp/_site` to avoid host bind-mount write deadlocks.

## Agent Routing Rules

- If change is starter wiring/docs/integration/visual testing: edit here.
- If change is runtime feature behavior: route to owning plugin repo.
- Do not add starter-local npm build scripts for theme/runtime assets.
- Keep docs aligned with pluginized v1 ownership.
- If you create or keep local overrides of plugin-owned files, run `bundle exec al-folio upgrade overrides audit` and commit `.al-folio-overrides.yml` after review.
