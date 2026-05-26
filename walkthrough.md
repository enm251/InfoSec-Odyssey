# Walkthrough - CyberShield RPG Platform

We have successfully built the complete **CyberShield RPG Platform** in your workspace directory `/home/wick/Documents/agy`.

## Project Assets

1. **[index.html](file:///home/wick/Documents/agy/index.html)**: Sets up the semantic HTML5 layout with sidebar player HUD (tracking level, streak, badges, and progress bar) and the three game workspace modules.
2. **[style.css](file:///home/wick/Documents/agy/style.css)**: Implements the premium Dark Cyberpunk theme using HSL custom properties, frosted glass panel utilities, animated backgrounds, and full responsive layout selectors.
3. **[app.js](file:///home/wick/Documents/agy/app.js)**: Orchestrates the game engines:
   - **RPG Engine**: Handles XP accumulation, level progression, and badge unlocks with persistent state (`localStorage`).
   - **AI Threat Arena**: Implements interactive branching dialogues for Phish-bot, LockOut, and Ivy.
   - **Phishing Lab**: Operates hotspots inspector scanning and email alert validations.
   - **Password Fortifier**: Computes keystroke Shannon entropy and simulated brute-force timelines.

---

## How to Run Locally

You can launch the platform instantly with either of these methods:

### Method A: Double-Click
Simply navigate to `/home/wick/Documents/agy/` in your file explorer and double-click **[index.html](file:///home/wick/Documents/agy/index.html)**. It will open in your default browser.

### Method B: Local Server
To run as a local web server (highly recommended to prevent browser CORS alerts for other web integrations):
```bash
# Run using Python 3
python3 -m http.server 8000
```
Then visit `http://localhost:8000` in your web browser.

---

## How to Deploy to Vercel

Since the platform is entirely built on client-side static assets, deploying to Vercel takes less than a minute:

1. **Initialize Git Repository**:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit of CyberShield RPG"
   ```
2. **Push to GitHub**: Create a new repository on GitHub and push your local branch.
3. **Import to Vercel**:
   - Go to [Vercel Dashboard](https://vercel.com).
   - Click **Add New** > **Project** and select your GitHub repository.
   - Click **Deploy** (No build settings are required since Vercel automatically detects the static HTML structure).

---

## Phase 8: Expanded Upgrade Shop & Active Intel Tools

We have successfully integrated the **Expanded Upgrade Shop & Active Intel Tools** features. Below is a detailed walkthrough of what was added and how to test/run it:

### New System Upgrades (Shop Tab)
1. **Firewall Enhancements (Permanent)**: Cost: `250 SC`. Adds a passive 20% damage filtration (mitigation) against network threat attacks in the AI Threat Arena.
2. **Secure VPN License (Permanent)**: Cost: `180 SC`. Obfuscates your local terminal signature. Decreases the starting Threat Influence of all arena opponents by 15% (starting at 85% instead of 100%).
3. **IDS HUD Module (Permanent)**: Cost: `220 SC`. Unlocks the active IDS HUD monitor overlay and the `ids` console command.

### New Active Intel Tools (Dashboard Tab & Console)
1. **Threat Feed (`threatfeed` command)**: Opens a premium telemetry overlay showing global exploits, newly registered domains, and indicators of compromise (IoC) synced in real-time.
2. **DNSSEC Audit (`dnssec [domain]` command)**: Cryptographically verifies the DNS records of a domain. Real secure zones (e.g. `microsoft.com`, `okta.com`) pass signature verification, while phishing lookup zones fail due to missing signatures.
3. **IDS HUD (`ids` command)**: Toggles a floating live monitor overlay showing real-time warning logs. Requires purchasing the **IDS HUD Module** from the shop to activate.

---

## Phase 9: Campaign Extension & New Stage 4 Challenges

We added a complete **Stage 04: Advanced APT Deflection** tier to provide more challenging real-world scenarios for employee training.

### 1. New Threat Opponent (AI Threat Arena)
- **Opponent**: *Apex Billing (Vendor Hijack)*
- **Threat Scenario**: Spoofed supplier requesting payment routing redirection for pending invoice payments.
- **Forensic Clues**: Outbound network connections, lookup checks, and threat feed indicator monitoring.

### 2. New Phishing Scenario (Phishing Lab)
- **Scenario Email 8**: *MFA Sync Trigger*
- **Description**: Urgent synchronization requests using lookalike internal domain registration (`securecompany-mfa-token-sync.com`) designed to harvest user credentials and live active MFA tokens.
- **Clues**: Newly registered WHOIS domain query alerts, open-relay SPF warning indicators.

### 3. Password Milestones
- **Requirement**: Vault Password task requires building a passphrase with **120 Bits** of mathematical entropy to satisfy the Stage 04 unlock gate.

---

## Phase 10: Advanced Gamification & Assistance System

We successfully implemented and integrated three advanced assistance and gamification features to complete the upgrade:

### 1. Web Audio API Procedural Sound Engine
- **Features**: Synthesizes real-time cyberpunk sound FX entirely through code (no external assets or network requests) to minimize loading times.
- **Trigger Hooks**:
  - Hover / click effects bound globally to all interactive elements (`.btn`, `.choice-btn`, `.nav-btn`, etc.).
  - Successful actions (`playSuccess`) and damage/loss (`playDamage`) tied to XP changes inside `gainXP()`.
  - Level-up triumph chords (`playLevelUp`) triggered on tier achievements.
- **Mute Toggle**: A mute button is positioned next to the brand header in the sidebar to enable/disable sound effects instantly.

### 2. Academy Leaderboard Card
- **Features**: A dashboard status card listing training recruits alongside the player's live total XP progression.
- **Highlighting**: Features glassmorphic neon borders and a glowing left marker for the active player's row (`.active-player`).
- **Dynamic Updates**: Automatically re-sorts and updates player ranking in real-time as they complete tasks and gain XP.

### 3. Field Handbook Reference Modal
- **Features**: A comprehensive reference panel detailing DNS, WHOIS, SPF, DMARC validation rules, threat classification indices, and mitigation matrices.
- **User Assistance**: Provides direct inline guidance shortcuts in the Incident Investigation Report forms so players can quickly look up forensic indicators without leaving the report screen.

---

## Phase 11: Professional Layout & Interactive Sidebar HUD

We successfully upgraded the left sidebar HUD to match the interactive, responsive standards of a premium desktop application layout:

### 1. Sidebar Scrollability
- **Features**: Added `overflow-y: auto` to `.sidebar-hud` along with thin, custom-styled scrollbars.
- **Benefits**: Ensures the layout adjusts dynamically for smaller viewport heights without elements spilling out of view or clipping.

### 2. Collapsible Navigation Layout
- **Features**: Added a collapse toggle button (`◀` / `▶`) inside the sidebar brand header.
- **Aesthetics**: Shrinks the sidebar width from `320px` to `84px` with smooth CSS transitions, hiding text descriptions (`.btn-text`), headings, and progress metrics, while maintaining accessible button icons.
- **Persistence**: Automatically saves the user's preferred sidebar state (`collapsed` or `expanded`) in `localStorage` to keep the layout selection persistent across page refreshes.

### 3. Pulsing Neon Level Avatar Overlay
- **Features**: Added a floating level badge (`.avatar-level-badge`) directly onto the pulsing player avatar.
- **Benefits**: Retains a clear, visual indicator of the player's level even when the sidebar is collapsed and text stats are hidden.

---

## Phase 12: Emoji Minimization & SVG Assets Upgrade

We successfully overhauled the platform's visual design to minimize the reliance on generic emojis, replacing them with custom, high-fidelity vector SVGs and professional text interfaces:

### 1. Vector SVG Sidebar Icons
- **Features**: Replaced all emojis in the main navigation tabs with clean, styled, inline SVGs (Dashboard, AI Threat Arena, Phishing Lab, Password Vault, Upgrade Shop, Field Handbook, and Security Console).
- **Controls**: Replaced the sound volume emoji and collapse chevron emoji with inline SVGs that scale and color-toggle dynamically.

### 2. Professional Ranks and Threat Profiles
- **Ranks**: Replaced rank emojis (`🛡️`, `⚔️`, `🧙‍♂️`, etc.) with responsive SVG geometric symbols that change dynamically as the player levels up.
- **Threat Actors**: Replaced opponent emojis (`🤖`, `🏴‍☠️`, `🕵️‍♀️`, etc.) with a styled threat badge component showing two-letter opponent initials (e.g. `PB`, `LO`, `IV`) inside colored indicator status rings.

### 3. Clean scoreboards and Badges
- **Leaderboard**: Replaced rank trophy emojis with color-coded, mono-font abbreviations (`1st`, `2nd`, `3rd`) and replaced mock recruit emoji avatars with initials inside border-profile rings.
- **Badges**: Overhauled the merit badge showcase to load geometric line SVGs instead of standard emojis.
- **Quick Stats**: Cleaned up the HUD status panel by displaying plain text numbers and status descriptions instead of icons.

---

## Phase 13: Console Autocomplete & Target Hints Engine

We successfully designed and integrated an interactive **Console Autocomplete and Suggestions Drawer** inside the Security Command Console, eliminating user typing uncertainty and guiding them through telemetry commands:

### 1. Contextual Suggestions list
- **Features**: Added a `#console-suggestions` drawer located directly beneath the console input field.
- **Behavior**: Reads the keyboard buffer inside `#console-input` in real-time. If the input is blank, it displays default suggestions for core utilities (`help`, `netstat`, `threatfeed`, `systeminfo`).

### 2. Automated Target Discovery
- **Active Scanning**: If the user types a command that requires arguments (e.g. `dnssec`, `dns`, `whois`, or `block`), the engine dynamically crawls the active stage databases to extract relevant domains and IP targets (e.g. `corporate-it-support.net`, `185.220.101.44`).
- **Target Filtering**: Automatically isolates and suggests only domains for query commands and only IPs for block commands.

### 3. Click-to-Autofill Badges
- **Features**: Renders all console suggestions as interactive click badges.
- **Interaction**: Players can hover over any badge to see high-contrast indicators, and single-click to immediately auto-fill the command input box. Focus is automatically returned to the cursor, removing all typing friction.---

## Phase 14: Interactive UI, Back Buttons, & Emoji-free Stages

We successfully completed the UX refinement package to make the campaign stages completely emoji-free, add multiple convenient navigation pathways, and implement progressive, error-based security console hints:

### 1. Completely Emoji-free Campaign Stages
- **Mission Buttons**: Removed all hardcoded emojis (e.g. `🤖`, `✉️`, `🔑`, `🏴‍☠️`, `🕵️‍♀️`, `💼`, `💬`, `🏢`) from the challenge lists.
- **Checklist States**: Initialized static checkboxes inside `index.html` to `[PENDING]` or `[LOCKED]` instead of using `❌` and `🔒` emojis. Dynamic checklist logic in `app.js` continues updating statuses seamlessly to `[DONE]`, `[PENDING]`, or `[LOCKED]`.

### 2. Interactive Navigation Controls
- **Logo Click-to-Home**: Clicking the **CYBERSHIELD** logo/brand header inside the sidebar now acts as a Home/Dashboard navigation link, switching the active view back to the dashboard immediately.
- **Profile Name Customizer**: Clicking the recruit profile name ("Cyber Recruit") now prompts the player to type a custom name. This name is rendered instantly, updated in the HUD, and persisted locally.
- **Panel Back Buttons**: Added `← Back` buttons to the top-left of each workspace panel (AI Threat Arena, Phishing Lab, Password Vault, and Upgrade Shop), allowing players to navigate back to the main campaign dashboard instantly.
- **Interactive Console Toggle**: The Security Console button in the sidebar now supports toggle behavior. Clicking it once expands the terminal drawer, and clicking it again collapses it.

### 3. Progressive Console Suggestions & Syntax Guides
- **Error-Based Hints**: Active target autocomplete suggestions are now locked by default to encourage players to inspect email headers and chat logs first.
- **Syntax Guides**: If the user has made fewer than 2 console errors (`consoleErrorCount < 2`), querying commands show a dashed yellow non-interactive syntax guide badge (e.g., `[enter domain here]`, `[enter IP here]`, or `[enter name here]`).
- **Telemetry Unlock**: Once the player triggers 2 or more terminal errors (command failures of type `"fail"`), the specific target domains, IPs, and employee names are unlocked and suggested as before.

