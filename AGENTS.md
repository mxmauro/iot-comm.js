# iot-comm.js Agent Notes

## Scope and skill routing

These instructions apply to the whole repository.

- Use the canonical engineering, security, review, repository-text, and JavaScript/TypeScript skills as applicable.
- Use `iot-comm-library` for client/API/build behavior and `iot-comm-security-review` for a focused protocol-security review.

## Repository constraints

- Preserve the split between protocol/client code in `src/client.ts`, runtime adapters under `src/crypto/` and `src/ws/`, helpers under `src/utils/`, examples, and generated `dist/` bundles.
- Keep browser-specific code in `*.browser.ts`, Node.js code in `*.node.ts`, and unsupported fallbacks in `*.stub.ts`. Update shared interfaces and both runtime implementations when a cross-runtime capability changes.
- Preserve the current module/export layout in `package.json` and `rslib.config.ts`. Edit `dist/` only through the generation workflow.
- Prefer existing helpers for binary conversions, Base64, abort handling, and OTA chunk logic. Do not introduce Node-only globals into browser paths.
- Update `README.md` when public usage, security assumptions, installation flow, or API behavior changes. The baseline validation is `npm run build`.
