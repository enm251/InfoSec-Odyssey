# Gamified Cyber Hygiene Platform: Architectural Design

This document details the system design, UI layout, module hierarchy, and event-driven data flow of the cyber hygiene simulation platform.

---

## 1. High-Level Component Architecture

The application is structured as a client-side Single-Page Application (SPA). This removes server-side latency, ensuring fluid UI micro-interactions, immediate state feedback, and trivial deployment to serverless platforms like Vercel.

```mermaid
graph TD
    UI[HTML5 UI / View Layer] <--> CSS[CSS3 Glassmorphic Style Rules]
    UI <--> JS[JS Game Engine & Controller]
    
    subgraph JS Modules
        State[State Manager: XP, level, badges, streak]
        Router[View Router: switches panels & updates HUD]
        ChatEngine[Branching Dialogue Engine: AI Personas]
        PhishEngine[Email Inspector & Flag Engine]
        PassEngine[Entropy & Brute-force Math Simulator]
    end
    
    JS --> State
    JS --> Router
    JS --> ChatEngine
    JS --> PhishEngine
    JS --> PassEngine
```

---

## 2. Technical Stack & Layout System

### A. Document Structure (`index.html`)
* **Global HUD (Heads-Up Display):** Fixed to the top/sidebar, showing:
  * Profile avatar & title (e.g., "Novice Guard").
  * Real-time circular XP Progress indicator.
  * Level counters and Streak metrics.
* **Game Workspace:** A dynamic content viewport containing:
  * **Dashboard:** The command center showing active training quests.
  * **AI Threat Simulator:** Conversational interface with branching options.
  * **Phishing Lab:** Mock email inbox with inspectable components.
  * **Password Vault:** Input fields coupled with live cracking graphs.
* **Modal Overlay Manager:** Renders reward cards (badge unlock), level-up alerts, and micromanaged training tips.

### B. Styling Architecture (`style.css`)
* **Theme variables:** Built with CSS custom properties using an HSL palette to ensure precise control over hues, alphas, and glows:
  ```css
  :root {
    --bg-dark: hsl(230, 25%, 8%);
    --bg-panel: hsla(230, 20%, 15%, 0.6);
    --border-glass: hsla(230, 20%, 30%, 0.2);
    
    /* Neon glow highlights */
    --cyan-glow: hsl(180, 100%, 50%);
    --purple-glow: hsl(280, 100%, 65%);
    --emerald-glow: hsl(145, 80%, 50%);
    --rose-glow: hsl(350, 90%, 60%);
  }
  ```
* **Effects:**
  * `backdrop-filter: blur(16px)` for high-end frosted glass appearance.
  * `box-shadow` with spread/blur using HSL glow layers.
  * Responsive Flex/Grid containers adjusting between horizontal desktops and vertical mobile structures.

### C. State & Logic Engine (`app.js`)

#### 1. Core State Object
Tracks stats across modules and saves them to browser local storage (`localStorage`) so progress persists:
```javascript
const GameState = {
  xp: 0,
  level: 1,
  streak: 0,
  badges: [],
  completedChallenges: [],
  lastPlayed: null
};
```

#### 2. Chat Simulator (Threat Personas)
State-driven interactive scenarios with custom dialogue systems for five threat profiles:
* **The Scammer (Phish-bot):** Simulates technical support scams, urgent financial alerts, or fake sweepstakes. Adapts by utilizing spear-phishing information if the user is high level.
* **The Ransomware Operator:** Creates high-pressure scenarios (e.g., simulated time-limit notifications claiming your system has a backdoor and requesting you run a 'critical system patch').
* **The Insider Threat:** Simulates a friendly but probing colleague asking for security access codes, database permissions, or physical security credentials.
* **The CEO Impersonator (Mr. Sterling):** Employs Business Email Compromise (BEC) tactics, applying extreme executive authority and secrecy pressure to bypass financial payment controls.
* **The Collaboration Hijacker (Support-Bot):** Simulates an external guest user infiltrating communication channels (Teams/Slack) to distribute malicious attachment payloads.

