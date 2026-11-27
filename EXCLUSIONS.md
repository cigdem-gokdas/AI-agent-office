# Publication exclusions

This existing clean component repository is updated selectively. No private Git history, remote configuration, instructions, prompts, skills, personal workflow policies, agent registry, private configuration, destination IDs, account identifiers, calendars, documents, memories, journals, conversation/task history, logs, backups, environment files, OAuth/refresh tokens, credentials or private reports are included.

The private UI/Go server coupling, private scope/grant engine, daily review workflow, mail capture logic, specialist instructions and account-specific Notion/Gmail adapters are excluded. Those files couple generic mechanisms to private policy and runtime contracts; no attempt was made to sanitize them by broadly copying the application. Only generic reviewed mechanisms were adapted. The public outbound primitive cannot write, modify a mailbox or apply an approved record.

Only the explicitly pinned CC0 and project-generated artwork in ui/ASSETS.json is included. All other artwork and external binaries remain excluded, including unclear rights, trademark logos and private photographs. No private screenshots or fixtures are exported. Tests use invented values and no real message/page/database identifiers. Installed dependencies and emitted component output are local-only, ignored and absent from the publication manifest. Do not add those folders to a commit.

No original repository history, staged files, credentials or GitHub session is imported. Nothing is staged, committed or pushed by this update. No model or external account is activated. An absent file is not proof that a future change is safe: rerun the inventory/hash/privacy checks and inspect the full diff before committing. Do not use broad staging commands.

## 2026-11-26 UI refresh (twilight design, agent card, chat demo)

Published: design tokens and styles, 2D world, header, props-driven agent card, presentation-only chat drawer with SafeMarkdown, synthetic agent descriptions derived from the README role table, tests and the rewritten README. The 2D world reuses only the already pinned art105 scenery; no new artwork or binary was added.

Still excluded and not paraphrased: agent instruction files, skills, prompts, private configuration, the Go engine and command-line application, daily/closing report and delivery logic, the model-connection and MCP server code, chat job backend, local pairing/bridge integration for the private app, task reports, local state and data, private office/village artwork, keys, tokens, OAuth or pairing files, personal paths, email addresses, account identifiers and schedule details. The new UI contains no network calls and no Claude/MCP/bridge integration code; the chat component only calls an injected `onSend` (default: fixed demo text). The earlier generic frontend/ and transport/ session components are unchanged and unused by the new UI.

## 2026-11-26 3D cast and treehouse rooms

Published: the complete current 3D scene (`ui/src/scene/`), including the procedural chibi fairies (painted canvas face, leaf-petal gown, dragonfly wings, star wand), the treehouse room decor (`CozyNook`, `flora`, round branch windows), the bloom/vignette effect layer, the shared 2D/agent-card vector fairy (`ChibiFairy`), the camera fix that keeps a focused room beside the open panel, nine pinned Quaternius CC0 nature models with their ten shared textures and licence, and README screenshots captured from this repository's own demo build (synthetic data only). New dependencies: `@react-three/postprocessing` (MIT) and `postprocessing` (Zlib, reviewed and added to the permissive licence list).

Still excluded: agent instructions, skills, prompts, private configuration, the Go engine, model/MCP/bridge/chat backend code, the private room logos (third-party trademarks), the private office artwork used by the private 2D world, the private project's dev-only visual lab, and all keys, tokens, pairing files, personal data and local state. Private agent IDs remain mapped to the public synthetic catalogue IDs.

## 2026-11-27 Mobile security checks

Published: a standalone read-only static checker (`mobilecheck/`, `cmd/mobile-check/`) with the generic configuration, secret-pattern and sensitive-permission rules, synthetic tests and `docs/MOBILE_SECURITY_CHECKS.md`. The rule patterns are generic and publicly known.

Still excluded: the private audit engine and its scope/grant/journal integration, the Builder–guardian handoff and manifest protocol, agent instructions and skills, private audit reports and any audit results of private projects.
