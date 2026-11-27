---
name: playwright-mcp
description: Use Playwright MCP and local Playwright test runner to inspect the running app (http://localhost:3000), verify WebGL/HUD rendering, audit console errors, and run end-to-end browser checks in this project.
---

# Playwright MCP & E2E Skill (`eter-portfolio`)

Use this skill when verifying UI, 3D WebGL scenes, cursor interactions, or running browser tests for `eter-portfolio`.

## When to Use

- Verifying `http://localhost:3000` in a real browser after modifying UI, HUD, shaders, or 3D canvas components (as required by `AGENTS.md`).
- Checking browser console logs for React hydration warnings, runtime errors, or GLSL shader compilation errors.
- Inspecting layout, typography, color contrast (`#F8F7F4` / `#141413` / `#C84B31`), and pointer interactions (`mousemove`, `hover`, `click`, `drag`, `wheel`).
- Writing or running end-to-end tests with `@playwright/test`.

## Workflow

1. **Ensure the dev server is running** (e.g., `npm run dev` on `http://localhost:3000`).
2. **Use Playwright MCP tools** (once loaded in the session) to:
   - Navigate to `http://localhost:3000`.
   - Take accessibility snapshots or screenshots to verify visual state.
   - Check console messages and page errors (`0` hydration or GLSL errors).
   - Test mouse interactions across phases (`intro` -> `gallery` -> `editorial`).
3. **Run local E2E tests** when applicable:
   - `npx playwright test`
   - `npx playwright test --ui` (interactive debugging)