##### Dynamic Difficulty Adaptation:
The engine monitors the player's current performance (XP and Level) and adapts the challenge:
* **Level 1 (Novice):** Threat indicators are highly visible (obvious typos, requests for raw passwords, poor sender naming).
* **Level 2 (Defender):** Threat indicators are subtle (close-alias sender addresses, pretexting scenarios, emotional leverage).
* **Level 3 (Specialist):** Threat indicators require deep inspection (multi-step social engineering, fake employee IDs, obfuscated URLs, spoofed system prompts).

The node engine matches choices and scales branching logic:
```javascript
const DIALOGUE_NODES = {
  scammer: {
    easy: {
      text: "URGENT! Your computer is infected! Download this security scanner: http://malicious-site.com/setup.exe",
      choices: [
        { text: "Download and install immediately", nextNode: "fail_easy", xpDelta: -20 },
        { text: "Close window and report domain", nextNode: "success_easy", xpDelta: +30 }
      ]
    },
    hard: {
      text: "[IT Portal Alert] Critical security update KB9082. Update required in 10 minutes to prevent account suspension.",
      choices: [
        { text: "Click the automated login and install", nextNode: "fail_hard", xpDelta: -55 },
        { text: "Verify the KB patch ID on the corporate wiki and check sender signatures", nextNode: "success_hard", xpDelta: +60 }
      ]
    }
  }
};
```


#### 3. Phishing Inspector Engine
Defines specific elements within sample emails as "Hotspots". Clicking highlights them and updates the feedback loop. The engine features 7 distinct training scenarios:
1. **IT Security Freeze Spoof:** Exploits account lockout panic to gather employee credentials.
2. **Double-Extension Billing Attachment:** Disguises malware executable (`.exe`) files as finance invoices (`.pdf`).
3. **Logistics Pretexting Notification:** Spoofs standard delivery alerts (e.g., DHL) with address-harvesting post-code tracking redirections.
4. **OneDrive Document Share Hook:** Exploits corporate curiosity regarding salary projections to redirect to a fake O365 login screen.
5. **HR Benefits Appraisal Coercion:** Leverages compliance timelines and pension penalties to force portal authentication details.
6. **OAuth Consent Phishing Request:** Tricked into granting calendar & mail read API access tokens to lookalike third-party applications.
7. **Adversary-in-the-Middle (SSO Redirect):** Intercepts authentication headers via lookalike SSO reverse proxies to bypass multi-factor authentication (MFA).

Each scenario has distinct, inspectable hotspots (sender domain spoofing, urgency indicators, link destinations, and generic signature stamps).

#### 4. Password Fortifier Engine
* Captures real-time keystroke input.
* Analyzes entropy based on length, character sets (upper, lower, digits, symbols), and common dictionary sequences.
* Calculates estimated cracking time using a simulated brute-force speed of $10^{10}$ hashes/second (representing high-end hardware).
* Renders tips (e.g., "Use passphrases instead of complex short words!").

#### 5. Shop Subsystem & Credits Loop
- Completing challenge tasks and CLI network operations awards **Shield Credits (SC)**.
- Purchased items are recorded in the state inventory and trigger passive hooks:
  - **MFA Token:** Listens to HP compromises (Integrity drops to 0%), intercepts death states, restores integrity to 50%, and sets inventory item count to 0.
  - **Anti-Malware Agent:** Intercepts incoming damage calculations in the battle engine and multiplies threat values by 0.5.
  - **Firewall:** Automatically executes hotspot selections in the Phishing Lab on load.

#### 6. Interactive CLI Terminal parser
- Renders an input pane on the home dashboard to simulate sysadmin actions.
- Process connection arrays in state. If connection matches a rogue IP address, running `block [ip]` increments Shield Credits and updates terminal logs.
- Processes commands synchronously using JavaScript tokenizer checks.

