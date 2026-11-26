# Public component review

Reviewed: 2026-11-02. Base: cff4b4d on the existing main branch. No stage, commit, push, remote mutation or inherited private history.

## Selection

Accepted: generic duplicate-safe bounded JSON/capability transport; browser session-expiry and logout fixes; generic CSP helper; strictly read-only exact-target HTTPS primitive; synthetic regression tests; component build configuration and publication documentation. Existing component presentation is retained. Unused graphics/styling dependencies were removed from this component-only package; the locked React/state/test/compiler dependencies remain. No asset license needs to be inferred because no assets are included.

Excluded: complete private application, authorization/grant policies, personal instructions, account credentials, destination identifiers, proprietary workflows, real data and all artwork. Detailed exclusions are in EXCLUSIONS.md. This release does not claim live Notion/Gmail account connectivity, safe approved writes or a functioning agent company.

## Checks

Go tests, race tests and vet; frontend synthetic security tests; TypeScript; component JS/declaration build; exact manifest inventory/hash checks; deterministic filename/content privacy checks; Git whitespace, unchanged HEAD and empty index checks. Test commands are in README.md. No real external account/model requests are made by tests.

A first offline npm install failed because locked tarballs were not all cached. The reduced locked set was then installed from the official npm registry with lifecycle scripts disabled, user/global credential configuration disabled, and no audit/fund requests. No installed dependencies are publication files.

Dependencies have MIT, Apache-2.0, ISC, BSD-3-Clause or MPL-2.0 license metadata. MPL packages are unmodified optional upstream dependencies, not vendored source or binaries; redistribution would require preserving applicable notices/terms. No unknown license metadata remains in the lockfile. DEPENDENCY_LICENSES.json records every locked package, including optional platform packages. Original application source licensing remains an owner decision; no license was invented.

No dedicated gitleaks/trufflehog executable was available. Deterministic checks inspect every manifest file and reject unexpected files, symlinks, binary assets, suspicious credential patterns, personal paths, non-reserved email addresses and private filenames. Human review of every included source/document and dependency metadata supplements this scan. Pattern checks are not a guarantee that all secrets or confidential semantics are absent, and do not audit remote GitHub state or upstream dependency vulnerabilities. No remote fetch/push or online security audit was run.

The private project was read only. A private temporary baseline checks inspected source hashes and its Git index/status. Publication files contain no private paths, baseline records, account IDs or authentication material. Existing clean release history remains unchanged. Review the exact unstaged diff and publication manifest manually before deciding what to stage and commit.

## Exact file changes

Modified (10):

- `.gitignore`
- `EXCLUSIONS.md`
- `PUBLICATION_MANIFEST.json`
- `README.md`
- `frontend/data/ownerBridge.ts`
- `frontend/tests/owner-bridge.test.ts`
- `package-lock.json`
- `package.json`
- `transport/transport.go`
- `transport/transport_test.go`

Added (9):

- `DEPENDENCY_LICENSES.json`
- `PUBLIC_REVIEW.md`
- `frontend/security/headers.ts`
- `frontend/tests/rendering.test.tsx`
- `frontend/tests/security-headers.test.ts`
- `outbound/reader.go`
- `outbound/reader_test.go`
- `scripts/check-release.py`
- `tsconfig.build.json`

Unchanged (3): `frontend/components/OwnerControls.tsx`, `go.mod`, `tsconfig.json`.

Final observed results: Go tests/race/vet PASS (both packages); frontend 12 tests PASS; TypeScript PASS; component build PASS; deterministic 22-file inventory/hash/privacy check PASS; Git whitespace check PASS. No staged changes; HEAD remains cff4b4d. The inspected private-source hashes and private Git index/status remain unchanged.

## ui-fairies publication update

Authorized UI export: sanitized visual source only, generic room catalog, no private runtime/configuration or inherited history. Current reviewed base is de160eb. Owner explicitly requested a ui-fairies commit and push; earlier no-commit statements describe the previous component review, not this update. Source files are adapted to remove personal branding, registry loading, workflow-specific review logic, private server proxy and trademark logos. Existing component and transport security changes are preserved.

