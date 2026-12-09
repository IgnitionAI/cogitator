<div align="center">

<img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/skitarii-banner.jpg" alt="Cogitator — The Skitarii Maniple for pi" width="100%" />

<br />

# ⚙ COGITATOR ⚙

### *From the weakness of the terminal, Omnissiah save us.*
**Your `pi` agents, forged into a dark-gothic browser & PWA control shrine — on your machine or your own VPS.**

[![npm](https://img.shields.io/npm/v/@ignitionai/cogitator?style=for-the-badge&color=8f1d22&labelColor=11131a)](https://www.npmjs.com/package/@ignitionai/cogitator)
[![pi package](https://img.shields.io/badge/pi-extension-cfa856?style=for-the-badge&labelColor=11131a)](https://pi.dev/packages/@ignitionai/cogitator)
[![GitHub](https://img.shields.io/badge/Forge-IgnitionAI%2Fcogitator-5e6ad2?style=for-the-badge&logo=github&labelColor=11131a)](https://github.com/IgnitionAI/cogitator)
[![License: MIT](https://img.shields.io/badge/License-MIT-3be8ff?style=for-the-badge&labelColor=11131a)](#license)

<br />

[**Rite of Installation (`pi`)**](#-rite-of-installation-pi) · [**The Skitarii Maniple**](#-the-skitarii-maniple) · [**Pi Extension Guide**](https://github.com/IgnitionAI/cogitator/blob/dev/docs/pi-extension.md) · [**Guide Français**](https://github.com/IgnitionAI/cogitator/blob/dev/docs/guide-fr.md) · [**VPS Sanctum**](https://github.com/IgnitionAI/cogitator/blob/dev/docs/vps.md) · [**Changelog**](https://github.com/IgnitionAI/cogitator/blob/dev/CHANGELOG.md)

</div>

---

> **`// RELEASE TELEMETRY`** — This README describes the current `dev` build. **`v0.15.3`** is published on npm as a native **`pi` package** (`@ignitionai/cogitator`), bringing the **7 Skitarii collector avatars**, **Opus Machina 3D mark**, **mobile-first PWA UX**, and **crash-hardened runtime stability**. Your installation keeps 100% of its own data, SQLite memory, and encrypted credentials — available in **English and French**.

---

## ⚙ Rite of Installation (`pi`)

Cogitator is a **native `pi` extension and web control panel** — not a hosted SaaS. Install **Node.js ≥ 22.19.0** and [pi](https://pi.dev), then execute the awakening rite:

```sh
pi install npm:@ignitionai/cogitator
pi
```

Inside your `pi` session, invoke the Machine Spirit:

```text
/cogitator
```

Cogitator awakens its local daemon in the background (zero overhead until invoked) and opens your Forge-World shrine at `http://127.0.0.1:5320`. Closing `pi` leaves Cogitator and your scheduled cron litanies running safely in the background. *(If `pi` was already open during install, run `/reload` first.)*

```sh
# Update Cogitator and all pi extensions in one command
pi update --extensions

# Or run standalone in the foreground (Ctrl+C stops the server)
npx @ignitionai/cogitator
```

> 📖 **Full `pi` Extension Field Manual** (registered slash command, native `pi` tools `cogitator_artifact` / `cogitator_browser` / `team_send`, dynamic `COGITATOR_MCP` bridge, subagents & skills): read **[`docs/pi-extension.md`](https://github.com/IgnitionAI/cogitator/blob/dev/docs/pi-extension.md)**.

---

## 🔴 The Skitarii Maniple

Every agent forged in Cogitator automatically receives its own **Adeptus Mechanicus Skitarii bust** and interactive 3D-parallax stage (with rotating *Opus Machina* brass halo and reactive `working` / `error` bionic auras), deterministically deduced from its name, role, skills, provider, and subagents:

<table>
  <thead>
    <tr>
      <th align="center">Intendant<br /><sub>Skitarii Marshal</sub></th>
      <th align="center">Artificier<br /><sub>Tech-Priest Enginseer</sub></th>
      <th align="center">Sentinelle<br /><sub>Skitarii Vanguard Alpha</sub></th>
      <th align="center">Oracle<br /><sub>Tech-Priest Dominus</sub></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" width="25%">
        <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/intendant.webp" width="136" alt="Skitarii Marshal — Intendant" /><br />
        <code>majordome · butler · assistant</code><br />
        <sub>Operates Cogitator via built-in MCP tools: agents, projects, threads &amp; schedules.</sub>
      </td>
      <td align="center" width="25%">
        <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/artificier.webp" width="136" alt="Tech-Priest Enginseer — Artificier" /><br />
        <code>dev · code · engineer · rust</code><br />
        <sub>Builds, refactors, debugs, and maintains sacred codebases with forge-amber optics.</sub>
      </td>
      <td align="center" width="25%">
        <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/sentinelle.webp" width="136" alt="Skitarii Vanguard Alpha — Sentinelle" /><br />
        <code>qa · test · security · audit</code><br />
        <sub>Hunts regressions, runs E2E checks, and guards security perimeters with crimson scanners.</sub>
      </td>
      <td align="center" width="25%">
        <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/oracle.webp" width="136" alt="Tech-Priest Dominus — Oracle" /><br />
        <code>3d · design · ui · ux · artist</code><br />
        <sub>Publishes multi-board Design Canvases, interactive UI prototypes, and visual direction.</sub>
      </td>
    </tr>
  </tbody>
</table>

<table>
  <thead>
    <tr>
      <th align="center">Archiviste<br /><sub>Skitarii Ranger Marksman</sub></th>
      <th align="center">Logisticien<br /><sub>Skitarii Data-Tether</sub></th>
      <th align="center">Novice<br /><sub>Skitarii Ranger Initiate</sub></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" width="33%">
        <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/archiviste.webp" width="136" alt="Skitarii Ranger Marksman — Archiviste" /><br />
        <code>review · research · docs · expert</code><br />
        <sub>Deep code reviews, architecture specs, research reports, and sacred documentation.</sub>
      </td>
      <td align="center" width="33%">
        <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/logisticien.webp" width="136" alt="Skitarii Data-Tether — Logisticien" /><br />
        <code>project · manager · ops · architect</code><br />
        <sub>Plans GitHub Issues boards, coordinates dependencies, and dispatches subagent squads.</sub>
      </td>
      <td align="center" width="33%">
        <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/web/public/avatars/novice.webp" width="136" alt="Skitarii Ranger Initiate — Novice" /><br />
        <code>default archetype</code><br />
        <sub>Versatile Martian Ranger initiate ready to be specialized with any model, skill, or MCP server.</sub>
      </td>
    </tr>
  </tbody>
</table>

---

## 🖥 Command Shrine & Live Gallery

<p align="center">
  <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/bots.jpg" alt="Cogitator Agents Gallery — 7 Skitarii archetypes live" width="100%" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/hub-skitarii.jpg" alt="Cogitator Live Hub — Skitarii Marshal and Opus Machina cog-halo" width="100%" />
</p>

---

## 📱 Mobile-First PWA — Your Forge in Your Pocket

Install Cogitator directly to your iOS or Android home screen (`manifest.webmanifest`, safe-area viewport, zero horizontal overflow). Every heavy desktop workflow is tuned for thumb-first operation:

<p align="center">
  <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/pwa-mobile.jpg" alt="Cogitator Mobile-First PWA — Artifacts Canvas, Touch Terminal, Shared Browser" width="100%" />
</p>

- **Artifacts & Design Canvases:** touch card list, pinch-to-zoom 2D canvas, full-screen focus/immersive viewer, version history, and strict sandboxed HTML isolation.
- **Touch Terminal:** mobile session drawer + dedicated quick-key toolbar (`Ctrl`, `Esc`, `Tab`, `^C`, arrow keys) anchored right above the virtual keyboard, plus `# natural language` command assistance.
- **Shared Browser:** drive agent Playwright browsers from your phone with touch-friendly URL/navigation controls, instant Human Takeover lock, and zero-exposure encrypted vault logins.

---

## ⚡ Forge Capabilities (`pi` in Clicks)

| Subsystem | What it does inside Cogitator |
| --- | --- |
| **Conversations & Hub** | Contact-style Skitarii roster with live presence (`working`, `ready`, `idle`), streaming tool diffs, model/reasoning pill in composer, and `⌘K` / `Ctrl+K` omni-palette. |
| **Artifacts & Canvases** | Agents publish sandboxed HTML pages, Markdown reports, images, CSV/JSON/PDF, or 1–24 board zoomable **Design Canvases** via `cogitator_artifact` — all versioned. |
| **Projects & GitHub** | Import private/public GitHub repos, browse files, track GitHub Issues boards, and launch agent threads straight from a ticket. |
| **Subagents & Groups** | Install `@gotgenes/pi-subagents` from **Extensions** for parallel delegation with live child transcript inspection, or coordinate multi-agent groups via `team_send`. |
| **Shared Browsers & Vault** | Assign Playwright browser profiles to agents via `cogitator_browser`. Agents log in through encrypted vault references without ever seeing a password; human takeover locks out all agent actions immediately. |
| **Extensions & One-Click Updates** | Browse the `pi` catalog, install/update extensions, reload idle conversations, and upgrade Cogitator itself in one click (locally or via `cogitator-updater` on systemd VPS). |
| **Skills & Schedules** | Attach reusable `SKILL.md` procedures (`/skill:name`) and schedule recurring cron litanies with full run history. |
| **Dual MCP Bridge** | Bundled stdio MCP for internal agents + **Streamable HTTP `/mcp`** (revocable Bearer token or OAuth) for Claude Code, ChatGPT, and external bots. See [`docs/mcp-http.md`](https://github.com/IgnitionAI/cogitator/blob/dev/docs/mcp-http.md). |

<p align="center">
  <img src="https://raw.githubusercontent.com/IgnitionAI/cogitator/dev/docs/images/extensions.jpg" alt="Pi Extension catalog, version checks and live reload" width="100%" />
</p>

---

## 🛡 Single-Owner VPS Sanctum

Cogitator supports **single-owner deployments on a remote Unix VPS** behind HTTPS (Caddy / reverse proxy), protected by email + password and optional MFA. The controller stays bound to `127.0.0.1`:

```sh
cogitator auth init --origin https://cogitator.example.org --email owner@example.org
cogitator --auth-required
```

For one-click verified VPS upgrades with automatic rollback (`cogitator-updater`), see **[`docs/vps.md`](https://github.com/IgnitionAI/cogitator/blob/dev/docs/vps.md)** and **[`docs/updater.md`](https://github.com/IgnitionAI/cogitator/blob/dev/docs/updater.md)**.

---

## 🔧 Architecture & Diagnostics

```text
Browser / Mobile PWA  ──►  REST + SSE  ──►  Node Controller  ──►  pi RPC (agents & subagents)
                                                  ↕
                                       SQLite + native pi profile
            Agents  ──►  cogitator_artifact / cogitator_browser / team_send + MCP
```

- **Data locations:** `~/.cogitator` for Cogitator state; your configured `pi` profile for provider credentials, packages, and session journals (`COGITATOR_HOME` and `COGITATOR_PI_AGENT_DIR` override). Uninstalling `@ignitionai/cogitator` never deletes your data.
- **Runtime:** Node.js ≥ 22.19.0 (`npm ci && npm run build && npm test`).

<details>
<summary><strong>Troubleshooting Matrix</strong></summary>

| Symptom | Diagnostic & Fix |
| --- | --- |
| Provider connection appears stuck | Complete the OAuth/device flow. On a remote VPS, follow the return-URL instructions — `127.0.0.1` in your laptop browser is not the VPS. |
| Unsupported model | Pick a model enabled on the connected provider and click Apply. |
| No subagent tools | Install `@gotgenes/pi-subagents` in the server's `pi` profile and reload after active turns finish. |
| Private clone fails | Connect GitHub in **Workspaces** and verify `gh` is available on the server. |
| UI shows stale bundle after update | Hard-refresh the browser (or reopen the PWA). |
| Lost password / MFA | Use offline owner recovery with the server stopped (`docs/vps.md`). |

</details>

Further scrolls: **[Pi Extension Guide](https://github.com/IgnitionAI/cogitator/blob/dev/docs/pi-extension.md)** · **[User Guide](https://github.com/IgnitionAI/cogitator/blob/dev/docs/user-guide.md)** · **[Guide Français](https://github.com/IgnitionAI/cogitator/blob/dev/docs/guide-fr.md)** · **[Architecture](https://github.com/IgnitionAI/cogitator/tree/dev/docs/architecture)** · **[Security & Auth](https://github.com/IgnitionAI/cogitator/blob/dev/docs/native-auth.md)** · **[Terminal](https://github.com/IgnitionAI/cogitator/blob/dev/docs/terminal.md)** · **[Browsers](https://github.com/IgnitionAI/cogitator/blob/dev/docs/browsers.md)** · **[Artifacts](https://github.com/IgnitionAI/cogitator/blob/dev/docs/artifacts.md)**.

---

## License

MIT — © Salim Laimeche · *01010000 01110010 01100001 01101001 01110011 01100101 00100000 01110100 01101000 01100101 00100000 01001111 01101101 01101110 01101001 01110011 01110011 01101001 01100001 01101000*
