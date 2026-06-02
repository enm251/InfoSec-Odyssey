# InfoSec Odyssey

**InfoSec Odyssey** is an interactive, browser-based RPG designed to teach practical cyber-hygiene and Threat Operations (SecOps) through hands-on challenges. Players step into the shoes of a **Security Operations Center (SOC) Analyst**, managing threat responses, conducting investigations, and utilizing terminal-based commands inside a sleek, dark terminal UI.

**Live Demo:** [https://infosec-odyssey.vercel.app/](https://infosec-odyssey.vercel.app/)

---

## The Gameplay Experience

You are charged with defending the organization's perimeter from active threat vectors. Earn **Shield Credits (SC)** by successfully identifying attacks, hardening system endpoints, and defeating adversaries in the AI Arena. 

### Core Modules:
1. **Phishing Laboratory**: Analyze suspicious emails, inspect header alignments, check WHOIS registries, and report rogue domains to prevent credential theft.
2. **AI Threat Arena**: Engage in real-time defense simulations against active adversaries. Manage your shield integrity and purchase defensive countermeasures.
3. **Password Vault Audit**: Break down and strength-test authentication configurations to prevent credential harvesting.
4. **Security Shell (Terminal)**: A fully functional simulation shell to run real SOC diagnostic commands.

---

## Security Shell (Console Commands)

The interactive terminal supports realistic administration and security tools. Type `help` in the game console to view them, or use the guide below:

| Command | Usage | Description |
| :--- | :--- | :--- |
| `help` | `help` | View administrative utility commands and descriptions. |
| `systeminfo` | `systeminfo` | Inspect system specs, current rank/level, and gear inventory. |
| `netstat` | `netstat` | Scan active socket connections and identify rogue IP streams. |
| `block` | `block [ip]` | Blacklist and block a malicious threat IP on the perimeter firewall. |
| `lookup` | `lookup [name]` | Query the employee database to verify credentials. |
| `whois` | `whois [domain/ip]` | Run a WHOIS query to check domain registration date and ISP data. |
| `dns` | `dns [domain]` | Perform DNS lookups (verifying SPF, DMARC, and MX records). |
| `headers` | `headers` | View raw email transmission headers (Phishing Lab exclusive). |
| `decrypt` | `decrypt` | Trigger cryptographic database recovery after a ransomware attack. |
| `threatfeed` | `threatfeed` | Query the global real-time Threat Feed database for blacklisted IPs. |
| `dnssec` | `dnssec [domain]` | Validate DNSSEC signatures to verify cryptographic domain authenticity. |
| `ids` | `ids` | Toggle the active Intrusion Detection System HUD. |
| `clear` | `clear` | Clear the console buffer logs. |

---

## Tactical Shop & Inventory

Exchange your earned **Shield Credits (SC)** for defensive modules to automatically protect your systems or unlock terminal protocols:

- **MFA Tokens**: Prevents credential hijacking and unauthorized authorization flows.
- **Email Gateway Filters**: Automatically filters obvious phishing payloads.
- **Anti-Ransomware Agents**: Employs heuristic analysis to prevent endpoint encryption.
- **Threat Feed Intel**: Unlocks the `threatfeed` command to query known-malicious hosts.
- **DNSSEC Audit Tool**: Unlocks the `dnssec` command to verify domain authenticity.
- **IDS HUD Module**: Unlocks the `ids` command to overlay a visual network intrusion radar.

---

## Threat Profiles

Defend against complex, simulated adversaries:
- **Impersonator / Scammer**: Employs rogue domains (`corporate-it-support.net`) to steal credentials.
- **Ransomware Groups**: Attacks via active sockets attempting directory encryptions.
- **Insider Threat**: Malicious internal users attempting data exfiltration and directory mismatches.
- **Business Email Compromise (BEC)**: Executive/CEO spoofing attempts to redirect invoice workflows.
- **Hijack/Teams Attacker**: Real-time collaborative platform hijacking attempts.

---

## Tech Stack & Implementation

- **Frontend**: Single-page application built using semantic **HTML5** and responsive **CSS3**.
- **Styles**: Vanilla CSS utilizing design variables for custom glassmorphism, black-and-green CRT scan-line aesthetics, and reactive cyber-hud dashboard grids.
- **Logic Engine**: Vanilla ES6+ Javascript handling state management, mock database queries, interactive regex autocomplete, and real-time combat simulations.
- **No Dependencies**: Lightweight, secure, fast, and completely client-side. Works on any browser out of the box.

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/enm251/InfoSec-Odyssey.git
   cd InfoSec-Odyssey
   ```
2. **Run Locally**  
   No build step is required. Simply open `index.html` in your browser, or spin up a local server:
   ```bash
   python -m http.server 8000
   ```
   Then open [http://localhost:8000](http://localhost:8000) in your web browser.

---

*Enjoy the InfoSec Odyssey. Defend the perimeter!*