Kenney furniture/nature and Poly Haven licenses were rechecked at official source pages. Generated scenery/face art provenance identifies original project outputs with no supplied reference pixels; owner requested publication of the UI. No third-party CC0 claim is made for generated art. ui/ASSETS.json pins every payload. Only exact pinned asset binaries bypass the text-only privacy check. Models have embedded resources, not remote paths.

UI dependencies remain unmodified external packages. caniuse-lite is CC-BY-4.0, with upstream attribution/license preserved in npm packages; webgl-constants 1.1.1 has MIT in its package LICENSE despite missing metadata (license hash recorded). Other package metadata is recorded in DEPENDENCY_LICENSES.json. No compiled bundle, node_modules or source artwork prompts are published. Application code/owned art source licensing has not been invented.

Current file inventory and hashes are authoritative in PUBLICATION_MANIFEST.json; the preceding exact-file list is historical. UI was production-built and viewed in a real browser before publishing. No actual work states or usage were fabricated; runtime unavailable is displayed.

Public UI validation: 15 synthetic frontend tests passed; TypeScript and Vite production build passed. Real browser showed the complete world and Workshop zoom, unavailable runtime/token state and no captured warning/error logs. Export excludes branded wall logos and declares no helper profiles. No private backend service was modified or restarted.

## 2026-11-26 UI refresh

Reviewed: 2026-11-26. Base: 036b954 on main. Owner decision: publish only the new UI/design work and a rewritten README. Nothing was pushed; one local commit is prepared. The private project was read only.

Ported (adapted, synthetic data only): twilight design tokens (`ui/src/styles/tokens.css`), header with 2D|3D toggle, today strip and info popover; 2D world (`ui/src/lite/`) using only the already pinned `art105/kingdom` scenery with percentage hotspots on a fixed-aspect letterboxed stage, fairy breathing/wing animation, status halos, SVG helper sprites and hover card; props-driven `AgentCard`; presentation-only `ChatDrawer` with `onSend` prop, canned demo reply and `SafeMarkdown`; generic Turkish room descriptions; 2D/3D preference stored in localStorage; legacy font sizes below 12px raised to 12px. The 3D scene was already public and is unchanged.

Skipped: private office/village artwork (not in ASSETS.json), all backend/bridge/chat-job/Claude/MCP code, Kapanis delivery and report UI, memory/Google/inbox panels, agent instructions, skills, prompts, configuration and task reports. The private hotspot layout was not copied because it depends on unlisted art; perches are a new 5x2 grid over the public scenery. No screenshots were generated, so no binary was added. No new dependencies; DEPENDENCY_LICENSES.json is unchanged.

Exact file changes. Modified: `README.md`, `EXCLUSIONS.md`, `PUBLIC_REVIEW.md`, `PUBLICATION_MANIFEST.json`, `ui/README.md`, `ui/src/App.tsx`, `ui/src/data/types.ts`, `ui/src/state/store.ts`, `ui/src/styles.css`. Added: `ui/src/components/AgentPanel.tsx`, `ui/src/components/ChatDrawer.tsx`, `ui/src/components/Header.tsx`, `ui/src/components/SafeMarkdown.tsx`, `ui/src/data/agentProfiles.ts`, `ui/src/lite/LiteWorld.tsx`, `ui/src/lite/lite.css`, `ui/src/state/chat.ts`, `ui/src/state/worldMode.ts`, `ui/src/styles/tokens.css`, `ui/src/styles/header.css`, `ui/src/styles/agent-panel.css`, `ui/src/styles/chat.css`, `ui/tests/agent-panel.test.tsx`, `ui/tests/chat.test.tsx`, `ui/tests/lite-world.test.tsx`, `ui/tests/markdown.test.tsx`.

Checks: Go tests PASS (both packages); 30 frontend/UI tests PASS (8 files, including SafeMarkdown, agent card, chat demo and 2D world tests); `tsc --noEmit`, `typecheck:ui`, component build and `build:ui` PASS; deterministic inventory/hash/privacy check PASS; targeted grep for credential prefixes, personal paths, email domains, model CLI invocations and pairing strings run on the new files. Hashes in PUBLICATION_MANIFEST.json are authoritative. The built UI was viewed in a real browser (2D world, agent card, chat demo reply). Known limitation: the pre-existing generic `frontend/` and `transport/` session components remain in the repository and are unused by the new UI.
