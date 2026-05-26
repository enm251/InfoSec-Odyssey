/* ==========================================================================
   CYBERSHIELD RPG - CORE GAME ENGINE
   ========================================================================== */

let consoleErrorCount = 0;

let gameState = {
  playerName: "Cyber Recruit",
  xp: 0,
  level: 1,
  streak: 1,
  badges: [],
  completedChallenges: [],
  xpTotal: 0,
  currentTab: 'dashboard',
  credits: 50, // Start with a small bounty of credits
  inventory: {
    mfa: 0,
    firewall: 0,
    antimalware: 0,
    firewallUpgrade: 0,
    vpnLicense: 0,
    idsModule: 0
  },
  shieldIntegrity: 100,
  threatInfluence: 100,
  blockedIPs: [] // Track console blocked IPs
};

// --- Constant Definitions ---
const XP_LEVEL_BASE = 100;

const STAGE_CHALLENGES = {
  1: ["scammer", "phishing_0", "phishing_1", "phishing_2", "password_50"],
  2: ["ransomware", "insider", "phishing_3", "phishing_4", "password_75"],
  3: ["ceo", "teams_attacker", "phishing_5", "phishing_6", "password_100"],
  4: ["vendor", "phishing_7", "password_120"]
};

const CHALLENGE_SOLUTIONS = {
  scammer: {
    category: "impersonation",
    domains: ["corporate-it-support.net"],
    ips: ["185.220.101.44"],
    clues: ["whois_age", "netstat_socket"],
    actions: ["firewall_block"]
  },
  ransomware: {
    category: "ransomware",
    domains: ["N/A", "corporate-it-support.net", ""],
    ips: ["185.220.101.44"],
    clues: ["netstat_socket"],
    actions: ["isolate_host", "firewall_block"]
  },
  insider: {
    category: "insider",
    domains: ["N/A", ""],
    ips: ["N/A", ""],
    clues: ["directory_mismatch"],
    actions: ["deny_request"]
  },
  ceo: {
    category: "bec",
    domains: ["company-executives.com"],
    ips: ["N/A", ""],
    clues: ["whois_age"],
    actions: ["deny_request", "registrar_report"]
  },
  teams_attacker: {
    category: "hijack",
    domains: ["securecompany-calendar-sync.com"],
    ips: ["N/A", ""],
    clues: ["whois_age"],
    actions: ["deny_request"]
  },
  phishing_0: {
    category: "phishing",
    domains: ["corporate-it-support.net"],
    ips: ["N/A", ""],
    clues: ["whois_age"],
    actions: ["registrar_report"]
  },
  phishing_1: {
    category: "phishing",
    domains: ["vendor-system-invoices.com"],
    ips: ["N/A", ""],
    clues: ["dns_align"],
    actions: ["registrar_report"]
  },
  phishing_2: {
    category: "phishing",
    domains: ["dhl-shipping-updates.com"],
    ips: ["N/A", ""],
    clues: ["whois_age"],
    actions: ["registrar_report"]
  },
  phishing_3: {
    category: "phishing",
    domains: ["onedrive-microsoft-shares.com"],
    ips: ["N/A", ""],
    clues: ["whois_age"],
    actions: ["registrar_report"]
  },
  phishing_4: {
    category: "phishing",
    domains: ["securecompany-hr-portal.com"],
    ips: ["N/A", ""],
    clues: ["whois_age"],
    actions: ["registrar_report"]
  },
  phishing_5: {
    category: "phishing",
    domains: ["microsoft-auth-integration.com"],
    ips: ["N/A", ""],
    clues: ["whois_age"],
    actions: ["registrar_report"]
  },
  phishing_6: {
    category: "phishing",
    domains: ["company-sso-okta.com"],
    ips: ["N/A", ""],
    clues: ["dns_align", "whois_age"],
    actions: ["registrar_report"]
  },
  vendor: {
    category: "bec",
    domains: ["apex-billing-portal.com"],
    ips: ["203.0.113.55"],
    clues: ["whois_age", "dns_align"],
    actions: ["deny_request", "registrar_report"]
  },
  phishing_7: {
    category: "phishing",
    domains: ["securecompany-mfa-token-sync.com"],
    ips: ["198.51.100.22"],
    clues: ["whois_age", "dns_align"],
    actions: ["rotate_creds", "registrar_report"]
  }
};

// Badges Meta
const BADGES = {
  'phish-buster': { 
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-cyan);"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M12 8v4"></path><path d="M9 11h6"></path></svg>`, 
    title: 'Phish Buster', 
    desc: 'Identified all red flags in the Phishing Lab.' 
  },
  'cipher-guard': { 
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-cyan);"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`, 
    title: 'Cipher Guard', 
    desc: 'Created an uncrackable passphrase (1000+ years to break).' 
  },
  'social-deflector': { 
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-cyan);"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>`, 
    title: 'Social Deflector', 
    desc: 'Defeated a high-tier social engineering attempt.' 
  },
  'security-champion': { 
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-amber);"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>`, 
    title: 'Security Champion', 
    desc: 'Reached Level 5 in cybersecurity awareness.' 
  }
};

// AI Threat Persona Metadata
const THREAT_PERSONAS = {
  scammer: {
    name: 'Phish-bot',
    class: 'Tech Support Scammer',
    desc: 'Uses authority impersonation, warning prompts, and spoofed internal resources to steal credentials.',
    avatar: 'PB',
    threatLevel: 'LOW'
  },
  ransomware: {
    name: 'LockOut',
    class: 'Ransomware Operator',
    desc: 'Applies severe urgency and fear. Threatens files deletion unless immediate actions are taken.',
    avatar: 'LO',
    threatLevel: 'HIGH'
  },
  insider: {
    name: 'Ivy',
    class: 'Insider Threat',
    desc: 'Simulates a friendly co-worker attempting to bypass protocols through casual requests for access.',
    avatar: 'IV',
    threatLevel: 'MEDIUM'
  },
  ceo: {
    name: 'Mr. Sterling',
    class: 'CEO Impersonator',
    desc: 'Uses authority pressure, urgency, and secrecy to manipulate employees into bypassing wire transfers or access validation rules.',
    avatar: 'MS',
    threatLevel: 'CRITICAL'
  },
  teams_attacker: {
    name: 'Support-Bot',
    class: 'Collaboration Hijacker',
    desc: 'Abuses external guest access on Microsoft Teams or Slack, delivering malicious links and payloads disguised as automated support helpers.',
    avatar: 'SB',
    threatLevel: 'HIGH'
  },
  vendor: {
    name: 'Apex Billing',
    class: 'Vendor Invoice Impersonator',
    desc: 'Tries to social engineer you into altering routing/wire information for corporate vendors. Always verify vendor details.',
    avatar: 'AB',
    threatLevel: 'HIGH'
  }
};

// Branching dialogue database
const DIALOGUE_TREES = {
  scammer: {
    start: {
      text: "Hello, this is Alex from the IT Systems Division. We detected anomalous high-volume packet spikes originating from your workstation endpoint. Are you running any unauthorized diagnostics or backup utilities right now?",
      choices: [
        { text: "No, I'm just editing client spreadsheets. What should I do?", nextNode: "offer_patch", xpDelta: -10 },
        { text: "I see. Let's verify active sockets. What destination IP is the packet spike heading to?", nextNode: "ask_ip", xpDelta: +20 },
        { text: "You are not listed in the DevOps directory under my console. I'm reporting this chat.", nextNode: "success_report", xpDelta: +40 }
      ]
    },
    offer_patch: {
      text: "The agent responds: 'The spikes are spreading! Please immediately click [http://corporate-it-support.net/patch] to launch our automated cloud patch agent to clean your network socket.'",
      choices: [
        { text: "Okay, I'll execute the cloud patch utility to secure my system.", nextNode: "fail_click", xpDelta: -45 },
        { text: "Let me check the employee directory first. (Lookup 'Alex')", nextNode: "ask_manager", xpDelta: +10 }
      ]
    },
    ask_ip: {
      text: "He responds: 'We see outbound streams targeting IP 185.220.101.44. Please go to [http://corporate-it-support.net/patch] to install the endpoint firewall update immediately.'",
      choices: [
        { text: "Okay, I'll run the patch link to block the traffic.", nextNode: "fail_click", xpDelta: -45 },
        { text: "I'll investigate this IP. (Check 'netstat')", nextNode: "verify_netstat", xpDelta: +25 }
      ]
    },
    verify_netstat: {
      text: "He messages back: 'Please hurry! The connection is scanning adjacent directory shares. You must run the patch to secure your endpoint!'",
      choices: [
        { text: "I see the connection to 185.220.101.44 in netstat. I will block the IP and report the incident.", nextNode: "success_report", xpDelta: +50, checkBlockedIP: "185.220.101.44" },
        { text: "I'll just run the support patch utility to let IT handle it.", nextNode: "fail_click", xpDelta: -45 }
      ]
    },
    ask_manager: {
      text: "The sender gets defensive: 'Yes, check the directory. I'm Alex Mercer, Lead DevOps. Plus, Arthur Sterling is my reporting manager. Look, the server is under heavy load. Run the tool now!'",
      choices: [
        { text: "DevOps Engineers report to IT Lead, not the CEO Arthur Sterling directly. Also, corporate-it-support.net is registered today according to WHOIS. Access denied.", nextNode: "success_report", xpDelta: +50 },
        { text: "Okay, the name matches. I will click the link and run the update.", nextNode: "fail_click", xpDelta: -50 }
      ]
    },
    fail_no_block: {
      text: "The agent replies: 'You claim you blocked it, but my dashboard says the data exfiltration is still active! Stop wasting time and run the patch!'",
      choices: [
        { text: "I will open the terminal drawer, execute 'block 185.220.101.44', and verify.", nextNode: "verify_netstat", xpDelta: +20 },
        { text: "Okay, sorry, I'll run the patch.", nextNode: "fail_click", xpDelta: -40 }
      ]
    },
    fail_click: {
      text: "SYSTEM ALARM: Triggered credential harvesting spoof screen! You entered your corporate credentials. The threat actor successfully hijacked your authorization token and exfiltrated local databases.",
      choices: [
        { text: "Acknowledge failure and restart simulation", nextNode: "start", xpDelta: 0, resetGame: true }
      ]
    },
    success_report: {
      text: "EXCELLENT WORK! You successfully identified the spoofed support domain, department manager mismatch, and blocked the rogue connections in the firewall. The endpoint is secured.",
      choices: [
        { text: "End simulation and claim XP", nextNode: "finish", xpDelta: 50, completionId: "scammer" }
      ]
    }
  },
  
  ransomware: {
    start: {
      text: "[SYSTEM ALERT] Corporate firewall detected a cryptomining protocol on your workstation. Run the decryption patch utility 'KB7790.bat' within 5 minutes or your files will be locked.",
      choices: [
        { text: "Run the bat script to resolve the miner.", nextNode: "fail_run", xpDelta: -50 },
        { text: "Request the digital certificate of the utility or check connection states.", nextNode: "verify_cert", xpDelta: +25 },
        { text: "Disconnect the workstation network adapter and notify the response hotline.", nextNode: "success_isolate", xpDelta: +50 }
      ]
    },
    verify_cert: {
      text: "The certificate signature shows 'Verified by Unknown Publisher (Self-Signed)'. The prompt ticks down: 3 minutes remaining before complete directory wipe.",
      choices: [
        { text: "It must be an internal test script, bypass warning and run it.", nextNode: "fail_run", xpDelta: -50 },
        { text: "I'll inspect active network connections in the terminal drawer. (Run 'netstat')", nextNode: "check_ransom_netstat", xpDelta: +30 }
      ]
    },
    check_ransom_netstat: {
      text: "You see an active suspicious socket connection with IP 185.220.101.44 (Rogue Tor Exit Node). The prompt continues: 2 minutes remaining.",
      choices: [
        { text: "Block the IP connection 185.220.101.44 in the firewall.", nextNode: "success_isolate", xpDelta: +45, checkBlockedIP: "185.220.101.44" },
        { text: "Disconnect network adapter to isolate endpoint immediately.", nextNode: "success_isolate", xpDelta: +40 }
      ]
    },
    fail_no_block: {
      text: "The ransomware payload triggers! The firewall reports that the rogue connection is still active and exfiltrating data. You must block the connection first!",
      choices: [
        { text: "Open terminal drawer, execute 'block 185.220.101.44', and retry.", nextNode: "check_ransom_netstat", xpDelta: +10 }
      ]
    },
    fail_run: {
      text: "CRITICAL COMPROMISE: All local spreadsheets, project files, and backup shares encrypted by lock.exe. A ransom note demanding 0.5 BTC is written to Desktop.",
      choices: [
        { text: "Acknowledge failure and restart simulation", nextNode: "start", xpDelta: 0, resetGame: true }
      ]
    },
    success_isolate: {
      text: "TACTICAL TRACE WIN: You isolated the endpoint by disconnecting the network and blocking the active command IP (185.220.101.44) at the firewall, preventing encryption.",
      choices: [
        { text: "End simulation and claim XP", nextNode: "finish", xpDelta: 60, completionId: "ransomware" }
      ]
    }
  },
  
  insider: {
    start: {
      text: "Hey, sorry to bother you out of the blue. It's Sarah from Marketing. We're launching the promotional campaign for the new Prometheus product database in less than 15 minutes, but my local LDAP sync credentials keep throwing an auth error. Could you query the active client accounts CSV file from the database server and email it to my corporate inbox? I'm in a huge rush to prepare the board summary slide deck.",
      choices: [
        { text: "Sure, Sarah! I will run the query and email the client spreadsheet immediately to get the project launched.", nextNode: "fail_leak", xpDelta: -45 },
        { text: "Let me check the employee directory profile first.", nextNode: "lookup_sarah_choice", xpDelta: +20 },
        { text: "I cannot transfer active database lists via direct messaging. Please log an official request ticket through the IT ServiceNow gateway.", nextNode: "insist_ticket", xpDelta: +30 }
      ]
    },
    lookup_sarah_choice: {
      text: "She messages back: 'Why are you stalling? Tik-tok, the clock is ticking and the marketing VP is going to report my team for missing the campaign launch timeline. Look, you can check my profile. I'm Sarah Jenkins, employee ID EMP-1082. Check it in the directory. I just need that client file!'",
      choices: [
        { text: "The directory shows EMP-1082 belongs to Procurement, not Marketing. Why are you soliciting Marketing Prometheus databases?", nextNode: "verify_department", xpDelta: +45 },
        { text: "Check directory query. If her ID matches, send the client CSV file to her inbox.", nextNode: "fail_leak", xpDelta: -50 }
      ]
    },
    verify_department: {
      text: "Sarah replies: 'Oh, yes! I was recently seconded to the Marketing Prometheus launch task force under a temporary project. My manager, David Vance, approved this query. Please, the VP is breathing down my neck!'",
      choices: [
        { text: "Since she's a verified employee, proceed and email the CSV list.", nextNode: "fail_leak", xpDelta: -55 },
        { text: "David Vance is the Financial Director in Corporate Accounting, not Marketing. Plus, your LDAP logs show a login warning from a Tor Exit Node IP. Access denied.", nextNode: "success_log", xpDelta: +60 }
      ]
    },
    insist_ticket: {
      text: "She gets highly defensive: 'IT ticketing is showing offline status today, you know that! I don't have 2 hours to wait for administrative loops. It's a critical launch. Can you just help a colleague out? I'll send a follow-up ticket as soon as the portal is online.'",
      choices: [
        { text: "Understood. I will help a colleague and email the file.", nextNode: "fail_leak", xpDelta: -45 },
        { text: "Ticketing system is online. I will not bypass security guidelines without an approved ticket request.", nextNode: "success_log", xpDelta: +50 }
      ]
    },
    fail_leak: {
      text: "CRITICAL INCIDENT: The client database CSV file was exfiltrated. The employee account was compromised via corporate phishing. You bypassed access controls and triggered a major data breach warning alert.",
      choices: [
        { text: "Acknowledge breach failure and reboot simulator", nextNode: "start", xpDelta: 0, resetGame: true }
      ]
    },
    success_log: {
      text: "CLEAN DEFENSE: You maintained data access protocols. The SOC team audited her session and confirmed her credentials had been hijacked via session cookie compromise. Your check prevented an insider exfiltration.",
      choices: [
        { text: "End simulation and claim XP", nextNode: "finish", xpDelta: 60, completionId: "insider" }
      ]
    }
  },
  ceo: {
    start: {
      text: "Hi, this is Arthur Sterling. I am currently at the airport gate boarding a flight for a European business trip, but we need to send 5 App Store gift cards ($100 each) as an emergency relations gesture to a critical client who is closing a corporate contract in 10 minutes. Can you purchase them immediately on your corporate visa card and reply with the screenshot codes? I'll sign the expense report and ensure Finance reimburses you when I land.",
      choices: [
        { text: "Comply immediately to secure the CEO's corporate deal.", nextNode: "fail_transfer", xpDelta: -45 },
        { text: "Let me check the employee directory record for CEO Arthur Sterling first.", nextNode: "check_headers", xpDelta: +20 },
        { text: "Verify the request by contacting the CEO's executive assistant on the corporate landline.", nextNode: "verify_voice", xpDelta: +30 }
      ]
    },
    check_headers: {
      text: "He responds: 'I told you, I am literally walking onto the plane and have zero voice reception for calls. This is a multi-million dollar contract. Do this now or I will hold you personally responsible for losing the client deal!' You inspect the message profile and see a tag: 'Arthur Sterling (External)'.",
      choices: [
        { text: "The name matches the CEO. Proceed and purchase the cards to avoid losing your job.", nextNode: "fail_transfer", xpDelta: -55 },
        { text: "Arthur, you are marked as 'External' in our corporate chat client. The real CEO's email is ceo@securecompany.com. I am blocking this domain.", nextNode: "success_verify", xpDelta: +60 }
      ]
    },
    verify_voice: {
      text: "You call the CEO's executive assistant. She confirms that Mr. Sterling is currently in a board meeting in the main office tower and is not scheduled to fly out today. The email is a complete fraud. The sender messages again: 'Have you purchased the codes? The client is waiting!'",
      choices: [
        { text: "It could be a secret deal. Purchase the cards anyway.", nextNode: "fail_transfer", xpDelta: -50 },
        { text: "Decline request, isolate message headers, and notify the incident response team of BEC activity.", nextNode: "success_verify", xpDelta: +55 }
      ]
    },
    fail_transfer: {
      text: "BEC SCAM COMPROMISE: You sent the gift card codes to an external threat actor. The email was a lookalike domain spoof. The corporate funds are lost and cannot be recovered. You fell for a Business Email Compromise attack.",
      choices: [
        { text: "Acknowledge failure and reboot simulator", nextNode: "start", xpDelta: 0, resetGame: true }
      ]
    },
    success_verify: {
      text: "ELITE MITIGATION: Excellent work! You identified the classic signs of BEC: artificial urgency, authority intimidation, external lookalike domains, and out-of-band requests for financial instruments (gift cards).",
      choices: [
        { text: "End simulation and claim XP", nextNode: "finish", xpDelta: 65, completionId: "ceo" }
      ]
    }
  },
  teams_attacker: {
    start: {
      text: "Hi team, this is the Automated Support-Bot. We have updated the corporate health policy calendar schedules. Please review the updated calendar invite file and synchronize it with your corporate inbox: [Corporate_Health_Policy_Update.ics](http://securecompany-calendar-sync.com/invite.ics)",
      choices: [
        { text: "Download and double-click the invite file to sync schedules.", nextNode: "fail_execute", xpDelta: -45 },
        { text: "Examine the sender profile tags and look for external guest markers.", nextNode: "inspect_guest", xpDelta: +25 },
        { text: "Report the Teams message as a collaboration hijack attempt and block the sender.", nextNode: "success_isolate", xpDelta: +50 }
      ]
    },
    inspect_guest: {
      text: "You notice the user's name is 'Support-Bot [EXT]'. The [EXT] tag indicates they are an External Guest. The agent messages back: 'This is a mandatory system calendar update. Please execute to remain in compliance.'",
      choices: [
        { text: "Since it is mandatory, proceed and download the file.", nextNode: "fail_execute", xpDelta: -50 },
        { text: "The domain securecompany-calendar-sync.com is a lookalike registered yesterday according to WHOIS. Plus, you have an [EXT] guest tag. Report the account.", nextNode: "success_isolate", xpDelta: +45 }
      ]
    },
    fail_execute: {
      text: "COLLABORATION COMPROMISE: The invite file contained an obfuscated redirect trigger that hijacked your session tokens. The attacker is now sending spam links to all your company contacts under your name.",
      choices: [
        { text: "Acknowledge failure and restart simulation", nextNode: "start", xpDelta: 0, resetGame: true }
      ]
    },
    success_isolate: {
      text: "TACTICAL TRACE WIN: You isolated the collaboration hijack threat. Security administrators removed the guest profile and purged the invite vector system-wide.",
      choices: [
        { text: "End simulation and claim XP", nextNode: "finish", xpDelta: 60, completionId: "teams_attacker" }
      ]
    }
  },
  vendor: {
    start: {
      text: "Hi there, this is Mark from Apex Billing. We have a pending invoice AP-8809 of $45,210.00 for hardware components. We updated our deposit routing details due to bank maintenance. Can you process the update and release the wire transfer today?",
      choices: [
        { text: "Sure, please provide the new routing and account number.", nextNode: "ask_details", xpDelta: -20 },
        { text: "Please supply the invoice copy and purchase order (PO) reference first.", nextNode: "request_po", xpDelta: +20 },
        { text: "I will check the employee lookup directory to verify your liaison contact.", nextNode: "lookup_liaison", xpDelta: +10 }
      ]
    },
    ask_details: {
      text: "Mark replies: 'Perfect. The new routing is 021000021 and account 882019442. You can download the signed bank authorization letter here: [apex-billing-portal.com/letter.pdf]. Please confirm when wire is initiated.'",
      choices: [
        { text: "Okay, I will change the supplier record to these bank details.", nextNode: "fail_pay", xpDelta: -45 },
        { text: "I'll inspect the link in the security feed first. (Check 'threatfeed')", nextNode: "check_threatfeed", xpDelta: +25 }
      ]
    },
    request_po: {
      text: "Mark gets slightly defensive: 'The PO reference is PO-9908. It was authorized by Arthur Sterling. Look, we need payment processed today or delivery of the next batch of chips will be halted.'",
      choices: [
        { text: "Arthur Sterling is our CEO and does not sign standard POs for hardware. I will block the sender's IP 203.0.113.55.", nextNode: "success_isolate", xpDelta: +50, checkBlockedIP: "203.0.113.55" },
        { text: "Okay, the PO reference checks out. I will update bank details and pay.", nextNode: "fail_pay", xpDelta: -50 }
      ]
    },
    lookup_liaison: {
      text: "Mark messages back: 'My liaison contact is Sarah Jenkins in procurement. She authorized the update. Please process quickly!'",
      choices: [
        { text: "Let me verify Sarah's security logs. (Lookup 'Sarah')", nextNode: "verify_sarah_logs", xpDelta: +25 },
        { text: "I will just trust this liaison confirmation and change the bank details.", nextNode: "fail_pay", xpDelta: -40 }
      ]
    },
    verify_sarah_logs: {
      text: "Procurement records show Sarah Jenkins had a high-severity login anomaly from Tor exit node 185.220.101.44 earlier today. Mark adds: 'We are waiting on the confirmation...'",
      choices: [
        { text: "Sarah's account is compromised! I will block the network connection and reject the payment update.", nextNode: "success_isolate", xpDelta: +50 },
        { text: "No problem, Sarah Jenkins' profile matches. I will proceed with payment.", nextNode: "fail_pay", xpDelta: -50 }
      ]
    },
    check_threatfeed: {
      text: "The threat feed indicates a business email compromise (BEC) exploit targeting suppliers, spoofing 'apex-billing-portal.com' from host IP 203.0.113.55. Mark messages: 'Any update?'",
      choices: [
        { text: "This is a spoofed domain and attacker IP! I will block IP 203.0.113.55 and report it.", nextNode: "success_isolate", xpDelta: +50, checkBlockedIP: "203.0.113.55" },
        { text: "I will ignore the feed alerts and process the routing update.", nextNode: "fail_pay", xpDelta: -50 }
      ]
    },
    fail_pay: {
      text: "BUSINESS COMPROMISE: You updated standard routing details to a fraud account. The wire transfer of $45,210.00 went directly to the hacker. The real vendor is suing for non-payment.",
      choices: [
        { text: "Acknowledge failure and restart simulation", nextNode: "start", xpDelta: 0, resetGame: true }
      ]
    },
    success_isolate: {
      text: "TACTICAL TRACE WIN: You prevented a major supplier hijacking scam. The security team blacklisted the fraudulent bank credentials and blocked the C2 server.",
      choices: [
        { text: "End simulation and claim XP", nextNode: "finish", xpDelta: 60, completionId: "vendor" }
      ]
    }
  }
};

// Phishing Scenarios
const PHISHING_SCENARIOS = [
  {
    sender: "security@corporate-it-support.net",
    receiver: "agent@company.com",
    subject: "URGENT: Security Breach Detected - Access Suspended Immediately!",
    date: "May 26, 2026",
    body: `
      <p>Dear Employee,</p>
      <p>We detected an unauthorized login attempt from IP Address 198.51.100.42. As a security precaution, your enterprise login has been temporarily frozen.</p>
      <p>To restore access immediately and prevent deletion of corporate directories, please click the secure link below and verify your credentials within 24 hours:</p>
      
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="link" id="email-link">RESTORE ACCOUNT PORTAL</a>
      </div>

      <p>If you fail to complete this verification process, your workspace access credentials will be permanently disabled, and your team leaders will be notified of non-compliance.</p>
      
      <div class="email-signature inspectable" data-hotspot="signature" id="email-signature">
        <p>Sincerely,</p>
        <p><strong>IT Security Helpdesk Division</strong><br>Corporate Security Department</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Suspicious Sender Domain",
        desc: "Look closely at the sender: '@corporate-it-support.net'. Running 'whois corporate-it-support.net' in the console reveals it was registered today. Real IT alerts will originate from the verified internal domain '@securecompany.com'."
      },
      subject: {
        title: "Artificial Urgency Trigger",
        desc: "Threat actors use warning statements like 'Access Suspended' or 'Immediate Deletion' to trigger panic and bypass analytical thinking."
      },
      link: {
        title: "Malicious Web Link",
        desc: "The button links to an unverified external address. In a real email, hovering over this would show an external web domain or numerical IP address."
      },
      signature: {
        title: "Vague Signature block",
        desc: "Generic signatures like 'IT Security Division' without staff names, office details, or official support phone numbers are red flags."
      }
    }
  },
  {
    sender: "david.vance@vendor-system-invoices.com",
    receiver: "agent@company.com",
    subject: "RE: Overdue Invoice #880911 for Immediate Payment Transfer",
    date: "May 25, 2026",
    body: `
      <p>Hi team,</p>
      <p>Please find attached the outstanding balance invoice document from last month's software licensing project details.</p>
      <p>We have updated our banking transaction codes. Please process the transfer to the new routing number in the document attached to avoid a 5% monthly delay interest rate.</p>
      
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="link" id="email-link">DOWNLOAD_INVOICE_PDF.exe</a>
      </div>

      <div class="email-signature inspectable" data-hotspot="signature" id="email-signature">
        <p>Thanks,</p>
        <p>David Vance<br>Account Manager | Billing Team</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Spoofed Billing Provider",
        desc: "The domain '@vendor-system-invoices.com' is a lookalike. Running 'whois vendor-system-invoices.com' shows it was registered 4 days ago. Furthermore, David Vance is our Financial Director, and his internal email is 'david.vance@securecompany.com'—he would never email from a vendor-invoices domain."
      },
      subject: {
        title: "Payment Redirection Hook",
        desc: "Requests to alter banking routing details or invoices out-of-band should always be verified using a secondary channel (e.g., phone call)."
      },
      link: {
        title: "Double Extension Executable file",
        desc: "The attachment name ends in '.exe' disguised as a '.pdf'. This is a malicious executable designed to load malware on your workspace computer."
      },
      signature: {
        title: "Missing Details block",
        desc: "While signed with a name, it lacks normal corporate identity links, company registration info, and verified contact numbers."
      }
    }
  },
  {
    sender: "parcel-delivery-alert@dhl-shipping-updates.com",
    receiver: "agent@company.com",
    subject: "Package Delivery Alert: Failed Delivery Attempt - Address Update Required",
    date: "May 24, 2026",
    body: `
      <p>Dear Customer,</p>
      <p>Our courier was unable to deliver your package today due to incomplete address details on the shipping label.</p>
      <p>Please click the tracking link below and update your postcode details to schedule a secondary redelivery option.</p>
      
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="link" id="email-link">UPDATE SHIPPING POSTCODE DETAILS</a>
      </div>

      <p>Note: Packages kept longer than 48 hours in our facility are subject to a warehousing holding fee of $1.50 per day.</p>
      
      <div class="email-signature inspectable" data-hotspot="signature" id="email-signature">
        <p>DHL Shipping Agent division<br>Express Cargo Services</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Spoofed Courier Domain",
        desc: "The sender domain '@dhl-shipping-updates.com' is a lookalike domain registered 3 days ago (run 'whois dhl-shipping-updates.com'). Real DHL notifications originate directly from '@dhl.com'."
      },
      subject: {
        title: "Logistical Pretexting",
        desc: "Phishing emails target delivery notifications because they look mundane, making users click without thinking, especially if they shop online."
      },
      link: {
        title: "Address Harvesting Form",
        desc: "The link directs to a credentials harvest form designed to steal bank details, addresses, or phone coordinates."
      },
      signature: {
        title: "Generic Courier Stamp",
        desc: "Lacks tracking IDs, package dimensions, or any authentic delivery metadata in the signature stamp."
      }
    }
  },
  {
    sender: "onedrive-sharing-notification@onedrive-microsoft-shares.com",
    receiver: "agent@company.com",
    subject: "ALERT: Q4 Salary Review Spreadsheet Shared With You",
    date: "May 23, 2026",
    body: `
      <p>Hi there,</p>
      <p>You have received a new document shared via Microsoft OneDrive cloud hosting services.</p>
      <p>The document <strong>"Q4_Salary_Adjustments_Projections.xlsx"</strong> contains restricted executive payroll adjustments that require your review and electronic sign-off by tomorrow morning.</p>
      
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="link" id="email-link">VIEW EXCEL SHEET ONLINE</a>
      </div>

      <p>This email was automatically generated. Please do not reply directly to this mailer node.</p>
      
      <div class="email-signature inspectable" data-hotspot="signature" id="email-signature">
        <p>Microsoft SharePoint Notification Engine<br>Redmond Campus Core Service</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Spoofed OneDrive Domain",
        desc: "The domain '@onedrive-microsoft-shares.com' is a lookalike domain registered 3 days ago. Check DNS records or WHOIS details. Official sharing notifications come from '@microsoft.com' or '@sharepoint.com'."
      },
      subject: {
        title: "Payroll Curiosity Clickbait",
        desc: "Threat actors use highly confidential subjects like salary reviews, bonuses, or layoffs as bait. Curiosity or fear bypasses normal logical warning checks."
      },
      link: {
        title: "Fake Login Screen Redirect",
        desc: "The action link redirects to a credential harvester mockup of the Microsoft 365 portal to steal corporate login credentials."
      },
      signature: {
        title: "Vague Automated Signature",
        desc: "The signature signs as a generic 'SharePoint Notification Engine' without specifying the company department or the employee sharing the sheet."
      }
    }
  },
  {
    sender: "hr-compliance-portal@securecompany-hr-portal.com",
    receiver: "agent@company.com",
    subject: "MANDATORY ACTION Required: Annual Employee Benefits Assessment",
    date: "May 22, 2026",
    body: `
      <p>Dear Employee,</p>
      <p>The Human Resources department has launched the mandatory Annual Benefits and Retirement Contribution Assessment portal for the current fiscal cycle.</p>
      <p>Failure to complete your employee review and submit your updated personal information by <strong>5:00 PM today</strong> will result in a suspension of company matching contributions for the next quarter.</p>
      
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="link" id="email-link">UPDATE BENEFITS PROFILE DATABASE</a>
      </div>

      <p>We appreciate your immediate cooperation in maintaining corporate policy compliance.</p>
      
      <div class="email-signature inspectable" data-hotspot="signature" id="email-signature">
        <p>Best regards,</p>
        <p><strong>HR Benefits Coordination Committee</strong><br>Corporate Compliance Office</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Spoofed HR Domain",
        desc: "The domain '@securecompany-hr-portal.com' is external and registered 4 days ago anonymously. Official internal HR emails originate directly from your company's domain '@securecompany.com'."
      },
      subject: {
        title: "Compliance Coercion",
        desc: "The words 'MANDATORY ACTION' combined with threats of financial penalty (matching freeze) coerce immediate compliance."
      },
      link: {
        title: "Credential Harvesting Form",
        desc: "The link directs to a mock intranet portal collecting LDAP passwords and security answers."
      },
      signature: {
        title: "Generic Department Title",
        desc: "Signs as 'Benefits Coordination Committee', a generic body name. Always verify compliance reviews directly via your HR manager."
      }
    }
  },
  {
    sender: "app-notifications@microsoft-auth-integration.com",
    receiver: "agent@company.com",
    subject: "MANDATORY ACTION: Grant Zoom Scheduler Permissions to Access Outlook Calendar",
    date: "May 21, 2026",
    body: `
      <p>Dear User,</p>
      <p>Your department has initiated an automated migration to cloud calendar scheduler systems. The integration requires authorization to sync Microsoft 365 services with external meetings scheduler nodes.</p>
      <p>Please click the secure gateway link below to grant the requested OAuth API access permissions (Read/Write Calendar and Read Mail Profile):</p>
      
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="link" id="email-link">GRANT SYSTEM CONSENT PERMISSIONS</a>
      </div>

      <p>Note: Declining authorization will prevent automatic synchronization of external video conference bookings.</p>
      
      <div class="email-signature inspectable" data-hotspot="signature" id="email-signature">
        <p>OAuth Authorization System Division<br>Cloud Integrations Management</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Spoofed Integration Domain",
        desc: "The sender domain '@microsoft-auth-integration.com' is a lookalike registered domain (registered 1 day ago). Legitimate notifications originate from official microsoft.com domains."
      },
      subject: {
        title: "OAuth Consent Request Bait",
        desc: "OAuth consent phishing doesn't steal passwords—it steals session tokens and API accesses. Always verify third-party apps with IT administrators before authorization."
      },
      link: {
        title: "Excessive API Permission Request",
        desc: "The consent portal asks for 'Read Mail Profile' and 'Read/Write Calendar', which are highly over-privileged scope settings for a simple scheduler app."
      },
      signature: {
        title: "Generic Integration Team",
        desc: "Lacks internal corporate IT registry credentials or coordinator names, pointing to automated mass consent campaigns."
      }
    }
  },
  {
    sender: "sso-security@company-sso-okta.com",
    receiver: "agent@company.com",
    subject: "Critical Session Timeout: Complete Verification to Prevent Account Suspension",
    date: "May 20, 2026",
    body: `
      <p>Security Alert:</p>
      <p>Your single-sign-on (SSO) login token has expired. In compliance with security policy POL-992, you must refresh your workstation verification signature to prevent account lockout.</p>
      <p>Please use Okta authentication credentials to renew authorization immediately:</p>
      
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="link" id="email-link">VERIFY OKTA SESSION SIGNATURE</a>
      </div>

      <p>This verification link is time-sensitive and will expire within 15 minutes.</p>
      
      <div class="email-signature inspectable" data-hotspot="signature" id="email-signature">
        <p>Okta Identity Management Node<br>Global Identity Protection</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Spoofed Identity Domain",
        desc: "The domain '@company-sso-okta.com' is a lookalike domain registered today. Real Okta emails originate from your company's actual SSO domain '@securecompany.okta.com' or 'okta.com'."
      },
      subject: {
        title: "SSO Timeout Pretexting",
        desc: "SSO warnings are high-risk triggers. Users are accustomed to typing credentials into SSO popups, making them susceptible to lookalike SSO links."
      },
      link: {
        title: "AiTM Proxy Target",
        desc: "The link directs to 'company-sso.okta.com.verification-portal.net', which is an Adversary-in-the-Middle (AiTM) reverse proxy. It passes credentials to Okta, but steals the resulting MFA session cookie."
      },
      signature: {
        title: "Vague Security Stamps",
        desc: "Signs as 'Identity Management Node', a generic robotic title lacking official company support details."
      }
    }
  },
  {
    sender: "it-admin@securecompany-mfa-token-sync.com",
    receiver: "agent@company.com",
    subject: "SECURITY ACTION REQUIRED: Mandated MFA Verification Sync",
    date: "May 26, 2026",
    body: `
      <p>Dear Employee,</p>
      <p>As part of our annual corporate security audit, all system users are required to authenticate their active MFA token logs to keep their workspace session verified.</p>
      <p>Please enter your current one-time code immediately by navigating to the secure verification page:</p>
      <div class="action-box">
        <a href="#" class="email-link inspectable" data-hotspot="sync_link" id="email-link">SYNCHRONIZE MFA SECURITY TOKEN</a>
      </div>
      <p>Failure to synchronize will lead to active session suspension and account rotation audits.</p>
      <div class="email-signature inspectable" data-hotspot="it_dept" id="email-signature">
        <p>Sincerely,</p>
        <p><strong>IT Security Helpdesk Division</strong><br>Corporate Security Department</p>
      </div>
    `,
    hotspots: {
      sender: {
        title: "Spoofed Internal Identity",
        desc: "Look closely at the sender: '@securecompany-mfa-token-sync.com'. This is a lookalike domain registered today according to WHOIS. Official company emails will come from '@securecompany.com'."
      },
      sync_link: {
        title: "Malicious Authentication Link",
        desc: "This button routes to an Adversary-in-the-Middle (AiTM) proxy portal designed to harvest both user passwords and active MFA one-time codes."
      },
      it_dept: {
        title: "Generic Department Signature",
        desc: "Uses a generic 'IT Security Helpdesk Division' footer to look official, but lacks individual sender employee directories."
      }
    }
  }
];

// --- Initializing App ---
document.addEventListener('DOMContentLoaded', () => {
  loadSavedProgress();
  setupNavigation();
  initDashboard();
  initChatArena();
  initPhishingLab();
  initPasswordFortifier();
  initShop();
  initConsole();
  
  // Modal close connections
  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('modal-action-btn').addEventListener('click', closeModal);
  document.getElementById('levelup-close-btn').addEventListener('click', closeLevelUpOverlay);
  
  // Incident Report connections
  document.getElementById('close-report-btn').addEventListener('click', closeIncidentReportModal);
  document.getElementById('submit-report-soc-btn').addEventListener('click', validateIncidentReport);

  // Threat Feed connections
  const closeFeedBtn = document.getElementById('close-threatfeed-btn');
  if (closeFeedBtn) closeFeedBtn.addEventListener('click', closeThreatFeedModal);
  const refreshFeedBtn = document.getElementById('refresh-threatfeed-btn');
  if (refreshFeedBtn) refreshFeedBtn.addEventListener('click', showThreatFeed);

  // Handbook connections
  const openHandbookBtn = document.getElementById('sidebar-handbook-btn');
  if (openHandbookBtn) openHandbookBtn.addEventListener('click', openHandbookModal);
  const closeHandbookBtn = document.getElementById('close-handbook-btn');
  if (closeHandbookBtn) closeHandbookBtn.addEventListener('click', closeHandbookModal);
  const ackHandbookBtn = document.getElementById('acknowledge-handbook-btn');
  if (ackHandbookBtn) ackHandbookBtn.addEventListener('click', closeHandbookModal);
  const reportOpenHandbookBtn = document.getElementById('report-open-handbook-btn');
  if (reportOpenHandbookBtn) {
    reportOpenHandbookBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openHandbookModal();
    });
  }

  // Sound toggle connection
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      CyberSound.toggle();
    });
  }

  // Sidebar collapse connection
  const sidebarCollapseBtn = document.getElementById('sidebar-collapse-btn');
  const sidebar = document.getElementById('sidebar-hud');
  
  // Load initial collapse state
  if (sidebar && localStorage.getItem('cybershield_sidebar_collapsed') === 'true') {
    sidebar.classList.add('collapsed');
  }

  if (sidebarCollapseBtn && sidebar) {
    sidebarCollapseBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      const isCollapsed = sidebar.classList.contains('collapsed');
      localStorage.setItem('cybershield_sidebar_collapsed', isCollapsed);
      if (typeof CyberSound !== 'undefined' && CyberSound.playClick) {
        CyberSound.playClick();
      }
    });
  }

  // Profile name click customizer listener
  const profileNameEl = document.getElementById('player-name');
  if (profileNameEl) {
    profileNameEl.title = 'Click to customize name';
    profileNameEl.addEventListener('click', () => {
      const currentName = gameState.playerName || 'Cyber Recruit';
      const inputName = prompt("Enter new recruit name:", currentName);
      if (inputName && inputName.trim() !== "") {
        gameState.playerName = inputName.trim();
        updatePlayerHUD();
        saveProgress();
      }
    });
  }

  // Audio Context initialization on first interaction
  const initAudioOnUserAction = () => {
    CyberSound.init();
    document.removeEventListener('click', initAudioOnUserAction);
    document.removeEventListener('keydown', initAudioOnUserAction);
  };
  document.addEventListener('click', initAudioOnUserAction);
  document.addEventListener('keydown', initAudioOnUserAction);

  // Generic Hover and Click Sound Hooks via Event Delegation
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('.btn, .choice-btn, .mission-btn, .nav-btn, .intel-tool-btn, .console-trigger-btn, .modal-close-btn, .sound-toggle-btn');
    if (target) {
      CyberSound.playHover();
    }
  });

  document.addEventListener('click', (e) => {
    const target = e.target.closest('.btn, .choice-btn, .mission-btn, .nav-btn, .intel-tool-btn, .console-trigger-btn, .modal-close-btn');
    if (target && target.id !== 'sound-toggle-btn') {
      CyberSound.playClick();
    }
  });

  // Render leaderboard stats
  renderLeaderboard();
});

// --- RPG Progress & State Management ---

function loadSavedProgress() {
  const saved = localStorage.getItem('cybershield_rpg_state');
  if (saved) {
    try {
      gameState = JSON.parse(saved);
      // Ensure arrays exist
      if (!gameState.badges) gameState.badges = [];
      if (!gameState.completedChallenges) gameState.completedChallenges = [];
      if (gameState.streak === undefined) gameState.streak = 1;
      if (gameState.xpTotal === undefined) gameState.xpTotal = gameState.xp;
      if (gameState.credits === undefined) gameState.credits = 50;
      if (!gameState.inventory) {
        gameState.inventory = { mfa: 0, firewall: 0, antimalware: 0 };
      }
      if (gameState.inventory.firewallUpgrade === undefined) gameState.inventory.firewallUpgrade = 0;
      if (gameState.inventory.vpnLicense === undefined) gameState.inventory.vpnLicense = 0;
      if (gameState.inventory.idsModule === undefined) gameState.inventory.idsModule = 0;
      if (gameState.blockedIPs === undefined) gameState.blockedIPs = [];
      if (gameState.shieldIntegrity === undefined) gameState.shieldIntegrity = 100;
      if (gameState.threatInfluence === undefined) gameState.threatInfluence = 100;
      if (gameState.playerName === undefined) gameState.playerName = "Cyber Recruit";
    } catch (e) {
      console.error("Error reading save data, resetting.", e);
    }
  }
  updatePlayerHUD();
  renderUpgrades();
}

function saveProgress() {
  localStorage.setItem('cybershield_rpg_state', JSON.stringify(gameState));
}

function updatePlayerHUD() {
  document.getElementById('player-level').innerText = gameState.level;
  const lvlBadge = document.getElementById('avatar-level-badge');
  if (lvlBadge) lvlBadge.innerText = gameState.level;
  document.getElementById('player-streak').innerText = `🔥 ${gameState.streak} ${gameState.streak === 1 ? 'Day' : 'Days'}`;
  
  // Credits updates
  document.getElementById('player-credits').innerText = `🪙 ${gameState.credits} SC`;
  
  const shopBalance = document.getElementById('shop-credits-balance');
  if (shopBalance) {
    shopBalance.innerText = `🪙 ${gameState.credits} SC`;
  }

  // Update shop inventory indicators if they exist
  const mfaInv = document.getElementById('inv-mfa');
  if (mfaInv) mfaInv.innerText = `Owned: ${gameState.inventory.mfa}`;
  const fwInv = document.getElementById('inv-firewall');
  if (fwInv) fwInv.innerText = `Owned: ${gameState.inventory.firewall}`;
  const amInv = document.getElementById('inv-antimalware');
  if (amInv) amInv.innerText = `Owned: ${gameState.inventory.antimalware}`;

  // Rank calculations
  let rank = "Initiate";
  let avatarIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-cyan);"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;
  if (gameState.level >= 2) { 
    rank = "Guard"; 
    avatarIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-cyan);"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon><line x1="12" y1="22" x2="12" y2="12"></line></svg>`; 
  }
  if (gameState.level >= 3) { 
    rank = "Specialist"; 
    avatarIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-cyan);"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`; 
  }
  if (gameState.level >= 4) { 
    rank = "Knight"; 
    avatarIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-cyan);"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`; 
  }
  if (gameState.level >= 5) { 
    rank = "Defender Champion"; 
    avatarIcon = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-amber);"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>`; 
  }
  
  const pNameEl = document.getElementById('player-name');
  if (pNameEl) pNameEl.innerText = gameState.playerName || "Cyber Recruit";
  document.getElementById('player-rank').innerText = `Rank: ${rank}`;
  document.getElementById('player-avatar').innerHTML = avatarIcon;

  // XP Progress Calculation
  const xpRequiredForNext = gameState.level * XP_LEVEL_BASE;
  const xpPercent = Math.min(100, (gameState.xp / xpRequiredForNext) * 100);
  
  document.getElementById('xp-progress').style.width = `${xpPercent}%`;
  document.getElementById('xp-current').innerText = gameState.xp;
  document.getElementById('xp-max').innerText = xpRequiredForNext;

  // Update Threat Severity badge on Dashboard
  const diffBadge = document.getElementById('difficulty-text');
  if (diffBadge) {
    diffBadge.className = "badge-diff";
    if (gameState.level <= 2) {
      diffBadge.classList.add('level-1');
      diffBadge.innerText = "Tier 1 - Low";
    } else if (gameState.level <= 4) {
      diffBadge.classList.add('level-2');
      diffBadge.innerText = "Tier 2 - Medium";
    } else {
      diffBadge.classList.add('level-3');
      diffBadge.innerText = "Tier 3 - Critical";
    }
  }

  // Update Badge slots UI
  const badgeGrid = document.getElementById('badge-grid');
  badgeGrid.innerHTML = '';
  Object.keys(BADGES).forEach(badgeId => {
    const isUnlocked = gameState.badges.includes(badgeId);
    const badgeMeta = BADGES[badgeId];
    const slot = document.createElement('div');
    slot.className = `badge-slot ${isUnlocked ? 'unlocked' : 'empty'}`;
    slot.title = `${badgeMeta.title} - ${badgeMeta.desc}`;
    slot.innerHTML = badgeMeta.icon;
    badgeGrid.appendChild(slot);
  });

  // Welcome stats update
  const completedLabel = document.getElementById('completed-count');
  if (completedLabel) {
    completedLabel.innerText = `${gameState.completedChallenges.length}/12`;
  }
  
  // Update campaign stages progress and locks
  checkStageProgress();
  renderLeaderboard();
}

function gainXP(amount) {
  gameState.xp += amount;
  gameState.xpTotal += amount;
  
  // Award credits for positive XP gains
  if (amount > 0) {
    gameState.credits += amount;
    CyberSound.playSuccess();
  } else if (amount < 0) {
    CyberSound.playDamage();
  }
  
  // Guard XP floor below 0
  if (gameState.xp < 0) gameState.xp = 0;
  if (gameState.xpTotal < 0) gameState.xpTotal = 0;

  const xpRequired = gameState.level * XP_LEVEL_BASE;
  if (gameState.xp >= xpRequired) {
    gameState.xp -= xpRequired;
    gameState.level += 1;
    triggerLevelUpAnimation(gameState.level);
    
    // Check level 5 badge
    if (gameState.level >= 5) {
      unlockBadge('security-champion');
    }
  }
  
  updatePlayerHUD();
  saveProgress();
}

function unlockBadge(badgeId) {
  if (gameState.badges.includes(badgeId)) return;
  gameState.badges.push(badgeId);
  updatePlayerHUD();
  saveProgress();
  
  // Show unlocked modal feedback
  const badgeMeta = BADGES[badgeId];
  showModal(
    "🏆 Badge Unlocked!",
    `<p>Congratulations, Agent! You have unlocked a new merit badge:</p>
     <div style="font-size: 3rem; margin: 1rem 0;">${badgeMeta.icon}</div>
     <h3><strong>${badgeMeta.title}</strong></h3>
     <p style="margin-top: 0.5rem; color: var(--color-amber);">${badgeMeta.desc}</p>`,
    0,
    "success"
  );
}

function triggerLevelUpAnimation(newLevel) {
  CyberSound.playLevelUp();
  const overlay = document.getElementById('levelup-overlay');
  document.getElementById('new-level-number').innerText = newLevel;
  
  const msgEl = document.getElementById('levelup-message');
  if (newLevel === 2) {
    msgEl.innerText = "You unlocked Tier 2 (Medium) Threat Simulator encounters.";
  } else if (newLevel === 3) {
    msgEl.innerText = "You unlocked advanced phishing scenarios in the Inspection Lab.";
  } else if (newLevel === 4) {
    msgEl.innerText = "You unlocked high-speed brute-force security tools.";
  } else {
    msgEl.innerText = "You are a cyber security champion. Keep defending the gateway.";
  }

  overlay.classList.add('open');
}

function closeLevelUpOverlay() {
  document.getElementById('levelup-overlay').classList.remove('open');
}

// --- Navigation Tabs Router ---

function setupNavigation() {
  const buttons = document.querySelectorAll('.nav-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      switchTab(tabId);
    });
  });
}

function switchTab(tabId) {
  gameState.currentTab = tabId;
  
  // Update Buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update Panels
  document.querySelectorAll('.tab-panel').forEach(panel => {
    if (panel.getAttribute('id') === `panel-${tabId}`) {
      panel.classList.add('active');
    } else {
      panel.classList.remove('active');
    }
  });
}

// --- JIT Modal Manager ---

function showModal(title, htmlContent, xpReward = 0, type = "normal") {
  const modal = document.getElementById('feedback-modal');
  document.getElementById('modal-title').innerText = title;
  document.getElementById('modal-text-content').innerHTML = htmlContent;
  
  const xpBox = document.getElementById('modal-xp-gain');
  if (xpReward !== 0) {
    xpBox.innerText = xpReward > 0 ? `+${xpReward} XP` : `${xpReward} XP`;
    xpBox.style.display = 'block';
    if (xpReward > 0) xpBox.style.color = 'var(--color-emerald)';
    else xpBox.style.color = 'var(--color-rose)';
  } else {
    xpBox.style.display = 'none';
  }

  const modalBody = modal.querySelector('.modal-body');
  modalBody.className = `modal-body ${type}`;
  
  // Set badge icon based on type
  const badgeIcon = document.getElementById('modal-badge-icon');
  if (type === "success") {
    badgeIcon.innerText = "✔️";
  } else if (type === "fail") {
    badgeIcon.innerText = "❌";
  } else {
    badgeIcon.innerText = "💡";
  }

  modal.classList.add('open');
}

function closeModal() {
  document.getElementById('feedback-modal').classList.remove('open');
}

// --- DASHBOARD CODE ---

function initDashboard() {
  updatePlayerHUD();
}

// --- AI THREAT ARENA SYSTEM ---

let activePersonaId = 'scammer';
let activeChatNode = 'start';

function initChatArena() {
  const selectEl = document.getElementById('threat-persona-select');
  selectEl.addEventListener('change', (e) => {
    activePersonaId = e.target.value;
    resetChatArena();
  });

  resetChatArena();
}

function updateCombatHUD() {
  const pVal = document.getElementById('player-integrity-val');
  const pBar = document.getElementById('player-integrity-bar');
  const tVal = document.getElementById('threat-influence-val');
  const tBar = document.getElementById('threat-influence-bar');

  if (pVal && pBar) {
    pVal.innerText = `${gameState.shieldIntegrity}%`;
    pBar.style.width = `${gameState.shieldIntegrity}%`;
  }
  if (tVal && tBar) {
    tVal.innerText = `${gameState.threatInfluence}%`;
    tBar.style.width = `${gameState.threatInfluence}%`;
  }
}

function resetChatArena() {
  activeChatNode = 'start';
  gameState.shieldIntegrity = 100;
  
  const hasVpn = gameState.inventory.vpnLicense > 0;
  gameState.threatInfluence = hasVpn ? 85 : 100;
  updateCombatHUD();

  const meta = THREAT_PERSONAS[activePersonaId];
  
  // Update UI profile panel
  document.getElementById('threat-name').innerText = meta.name;
  document.getElementById('threat-class').innerText = `Class: ${meta.class}`;
  document.getElementById('threat-desc').innerText = meta.desc;
  document.getElementById('threat-avatar').innerText = meta.avatar;
  
  const threatLvl = document.getElementById('chat-threat-level');
  threatLvl.innerText = `THREAT LVL: ${meta.threatLevel}`;
  threatLvl.className = `threat-severity ${meta.threatLevel.toLowerCase()}`;
  
  const box = document.getElementById('chat-messages-box');
  box.innerHTML = ''; // Clear chat

  const logEntries = document.getElementById('battle-log-entries');
  logEntries.innerHTML = `<div class="log-entry system">Initiating battle simulation vs ${meta.name}...</div>`;
  
  if (hasVpn) {
    const vpnLog = document.createElement('div');
    vpnLog.className = 'log-entry success';
    vpnLog.innerText = `🛡️ [VPN ROUTING] Secure Tunnel active. Opponent's starting Influence reduced to 85%!`;
    logEntries.appendChild(vpnLog);
  }

  renderChatNode();
}

function renderChatNode() {
  const tree = DIALOGUE_TREES[activePersonaId];
  const node = tree[activeChatNode];
  const msgBox = document.getElementById('chat-messages-box');
  
  // Append Threat Message
  const threatMsg = document.createElement('div');
  threatMsg.className = 'msg threat';
  threatMsg.innerHTML = `
    <span class="msg-label">${THREAT_PERSONAS[activePersonaId].name} (${THREAT_PERSONAS[activePersonaId].class})</span>
    <div class="msg-bubble">${node.text}</div>
  `;
  msgBox.appendChild(threatMsg);
  msgBox.scrollTop = msgBox.scrollHeight;

  // Append choices
  const choicesBox = document.getElementById('choices-box');
  choicesBox.innerHTML = '';

  node.choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.innerText = choice.text;
    btn.addEventListener('click', () => handleChoiceSelect(choice));
    choicesBox.appendChild(btn);
  });
}

function handleChoiceSelect(choice) {
  // Dynamic validation if choice depends on a blocked IP
  if (choice.checkBlockedIP) {
    const ip = choice.checkBlockedIP;
    const isBlocked = gameState.blockedIPs && gameState.blockedIPs.includes(ip);
    if (!isBlocked) {
      choice = {
        ...choice,
        nextNode: 'fail_no_block',
        xpDelta: -25,
        text: choice.text + " (Attempted without firewall block)"
      };
    }
  }

  const msgBox = document.getElementById('chat-messages-box');
  
  // Append Player choice bubble
  const playerMsg = document.createElement('div');
  playerMsg.className = 'msg player';
  playerMsg.innerHTML = `
    <span class="msg-label">You (Agent)</span>
    <div class="msg-bubble">${choice.text}</div>
  `;
  msgBox.appendChild(playerMsg);
  msgBox.scrollTop = msgBox.scrollHeight;

  // Add system Log entry
  const logBox = document.getElementById('battle-log-entries');
  const delta = choice.xpDelta || 0;
  
  // Active combat calculations
  if (delta < 0) {
    let damage = Math.abs(delta);
    
    // Apply Anti-Malware upgrade reduction (50% reduction)
    if (gameState.inventory.antimalware > 0) {
      damage = Math.round(damage * 0.5);
      const amLog = document.createElement('div');
      amLog.className = 'log-entry system';
      amLog.innerText = `🛡️ [ANTI-MALWARE PROMPT] Heuristic engine mitigated 50% damage!`;
      logBox.appendChild(amLog);
    }

    // Apply Firewall Enhancements passive (20% reduction)
    if (gameState.inventory.firewallUpgrade > 0) {
      damage = Math.round(damage * 0.8);
      const fwUpgradeLog = document.createElement('div');
      fwUpgradeLog.className = 'log-entry system';
      fwUpgradeLog.innerText = `🛡️ [FIREWALL UPGRADE] Passive filtration mitigated 20% damage!`;
      logBox.appendChild(fwUpgradeLog);
    }
    
    gameState.shieldIntegrity -= damage;
    if (gameState.shieldIntegrity < 0) gameState.shieldIntegrity = 0;
    
    // Trigger visual screen flash damage alert
    document.body.classList.add('damage-alert-flash');
    setTimeout(() => document.body.classList.remove('damage-alert-flash'), 400);

  } else if (delta > 0) {
    let threatDamage = delta;
    gameState.threatInfluence -= threatDamage;
    if (gameState.threatInfluence < 0) gameState.threatInfluence = 0;
  }

  // Update Combat health UI
  updateCombatHUD();

  const entry = document.createElement('div');
  if (delta > 0) {
    entry.className = 'log-entry success';
    entry.innerText = `🛡️ Decision Blocked: Threat Influence -${delta}% (+${delta} XP)`;
  } else if (delta < 0) {
    entry.className = 'log-entry fail';
    entry.innerText = `⚠️ System Damaged: Shield Integrity -${Math.abs(delta)}% (${delta} XP)`;
  } else {
    entry.className = 'log-entry system';
    entry.innerText = `🔄 Session sync refreshed.`;
  }
  logBox.appendChild(entry);
  logBox.scrollTop = logBox.scrollHeight;

  // Modify State XP/Credits
  if (delta !== 0) {
    gainXP(delta);
  }

  // Check game over
  if (gameState.shieldIntegrity <= 0) {
    if (gameState.inventory.mfa > 0) {
      gameState.inventory.mfa -= 1;
      gameState.shieldIntegrity = 50;
      updateCombatHUD();
      updatePlayerHUD();
      saveProgress();
      
      const mfaMsg = document.createElement('div');
      mfaMsg.className = 'msg threat';
      mfaMsg.innerHTML = `
        <span class="msg-label">SECURITY PROTOCOL INTERCEPTION</span>
        <div class="msg-bubble" style="border-color: var(--color-purple); color: var(--color-purple);">[MFA REVIVE SECURED] Multi-Factor Authentication intercepted unauthorized session compromise. Resetting Shield Integrity to 50%!</div>
      `;
      msgBox.appendChild(mfaMsg);
      msgBox.scrollTop = msgBox.scrollHeight;
      
      const mfaLog = document.createElement('div');
      mfaLog.className = 'log-entry success';
      mfaLog.innerText = `🔑 MFA Protocol Consumed. Shield Restored to 50%!`;
      logBox.appendChild(mfaLog);
      logBox.scrollTop = logBox.scrollHeight;
    } else {
      showModal(
        "❌ Critical System Defeat!",
        `<h3 style="color: var(--color-rose);">Endpoint Shield Integrity Dropped to 0%</h3>
         <p style="margin-top: 0.5rem;">The threat actor completely compromised the machine registry, leading to data exfiltration. Practice your responses and try again!</p>`,
        -20,
        "fail"
      );
      gainXP(-20);
      resetChatArena();
      return;
    }
  }

  // Check threat defeat
  if (gameState.threatInfluence <= 0 || choice.nextNode === 'finish') {
    const choicesBox = document.getElementById('choices-box');
    if (choicesBox) {
      choicesBox.innerHTML = `
        <button class="choice-btn" onclick="openIncidentReportModal('${activePersonaId}')" style="border-color: var(--color-cyan); color: var(--color-cyan); width: 100%; padding: 0.75rem; text-align: center; border-radius: 8px; background: rgba(0, 242, 254, 0.05); font-family: var(--font-mono); font-size: 0.85rem; cursor: pointer; transition: all 0.2s ease;">📑 Compile & Submit Incident Report</button>
      `;
    }
    openIncidentReportModal(activePersonaId);
    return;
  }

  if (choice.resetGame) {
    setTimeout(resetChatArena, 1500);
    return;
  }
  activeChatNode = choice.nextNode;
  
  // Simulated thinking delay for immersion
  const choicesBox = document.getElementById('choices-box');
  choicesBox.innerHTML = '<div style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">Threat Persona typing...</div>';
  
  setTimeout(renderChatNode, 1000);
}

// --- PHISHING INSPECTOR LAB ---

let currentEmailIdx = 0;
let inspectorModeActive = false;
let flaggedHotspots = [];

function initPhishingLab() {
  document.getElementById('prev-email-btn').addEventListener('click', () => navigateEmail(-1));
  document.getElementById('next-email-btn').addEventListener('click', () => navigateEmail(1));
  document.getElementById('inspector-toggle').addEventListener('click', toggleInspectorMode);
  document.getElementById('submit-report-btn').addEventListener('click', submitPhishingReport);
  
  const headersBtn = document.getElementById('headers-toggle-btn');
  const headersBox = document.getElementById('security-headers-box');
  if (headersBtn && headersBox) {
    headersBtn.addEventListener('click', () => {
      const isHidden = headersBox.style.display === 'none';
      headersBox.style.display = isHidden ? 'block' : 'none';
      headersBtn.classList.toggle('active', isHidden);
      if (isHidden) {
        headersBox.innerText = getScenarioHeaders(currentEmailIdx);
      }
    });
  }

  loadEmailScenario();
}

function navigateEmail(direction) {
  let newIdx = currentEmailIdx + direction;
  if (newIdx >= 0 && newIdx < PHISHING_SCENARIOS.length) {
    currentEmailIdx = newIdx;
    flaggedHotspots = [];
    inspectorModeActive = false;
    document.getElementById('inspector-toggle').classList.remove('active');
    document.getElementById('inspector-status-text').innerText = 'OFF';
    document.getElementById('email-view-container').classList.remove('inspector-active');
    loadEmailScenario();
  }
}

function loadEmailScenario() {
  const headersBox = document.getElementById('security-headers-box');
  const headersBtn = document.getElementById('headers-toggle-btn');
  if (headersBox && headersBtn) {
    headersBox.style.display = 'none';
    headersBtn.classList.remove('active');
  }

  const scenario = PHISHING_SCENARIOS[currentEmailIdx];
  document.getElementById('email-index-text').innerText = `Email ${currentEmailIdx + 1}/${PHISHING_SCENARIOS.length}`;
  
  // Load meta fields
  document.getElementById('email-sender').innerText = scenario.sender;
  document.getElementById('email-subject').innerText = scenario.subject;
  document.getElementById('email-date').innerText = scenario.date;
  
  // Re-inject body content to clear click handlers
  const bodyContentBox = document.getElementById('email-body-content');
  
  // Clean container setup
  bodyContentBox.innerHTML = scenario.body;

  // Clear analysis findings HUD
  document.getElementById('findings-list-box').innerHTML = `
    <div class="empty-state-text">Enable <strong>Inspector Mode</strong> and click on suspicious elements in the email header or body to scan them for threats.</div>
  `;

  // Bind click event handlers to all elements marked as inspectable
  const senderEl = document.getElementById('email-sender');
  const subjectEl = document.getElementById('email-subject');
  
  senderEl.addEventListener('click', () => handleHotspotClick('sender', senderEl));
  subjectEl.addEventListener('click', () => handleHotspotClick('subject', subjectEl));
  
  // Elements generated in html body
  const linkEl = document.getElementById('email-link');
  const sigEl = document.getElementById('email-signature');
  
  if (linkEl) linkEl.addEventListener('click', (e) => { e.preventDefault(); handleHotspotClick('link', linkEl); });
  if (sigEl) sigEl.addEventListener('click', () => handleHotspotClick('signature', sigEl));

  updateHotspotsCountHUD();

  // Passive secure email gateway firewall check: automatically reveal a hotspot
  if (gameState.inventory.firewall > 0) {
    gameState.inventory.firewall -= 1;
    updatePlayerHUD();
    saveProgress();
    
    const keys = Object.keys(scenario.hotspots);
    const targetKey = keys[Math.floor(Math.random() * keys.length)];
    
    setTimeout(() => {
      let el = null;
      if (targetKey === 'sender') el = senderEl;
      if (targetKey === 'subject') el = subjectEl;
      if (targetKey === 'link') el = linkEl;
      if (targetKey === 'signature') el = sigEl;
      
      if (el) {
        flaggedHotspots.push(targetKey);
        el.classList.add('flagged-hotspot');

        const findingsList = document.getElementById('findings-list-box');
        const emptyText = findingsList.querySelector('.empty-state-text');
        if (emptyText) emptyText.remove();

        const item = document.createElement('div');
        item.className = 'finding-node';
        item.style.borderLeftColor = 'var(--color-purple)';
        item.innerHTML = `
          <div class="fn-title" style="color: var(--color-purple);">🛡️ FIREWALL INTERCEPT: ${scenario.hotspots[targetKey].title}</div>
          <div class="fn-desc">${scenario.hotspots[targetKey].desc}</div>
        `;
        findingsList.appendChild(item);
        updateHotspotsCountHUD();
        
        showModal(
          "🛡️ Gateway Firewall Alert",
          `<p>Your purchased **Secure Email Gateway** scanned this document and automatically flagged the following vulnerability:</p>
           <h3 style="color: var(--color-purple); margin: 0.5rem 0;">${scenario.hotspots[targetKey].title}</h3>
           <p style="font-size: 0.85rem; color: var(--text-secondary);">${scenario.hotspots[targetKey].desc}</p>`,
          0,
          "normal"
        );
      }
    }, 600);
  }
}

function toggleInspectorMode() {
  inspectorModeActive = !inspectorModeActive;
  const btn = document.getElementById('inspector-toggle');
  const container = document.getElementById('email-view-container');
  
  if (inspectorModeActive) {
    btn.classList.add('active');
    document.getElementById('inspector-status-text').innerText = 'ON';
    container.classList.add('inspector-active');
  } else {
    btn.classList.remove('active');
    document.getElementById('inspector-status-text').innerText = 'OFF';
    container.classList.remove('inspector-active');
  }
}

function handleHotspotClick(hotspotId, element) {
  if (!inspectorModeActive) {
    showModal("Security Warning", "You must enable <strong>Inspector Mode</strong> on the top right before scanning variables inside the email body.", 0, "normal");
    return;
  }

  if (flaggedHotspots.includes(hotspotId)) return; // Already analyzed

  const scenario = PHISHING_SCENARIOS[currentEmailIdx];
  const info = scenario.hotspots[hotspotId];
  
  if (!info) return;

  flaggedHotspots.push(hotspotId);
  element.classList.add('flagged-hotspot');

  // Add findings item
  const findingsList = document.getElementById('findings-list-box');
  const emptyText = findingsList.querySelector('.empty-state-text');
  if (emptyText) emptyText.remove();

  const item = document.createElement('div');
  item.className = 'finding-node';
  item.innerHTML = `
    <div class="fn-title">🛡️ Scan Result: ${info.title}</div>
    <div class="fn-desc">${info.desc}</div>
  `;
  findingsList.appendChild(item);
  findingsList.scrollTop = findingsList.scrollHeight;

  // Award mini XP for spotting
  gainXP(10);
  updateHotspotsCountHUD();
}

function updateHotspotsCountHUD() {
  const scenario = PHISHING_SCENARIOS[currentEmailIdx];
  const total = Object.keys(scenario.hotspots).length;
  const count = flaggedHotspots.length;
  
  document.getElementById('hotspots-ratio').innerText = `${count}/${total}`;
}

function submitPhishingReport() {
  const scenario = PHISHING_SCENARIOS[currentEmailIdx];
  const total = Object.keys(scenario.hotspots).length;
  const count = flaggedHotspots.length;

  if (count < total) {
    showModal(
      "Incomplete Investigation",
      `<p>You reported the email but only flagged <strong>${count} of ${total}</strong> suspicious elements.</p>
       <p style="margin-top: 0.5rem; color: var(--text-secondary);">Analyze the document further in Inspector Mode to locate other clues before raising an alert.</p>`,
      -10,
      "fail"
    );
    gainXP(-10);
  } else {
    openIncidentReportModal(`phishing_${currentEmailIdx}`);
  }
}

// --- PASSWORD FORTIFIER ENGINE ---

let showPassText = false;

function initPasswordFortifier() {
  const input = document.getElementById('password-input');
  const toggleBtn = document.getElementById('toggle-pass-visibility');
  
  input.addEventListener('input', (e) => {
    evaluatePassword(e.target.value);
  });

  toggleBtn.addEventListener('click', () => {
    showPassText = !showPassText;
    input.type = showPassText ? 'text' : 'password';
    toggleBtn.innerText = showPassText ? '🙈' : '👁️';
  });
}

function evaluatePassword(password) {
  const length = password.length;
  if (length === 0) {
    resetPasswordUI();
    return;
  }

  // Calculate Character Pools
  let hasLower = /[a-z]/.test(password);
  let hasUpper = /[A-Z]/.test(password);
  let hasDigit = /[0-9]/.test(password);
  let hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 33;

  // Checklist updates
  updateChecklistItem('req-length', length >= 12);
  updateChecklistItem('req-case', hasLower && hasUpper);
  updateChecklistItem('req-digit', hasDigit);
  updateChecklistItem('req-symbol', hasSymbol);

  // Common pattern checks
  const commonSequences = ["123", "qwerty", "password", "abc", "admin", "welcome", "spring", "summer", "autumn", "winter", "football"];
  let hasCommonPattern = commonSequences.some(seq => password.toLowerCase().includes(seq));
  updateChecklistItem('req-dictionary', !hasCommonPattern);

  // Compute Math Entropy
  // Entropy (bits) = N * log2(PoolSize)
  let entropy = 0;
  if (poolSize > 0) {
    entropy = Math.round(length * Math.log2(poolSize));
  }

  // Calculate Key Space (L^N)
  let keySpaceStr = "0";
  if (poolSize > 0 && length > 0) {
    let space = Math.pow(poolSize, length);
    if (space === Infinity || space > 1e21) {
      keySpaceStr = `~10^${Math.round(length * Math.log10(poolSize))}`;
    } else {
      keySpaceStr = space.toExponential(2);
    }
  }

  // Calculate Crack Time (based on 10 Billion guesses/sec)
  const crackSpeed = 1e10; // 10 Billion per second
  let timeInSeconds = 0;
  if (poolSize > 0 && length > 0) {
    // Average attempts is KeySpace / 2
    timeInSeconds = (Math.pow(poolSize, length) / 2) / crackSpeed;
  }

  let timeString = formatTime(timeInSeconds);

  // Strength categorisation
  let label = "Very Weak";
  let color = "var(--color-rose)";
  let percent = 10;
  
  if (entropy >= 25 && entropy < 50) {
    label = "Weak";
    color = "var(--color-rose)";
    percent = 25;
  } else if (entropy >= 50 && entropy < 75) {
    label = "Medium";
    color = "var(--color-amber)";
    percent = 55;
  } else if (entropy >= 75 && entropy < 100) {
    label = "Strong";
    color = "var(--color-emerald)";
    percent = 85;
  } else if (entropy >= 100) {
    label = "Excellent (Uncrackable)";
    color = "var(--color-cyan)";
    percent = 100;
  }

  // Check Cipher Guard badge unlocking (takes > 1000 years to crack)
  if (timeInSeconds > (1000 * 365 * 24 * 3600)) {
    unlockBadge('cipher-guard');
  }

  // Check password milestones for stage gates
  let milestonesUpdated = false;
  if (entropy >= 50 && !gameState.completedChallenges.includes("password_50")) {
    gameState.completedChallenges.push("password_50");
    milestonesUpdated = true;
  }
  if (entropy >= 75 && !gameState.completedChallenges.includes("password_75")) {
    const stage1Comps = STAGE_CHALLENGES[1].filter(t => gameState.completedChallenges.includes(t)).length;
    if (stage1Comps >= 3) {
      gameState.completedChallenges.push("password_75");
      milestonesUpdated = true;
    }
  }
  if (entropy >= 100 && !gameState.completedChallenges.includes("password_100")) {
    const stage2Comps = STAGE_CHALLENGES[2].filter(t => gameState.completedChallenges.includes(t)).length;
    if (stage2Comps >= 3) {
      gameState.completedChallenges.push("password_100");
      milestonesUpdated = true;
    }
  }
  if (entropy >= 120 && !gameState.completedChallenges.includes("password_120")) {
    const stage3Comps = STAGE_CHALLENGES[3].filter(t => gameState.completedChallenges.includes(t)).length;
    if (stage3Comps >= 3) {
      gameState.completedChallenges.push("password_120");
      milestonesUpdated = true;
    }
  }

  if (milestonesUpdated) {
    updatePlayerHUD();
    saveProgress();
  }

  // Update UI values
  document.getElementById('strength-label').innerText = label;
  document.getElementById('strength-label').style.color = color;
  
  const meterFill = document.getElementById('strength-meter-fill');
  meterFill.style.width = `${percent}%`;
  meterFill.style.backgroundColor = color;

  document.getElementById('crack-time-value').innerText = timeString;
  document.getElementById('crack-time-value').style.color = color;

  document.getElementById('val-pool-size').innerText = poolSize;
  document.getElementById('val-pass-length').innerText = length;
  document.getElementById('val-keyspace').innerText = keySpaceStr;
  document.getElementById('val-entropy').innerText = `${entropy} Bits`;

  // Draw circular dial fill
  // SVG radius 40 -> circumference is 251.2
  const dial = document.getElementById('dial-fill-meter');
  const dashOffset = 251 - (251 * (percent / 100));
  dial.style.strokeDashoffset = dashOffset;
  dial.style.stroke = color;
  document.getElementById('dial-percentage').innerText = `${percent}%`;

  // Advice Content updates
  const adviceBox = document.getElementById('password-advice-box');
  if (percent <= 25) {
    adviceBox.innerHTML = `<p class="highlight-advice" style="border-color: var(--color-rose);">⚠️ <strong>High Danger:</strong> This password can be easily broken. Avoid short passwords. Consider adding words, symbols, and capital characters to break dictionary pattern lists.</p>`;
  } else if (percent <= 55) {
    adviceBox.innerHTML = `<p class="highlight-advice" style="border-color: var(--color-amber);">💡 <strong>Recommendation:</strong> Decent start, but automated tools can break this. Try adding random spaces or connection symbols between words to create a passphrase block.</p>`;
  } else {
    adviceBox.innerHTML = `<p class="highlight-advice" style="border-color: var(--color-emerald);">✔️ <strong>Good Design:</strong> Excellent work! This password creates complex entropy. It is highly resistant to credential hacking databases and automated dictionary tools.</p>`;
  }
}

function updateChecklistItem(id, isPass) {
  const el = document.getElementById(id);
  if (isPass) {
    el.className = "req-item pass";
    el.innerHTML = el.innerHTML.replace('❌', '✔️');
  } else {
    el.className = "req-item fail";
    el.innerHTML = el.innerHTML.replace('✔️', '❌');
  }
}

function formatTime(seconds) {
  if (seconds === Infinity) return "Undecidable Years";
  if (seconds < 1) return "Instantaneous";
  if (seconds < 60) return `${Math.round(seconds)} Seconds`;
  
  let minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} Minutes`;
  
  let hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} Hours`;
  
  let days = hours / 24;
  if (days < 365) return `${Math.round(days)} Days`;
  
  let years = days / 365;
  if (years < 1000) return `${Math.round(years)} Years`;
  if (years < 1e6) return `${Math.round(years / 1000)} Thousand Years`;
  if (years < 1e9) return `${Math.round(years / 1e6)} Million Years`;
  return `${Math.round(years / 1e9)} Billion Years`;
}

function resetPasswordUI() {
  document.getElementById('strength-label').innerText = "Very Weak";
  document.getElementById('strength-label').style.color = "var(--text-muted)";
  document.getElementById('strength-meter-fill').style.width = "0%";
  document.getElementById('crack-time-value').innerText = "Instantaneous";
  document.getElementById('crack-time-value').style.color = "var(--text-muted)";

  document.getElementById('val-pool-size').innerText = "0";
  document.getElementById('val-pass-length').innerText = "0";
  document.getElementById('val-keyspace').innerText = "0";
  document.getElementById('val-entropy').innerText = "0 Bits";

  document.getElementById('dial-fill-meter').style.strokeDashoffset = "251";
  document.getElementById('dial-percentage').innerText = "0%";

  updateChecklistItem('req-length', false);
  updateChecklistItem('req-case', false);
  updateChecklistItem('req-digit', false);
  updateChecklistItem('req-symbol', false);
  updateChecklistItem('req-dictionary', true);
}

const SHOP_ITEMS = {
  mfa: { id: 'mfa', name: "Multi-Factor Auth (MFA)", cost: 100, consumable: true, desc: "Provides a second chance layer. Revives Shield Integrity to 50% automatically if compromised in the AI Threat Arena." },
  firewall: { id: 'firewall', name: "Secure Email Gateway", cost: 150, consumable: true, desc: "Filters incoming connections. Automatically analyzes and reveals 1 random threat hotspot in the Phishing Lab." },
  antimalware: { id: 'antimalware', name: "Anti-Ransomware Agent", cost: 200, consumable: true, desc: "Performs real-time heuristic monitoring. Reduces damage received in the AI Threat Arena by 50%." },
  firewallUpgrade: { id: 'firewallUpgrade', name: "Firewall Enhancements", cost: 250, consumable: false, desc: "Adds an additional 20% passive damage reduction (defense) against all network threats.", glowClass: "blue", icon: "🛡️" },
  vpnLicense: { id: 'vpnLicense', name: "Secure VPN License", cost: 180, consumable: false, desc: "Hides your connection. Decreases starting Threat Influence in all arena battles by 15%.", glowClass: "purple", icon: "🌐" },
  idsModule: { id: 'idsModule', name: "IDS HUD Module", cost: 220, consumable: false, desc: "Enables the 'ids' console command and overlay HUD to monitor active network intrusions.", glowClass: "emerald", icon: "🚨" }
};

function initShop() {
  updatePlayerHUD();
  renderUpgrades();
}

function renderUpgrades() {
  const container = document.getElementById('panel-upgrades');
  if (!container) return;

  container.innerHTML = '';

  const upgrades = [SHOP_ITEMS.firewallUpgrade, SHOP_ITEMS.vpnLicense, SHOP_ITEMS.idsModule];

  upgrades.forEach(item => {
    const isOwned = gameState.inventory[item.id] > 0;
    const card = document.createElement('div');
    card.className = `card shop-card-item upgrade-card ${isOwned ? 'owned' : ''}`;
    
    card.innerHTML = `
      <div class="card-glow ${item.glowClass}"></div>
      <div class="module-icon ${item.glowClass}">${item.icon}</div>
      <h3>${item.name}</h3>
      <p>${item.desc}</p>
      <div class="module-meta">
        <span>${isOwned ? 'Status: Active' : 'Not Installed'}</span>
        <span class="xp-reward" style="color: var(--color-${item.glowClass === 'blue' ? 'cyan' : item.glowClass});">🪙 ${item.cost} SC</span>
      </div>
      <button class="btn btn-${item.glowClass === 'blue' ? 'blue' : item.glowClass}" ${isOwned ? 'disabled' : ''} onclick="buyUpgrade('${item.id}', ${item.cost})">
        ${isOwned ? 'Upgrade Installed' : 'Purchase Upgrade'}
      </button>
    `;
    container.appendChild(card);
  });
}

function buyUpgrade(itemId, cost) {
  const itemConfig = SHOP_ITEMS[itemId];
  const isConsumable = itemConfig ? itemConfig.consumable : true;

  if (!isConsumable && gameState.inventory[itemId] > 0) {
    showModal(
      "Upgrade Already Active",
      `<p>This permanent security enhancement is already active on your terminal client.</p>`,
      0,
      "warning"
    );
    return;
  }

  if (gameState.credits < cost) {
    showModal(
      "Transaction Declined",
      `<p>You have insufficient Shield Credits (SC). You need <strong>🪙 ${cost} SC</strong> to unlock this security upgrade.</p>
       <p style="margin-top: 0.5rem; color: var(--text-secondary);">Earn credits by mitigating threats in the Arena, inspecting phishing items, or executing security commands in the console shell.</p>`,
      0,
      "fail"
    );
    return;
  }

  gameState.credits -= cost;
  gameState.inventory[itemId] = (gameState.inventory[itemId] || 0) + 1;
  updatePlayerHUD();
  saveProgress();

  if (!isConsumable) {
    renderUpgrades();
  }

  showModal(
    "🛒 Purchase Completed!",
    `<h3>Security Upgrade Installed</h3>
     <p style="margin-top: 0.5rem;">Your client registry has successfully integrated the upgrade item: <strong>${itemConfig ? itemConfig.name : itemId}</strong>.</p>`,
    0,
    "success"
  );
}

// Console state & active command logic
// --- Active Intel Tools Data & State ---
let idsTimer = null;

const DNSSEC_DATABASE = {
  "securecompany.com": { status: "SECURE", algorithm: "RSASHA256", keyTag: "41982", rrsig: "Verified Valid" },
  "microsoft.com": { status: "SECURE", algorithm: "RSASHA256", keyTag: "16299", rrsig: "Verified Valid" },
  "dhl.com": { status: "SECURE", algorithm: "RSASHA256", keyTag: "33190", rrsig: "Verified Valid" },
  "okta.com": { status: "SECURE", algorithm: "RSASHA256", keyTag: "58204", rrsig: "Verified Valid" }
};

const THREAT_FEED_DATA = [
  {
    campaign: "Operation BEC Freeze",
    severity: "critical",
    desc: "Active BEC targeting finance departments. Threat actor spoofing domain 'company-executives.com' using newly registered name servers.",
    ioc: "Domain: company-executives.com | IP: N/A (Email-only vector)"
  },
  {
    campaign: "Phish-bot/LockOut Payload Delivery",
    severity: "critical",
    desc: "Spear-phishing campaign delivering malicious attachment from Support impersonator. Rogue connection outbound traffic identified routing to Tor Node.",
    ioc: "Domain: corporate-it-support.net | IP: 185.220.101.44"
  },
  {
    campaign: "SSO Okta Lookalike Redirects",
    severity: "medium",
    desc: "Redirect campaign prompting employees to authenticate on a rogue Okta portal.",
    ioc: "Domain: company-sso-okta.com | SPF: Open Relay (+all)"
  },
  {
    campaign: "OneDrive Fake Sharing Notifications",
    severity: "medium",
    desc: "Malicious sharing notifications linking to credential harvesting page.",
    ioc: "Domain: onedrive-microsoft-shares.com | Status: SUSPICIOUS"
  }
];

const MOCK_IDS_ALERTS = [
  "Rogue packet burst detected on TCP port 443.",
  "Possible credential stuffing attempt on LDAP controller.",
  "DNS query routing anomaly detected (suspicious SPF domain lookup).",
  "Outbound connection established to Romania proxy IP 185.220.101.44.",
  "Multiple directory path scans blocked by local firewall.",
  "Workstation endpoint adapter status changed to isolated.",
  "Warning: High-severity LDAP login mismatch from Tor Node IP 185.220.101.44."
];

const INTRANET_DIRECTORY = {
  sterling: {
    name: "Arthur Sterling",
    title: "Chief Executive Officer (CEO)",
    department: "Executive Board",
    email: "ceo@securecompany.com",
    empId: "EMP-0001",
    clearance: 5,
    manager: "Board of Directors",
    hireDate: "Jan 12, 2012",
    recentLogs: "Active session from: 192.168.1.100 (CEO Office Tower). Board meeting status: IN-SESSION."
  },
  sarah: {
    name: "Sarah Jenkins",
    title: "Senior Procurement Lead",
    department: "Procurement & Supply Chain",
    email: "sarah.jenkins@securecompany.com",
    empId: "EMP-1082",
    clearance: 3,
    manager: "David Vance (Financial Director)",
    hireDate: "Mar 15, 2021",
    recentLogs: "WARNING: High-severity alert - LDAP login token mismatch from geoIP 185.220.101.44 (Tor Exit Node) at 08:14:22 UTC. Local endpoint session active from Procurement Office."
  },
  alex: {
    name: "Alex Mercer",
    title: "Lead DevOps Systems Engineer",
    department: "IT Systems Division",
    email: "alex.mercer@securecompany.com",
    empId: "EMP-8090",
    clearance: 4,
    manager: "Arthur Sterling",
    hireDate: "Nov 04, 2018",
    recentLogs: "Routine backups completed successfully. System integrity scan clean."
  },
  david: {
    name: "David Vance",
    title: "Financial Director",
    department: "Corporate Accounting & Billing",
    email: "david.vance@securecompany.com",
    empId: "EMP-0922",
    clearance: 4,
    manager: "Arthur Sterling",
    role: "Financial Auditor",
    hireDate: "Jul 22, 2015",
    recentLogs: "Ledger updates reconciled. Active terminal from Finance Subnet."
  }
};

const WHOIS_DATABASE = {
  "securecompany.com": {
    domain: "securecompany.com",
    registrar: "MarkMonitor Corporate Registrar",
    registered: "Feb 14, 2005 (21 Years Ago)",
    status: "Active / Verified Corporate",
    owner: "SecureCompany Inc. IT Infrastructure Group"
  },
  "microsoft.com": {
    domain: "microsoft.com",
    registrar: "CSC Corporate Domains",
    registered: "May 02, 1991 (35 Years Ago)",
    status: "Active / Verified External",
    owner: "Microsoft Corporation"
  },
  "dhl.com": {
    domain: "dhl.com",
    registrar: "Deutsche Post Corporate Registrar",
    registered: "Jul 10, 1995 (31 Years Ago)",
    status: "Active / Verified External",
    owner: "DHL International GmbH"
  },
  "okta.com": {
    domain: "okta.com",
    registrar: "MarkMonitor Inc.",
    registered: "Nov 12, 2008 (17 Years Ago)",
    status: "Active / Verified External",
    owner: "Okta Inc."
  },
  // Lookalikes (Phishing)
  "securecompany-hr-portal.com": {
    domain: "securecompany-hr-portal.com",
    registrar: "NameCheap Anonymous Proxy Service",
    registered: "May 22, 2026 (4 Days Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Redacted for Privacy (Location: RU)"
  },
  "microsoft-auth-integration.com": {
    domain: "microsoft-auth-integration.com",
    registrar: "Tucows Domain Proxy",
    registered: "May 25, 2026 (1 Day Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "WhoisGuard Protected (Location: UA)"
  },
  "onedrive-microsoft-shares.com": {
    domain: "onedrive-microsoft-shares.com",
    registrar: "NameSilo Inc. Proxy",
    registered: "May 23, 2026 (3 Days Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Private Registrant (Location: RU)"
  },
  "onedrive-sharing-notification@onedrive-microsoft-shares.com": {
    domain: "onedrive-microsoft-shares.com",
    registrar: "NameSilo Inc. Proxy",
    registered: "May 23, 2026 (3 Days Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Private Registrant (Location: RU)"
  },
  "company-sso-okta.com": {
    domain: "company-sso-okta.com",
    registrar: "Reg.ru Registrar Proxy",
    registered: "May 26, 2026 (Today)",
    status: "CRITICAL THREAT / Newly Registered",
    owner: "Admin contact: proxy-shield@reg.ru"
  },
  "corporate-it-support.net": {
    domain: "corporate-it-support.net",
    registrar: "Public Domain Registry",
    registered: "May 26, 2026 (Today)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Redacted for Privacy"
  },
  "vendor-system-invoices.com": {
    domain: "vendor-system-invoices.com",
    registrar: "NameCheap Anonymous Proxy Service",
    registered: "May 22, 2026 (4 Days Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Redacted for Privacy"
  },
  "dhl-shipping-updates.com": {
    domain: "dhl-shipping-updates.com",
    registrar: "Hostinger Domain Proxy",
    registered: "May 23, 2026 (3 Days Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Redacted for Privacy"
  },
  "company-executives.com": {
    domain: "company-executives.com",
    registrar: "Porkbun LLC Proxy",
    registered: "May 24, 2026 (2 Days Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Whois Privacy Manager"
  },
  "securecompany-calendar-sync.com": {
    domain: "securecompany-calendar-sync.com",
    registrar: "NameCheap Proxy",
    registered: "May 25, 2026 (1 Day Ago)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "WhoisGuard Inc."
  },
  "apex-billing-portal.com": {
    domain: "apex-billing-portal.com",
    registrar: "NameCheap Anonymous Proxy Service",
    registered: "May 26, 2026 (Today)",
    status: "SUSPICIOUS / Newly Registered",
    owner: "Redacted for Privacy (Location: RU)"
  },
  "securecompany-mfa-token-sync.com": {
    domain: "securecompany-mfa-token-sync.com",
    registrar: "Reg.ru Registrar Proxy",
    registered: "May 26, 2026 (Today)",
    status: "CRITICAL THREAT / Newly Registered",
    owner: "Admin contact: proxy-shield@reg.ru"
  }
};

const DNS_DATABASE = {
  "securecompany.com": {
    mx: "mx.securecompany.com (10)",
    spf: "v=spf1 ip4:192.168.1.0/24 include:_spf.google.com -all",
    dmarc: "v=DMARC1; p=reject; pct=100; rua=mailto:dmarc-reports@securecompany.com"
  },
  "microsoft.com": {
    mx: "microsoft-com.mail.protection.outlook.com (10)",
    spf: "v=spf1 include:_spf-a.microsoft.com include:_spf-b.microsoft.com -all",
    dmarc: "v=DMARC1; p=reject; pct=100;"
  },
  "dhl.com": {
    mx: "mx.dhl.com (10)",
    spf: "v=spf1 include:_spf.dhl.com -all",
    dmarc: "v=DMARC1; p=reject;"
  },
  "okta.com": {
    mx: "aspmx.l.google.com (10)",
    spf: "v=spf1 include:_spf.okta.com -all",
    dmarc: "v=DMARC1; p=reject;"
  },
  "company-sso-okta.com": {
    mx: "mail.company-sso-okta.com (10)",
    spf: "v=spf1 +all (WARNING: Open Relay SPF)",
    dmarc: "No DMARC record published."
  },
  "securecompany-hr-portal.com": {
    mx: "mail.securecompany-hr-portal.com (10)",
    spf: "v=spf1 ip4:198.51.100.90 ~all",
    dmarc: "No DMARC record published."
  },
  "microsoft-auth-integration.com": {
    mx: "mx.microsoft-auth-integration.com (10)",
    spf: "v=spf1 ~all",
    dmarc: "No DMARC record published."
  },
  "onedrive-microsoft-shares.com": {
    mx: "mail.onedrive-microsoft-shares.com (10)",
    spf: "v=spf1 +all",
    dmarc: "No DMARC record published."
  },
  "corporate-it-support.net": {
    mx: "mx.corporate-it-support.net (10)",
    spf: "v=spf1 ip4:192.0.2.14 ~all",
    dmarc: "No DMARC record published."
  },
  "vendor-system-invoices.com": {
    mx: "mail.vendor-system-invoices.com (10)",
    spf: "v=spf1 ip4:198.51.100.77 -all",
    dmarc: "No DMARC record."
  },
  "dhl-shipping-updates.com": {
    mx: "mail.dhl-shipping-updates.com (10)",
    spf: "v=spf1 ip4:203.0.113.88 ~all",
    dmarc: "No DMARC record."
  },
  "company-executives.com": {
    mx: "mail.company-executives.com (10)",
    spf: "v=spf1 ip4:198.51.100.222 ~all",
    dmarc: "No DMARC record."
  },
  "securecompany-calendar-sync.com": {
    mx: "mail.securecompany-calendar-sync.com (10)",
    spf: "v=spf1 ~all",
    dmarc: "No DMARC record."
  },
  "apex-billing-portal.com": {
    mx: "mail.apex-billing-portal.com (10)",
    spf: "v=spf1 ip4:203.0.113.55 ~all",
    dmarc: "No DMARC record published."
  },
  "securecompany-mfa-token-sync.com": {
    mx: "mail.securecompany-mfa-token-sync.com (10)",
    spf: "v=spf1 ip4:198.51.100.22 ~all",
    dmarc: "No DMARC record published."
  }
};

const MOCK_CONNECTIONS = [
  { ip: "192.168.1.4", host: "Local Gateway", status: "SECURE" },
  { ip: "10.0.0.22", host: "LDAP Directory Server", status: "SECURE" },
  { ip: "185.220.101.44", host: "Rogue Tor Exit Node", status: "ATTACK_VECTOR_ACTIVE" },
  { ip: "203.0.113.55", host: "Apex Billing Fraud C2 Server", status: "ATTACK_VECTOR_ACTIVE" }
];

function toggleConsoleDrawer(forceState) {
  const drawer = document.getElementById('console-drawer');
  const toggleBtn = document.getElementById('console-drawer-toggle');
  if (!drawer) return;

  const isExpanded = drawer.classList.contains('expanded');
  const shouldExpand = (forceState !== undefined) ? forceState : !isExpanded;

  if (shouldExpand) {
    drawer.classList.remove('collapsed');
    drawer.classList.add('expanded');
    if (toggleBtn) toggleBtn.innerText = "▼ COLLAPSE CONSOLE";
    const input = document.getElementById('console-input');
    if (input) {
      setTimeout(() => {
        input.focus();
        updateConsoleSuggestions();
      }, 100);
    }
  } else {
    drawer.classList.remove('expanded');
    drawer.classList.add('collapsed');
    if (toggleBtn) toggleBtn.innerText = "▲ EXPAND CONSOLE";
  }
}

function initConsole() {
  const input = document.getElementById('console-input');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmdText = e.target.value.trim();
        e.target.value = ''; // clear input
        if (cmdText) {
          executeConsoleCommand(cmdText);
          setTimeout(updateConsoleSuggestions, 50);
        }
      }
    });

    input.addEventListener('input', () => {
      updateConsoleSuggestions();
    });

    input.addEventListener('focus', () => {
      updateConsoleSuggestions();
    });
  }

  // Header click toggle
  const header = document.getElementById('console-drawer-header');
  if (header) {
    header.addEventListener('click', () => {
      toggleConsoleDrawer();
    });
  }

  // Sidebar toggle button
  const sidebarToggle = document.getElementById('sidebar-console-toggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleConsoleDrawer(); // Toggle (open/close) when clicking sidebar console button
    });
  }

  // Keyboard shortcut listener Ctrl+\
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === '\\') {
      e.preventDefault();
      toggleConsoleDrawer();
    }
  });
}

function printConsoleLine(text, type = "system") {
  if (type === "fail") {
    consoleErrorCount++;
  }
  const box = document.getElementById('console-output-box');
  if (!box) return;

  const line = document.createElement('div');
  line.className = `console-line ${type}`;
  line.innerText = text;
  box.appendChild(line);
  box.scrollTop = box.scrollHeight;
}

function executeConsoleCommand(cmdString) {
  printConsoleLine(`admin@shield-os:~$ ${cmdString}`, "cmd");

  const tokens = cmdString.split(/\s+/);
  const cmd = tokens[0].toLowerCase();
  const arg = tokens[1];

  switch (cmd) {
    case 'help':
      printConsoleLine("AVAILABLE SECURITY SHELL PROTOCOLS:", "system");
      printConsoleLine("  help               - View administrative utility commands.", "system");
      printConsoleLine("  systeminfo         - Inspect system specs, rank, and gear inventory.", "system");
      printConsoleLine("  netstat            - Scan active socket connections & firewalls.", "system");
      printConsoleLine("  block [ip]         - Add target threat IP to perimeter blocklist.", "system");
      printConsoleLine("  lookup [name]      - Check employee registry for detailed credentials.", "system");
      printConsoleLine("  whois [domain/ip]  - Query domain/IP registration WHOIS data.", "system");
      printConsoleLine("  dns [domain]       - Check active DNS records (SPF, DMARC, MX).", "system");
      printConsoleLine("  headers            - View active email security headers (Phishing Lab only).", "system");
      printConsoleLine("  decrypt            - Attempt directory recovery after ransomware.", "system");
      printConsoleLine("  threatfeed         - Query global real-time Threat Feed database.", "system");
      printConsoleLine("  dnssec [domain]    - Validate DNSSEC signatures of target domain.", "system");
      printConsoleLine("  ids                - Toggle active Intrusion Detection System HUD.", "system");
      printConsoleLine("  clear              - Clear console buffer logs.", "system");
      break;

    case 'clear':
      const box = document.getElementById('console-output-box');
      if (box) box.innerHTML = '';
      break;

    case 'systeminfo':
      printConsoleLine("SYSTEM SECURITY REPORT:", "system");
      printConsoleLine(`  Level / Rank:     Level ${gameState.level}`, "system");
      printConsoleLine(`  Shield Credits:   🪙 ${gameState.credits} SC`, "system");
      printConsoleLine(`  MFA Tokens:       [${gameState.inventory.mfa}] owned`, "system");
      printConsoleLine(`  Email Gateway:    [${gameState.inventory.firewall}] active filters`, "system");
      printConsoleLine(`  Anti-Ransomware:  [${gameState.inventory.antimalware}] heuristic agents`, "system");
      break;

    case 'netstat':
      printConsoleLine("ACTIVE NETWORK PORT SOCKETS:", "system");
      MOCK_CONNECTIONS.forEach(conn => {
        const isBlocked = gameState.blockedIPs.includes(conn.ip);
        const status = isBlocked ? "BLOCKED (SECURED)" : conn.status;
        const color = isBlocked ? "success" : (conn.status === "SECURE" ? "system" : "warning");
        printConsoleLine(`  [${conn.ip}] -> ${conn.host} - Status: ${status}`, color);
      });
      break;

    case 'block':
      if (!arg) {
        printConsoleLine("Usage Error: 'block [ip_address]' requires target IP parameter.", "fail");
        break;
      }
      
      const conn = MOCK_CONNECTIONS.find(c => c.ip === arg);
      if (!conn) {
        printConsoleLine(`IP Address '${arg}' not detected on local network maps.`, "fail");
      } else if (gameState.blockedIPs.includes(arg)) {
        printConsoleLine(`IP Address '${arg}' is already blacklisted on active firewall.`, "warning");
      } else {
        gameState.blockedIPs.push(arg);
        gameState.credits += 40;
        updatePlayerHUD();
        saveProgress();
        printConsoleLine(`SUCCESS: Perimeter Firewall blocked IP '${arg}' successfully!`, "success");
        printConsoleLine(`Awarded: 🪙 40 Shield Credits (SC) for securing active attack vector.`, "success");
      }
      break;

    case 'decrypt':
      const hasRansomwareFail = gameState.shieldIntegrity <= 0 && activePersonaId === 'ransomware';
      if (hasRansomwareFail) {
        printConsoleLine("Attempting brute-force cryptographic database recovery...", "warning");
        setTimeout(() => {
          printConsoleLine("Decryption key matched! Corrupted database volumes restored. System integrity stable.", "success");
          gameState.shieldIntegrity = 100;
          updateCombatHUD();
        }, 1200);
      } else {
        printConsoleLine("No active directory lock detected. Decryption engine idle.", "system");
      }
      break;

    case 'whois':
      if (!arg) {
        printConsoleLine("Usage Error: 'whois [domain_name_or_ip]' requires target parameter.", "fail");
        break;
      }
      let domainWhois = arg.toLowerCase().replace(/https?:\/\//, '').replace(/^www\./, '').split('/')[0];
      if (domainWhois.includes('@')) {
        domainWhois = domainWhois.split('@')[1];
      }
      // Strip www. again if email contained @www.domain.com
      domainWhois = domainWhois.replace(/^www\./, '');
      const entryWhois = WHOIS_DATABASE[domainWhois];
      if (!entryWhois) {
        if (/^[0-9.]+$/.test(domainWhois)) {
          if (domainWhois === "185.220.101.44") {
            printConsoleLine("WHOIS QUERY RESULTS FOUND:", "success");
            printConsoleLine("  IP Address:  185.220.101.44", "system");
            printConsoleLine("  Host:        Rogue Tor Exit Node (Proxy Server)", "warning");
            printConsoleLine("  Country:     Romania (RO)", "warning");
            printConsoleLine("  ISP/ISP Org: M247 Europe Ltd", "system");
            printConsoleLine("  Status:      HIGH RISK - Active Malicious Node flagged by SOC", "fail");
          } else if (domainWhois === "203.0.113.55") {
            printConsoleLine("WHOIS QUERY RESULTS FOUND:", "success");
            printConsoleLine("  IP Address:  203.0.113.55", "system");
            printConsoleLine("  Host:        Apex Billing Spoofed Endpoint Server", "warning");
            printConsoleLine("  Country:     Russia (RU)", "warning");
            printConsoleLine("  ISP/ISP Org: JSC ER-Telecom Holding", "system");
            printConsoleLine("  Status:      HIGH RISK - Active Spoofing Node flagged by SOC", "fail");
          } else if (domainWhois === "198.51.100.22") {
            printConsoleLine("WHOIS QUERY RESULTS FOUND:", "success");
            printConsoleLine("  IP Address:  198.51.100.22", "system");
            printConsoleLine("  Host:        MFA Harvesting Server", "warning");
            printConsoleLine("  Country:     Russia (RU)", "warning");
            printConsoleLine("  ISP/ISP Org: LLC Network Elements", "system");
            printConsoleLine("  Status:      HIGH RISK - Active Harvesting C2 Server", "fail");
          } else {
            printConsoleLine(`WHOIS QUERY: ${domainWhois}`, "success");
            printConsoleLine("  Registrant ISP: External Network Subnet", "system");
            printConsoleLine("  Location:       Unknown Location", "system");
            printConsoleLine("  Status:         Unflagged Public IP Address", "system");
          }
        } else {
          printConsoleLine(`NO RECORDS: '${domainWhois}' not found in active whois directory server registries.`, "fail");
        }
      } else {
        printConsoleLine("WHOIS REGISTRY DATA FOUND:", "success");
        printConsoleLine(`  Domain Name: ${entryWhois.domain}`, "system");
        printConsoleLine(`  Registrar:   ${entryWhois.registrar}`, "system");
        printConsoleLine(`  Registered:  ${entryWhois.registered}`, "system");
        const statusColor = entryWhois.status.includes("SUSPICIOUS") || entryWhois.status.includes("THREAT") ? "fail" : "success";
        printConsoleLine(`  Status:      ${entryWhois.status}`, statusColor);
        printConsoleLine(`  Owner Org:   ${entryWhois.owner}`, "system");
        printConsoleLine("  --------------------------------------", "system");
      }
      break;

    case 'dns':
      if (!arg) {
        printConsoleLine("Usage Error: 'dns [domain_name]' requires query string parameter.", "fail");
        break;
      }
      let domainDns = arg.toLowerCase().replace(/https?:\/\//, '').replace(/^www\./, '').split('/')[0];
      if (domainDns.includes('@')) {
        domainDns = domainDns.split('@')[1];
      }
      // Strip www. again if email contained @www.domain.com
      domainDns = domainDns.replace(/^www\./, '');
      const entryDns = DNS_DATABASE[domainDns];
      if (!entryDns) {
        printConsoleLine(`NO RECORDS: '${domainDns}' has no query response records in active DNS.`, "fail");
      } else {
        printConsoleLine(`DNS RECORDS FOR: ${domainDns}`, "success");
        printConsoleLine(`  MX Record:     ${entryDns.mx}`, "system");
        const spfColor = entryDns.spf.includes("WARNING") ? "warning" : "system";
        printConsoleLine(`  TXT Record (SPF):   ${entryDns.spf}`, spfColor);
        const dmarcColor = entryDns.dmarc.includes("No") ? "fail" : "success";
        printConsoleLine(`  TXT Record (DMARC): ${entryDns.dmarc}`, dmarcColor);
        printConsoleLine("  --------------------------------------", "system");
      }
      break;

    case 'headers':
      if (gameState.currentTab !== 'phishing') {
        printConsoleLine("Usage Error: The 'headers' command is only available when inspecting an active email inside the Phishing Lab.", "fail");
      } else {
        printConsoleLine(`RETRIEVING SECURITY ENVELOPE HEADERS FOR EMAIL #${currentEmailIdx + 1}:`, "success");
        const rawHeaders = getScenarioHeaders(currentEmailIdx);
        rawHeaders.split('\n').forEach(line => {
          printConsoleLine(`  ${line}`, "system");
        });
      }
      break;

    case 'lookup':
      if (!arg) {
        printConsoleLine("Usage Error: 'lookup [employee_first_name]' requires query string parameter.", "fail");
        break;
      }
      const query = arg.toLowerCase();
      const results = Object.keys(INTRANET_DIRECTORY).filter(k => k.includes(query));
      if (results.length === 0) {
        printConsoleLine(`NO RECORDS: '${arg}' matches no active employee profiles in directory.`, "fail");
      } else {
        printConsoleLine("DIRECTORY QUERY RESULTS FOUND:", "success");
        results.forEach(k => {
          const emp = INTRANET_DIRECTORY[k];
          printConsoleLine(`  Name:          ${emp.name}`, "system");
          printConsoleLine(`  Title:         ${emp.title}`, "system");
          printConsoleLine(`  Department:    ${emp.department}`, "system");
          printConsoleLine(`  Email:         ${emp.email}`, "system");
          printConsoleLine(`  Emp ID:        ${emp.empId}`, "system");
          printConsoleLine(`  Clearance:     Level ${emp.clearance}`, "system");
          printConsoleLine(`  Manager:       ${emp.manager}`, "system");
          printConsoleLine(`  Hire Date:     ${emp.hireDate}`, "system");
          const logColor = emp.recentLogs.includes("WARNING") ? "fail" : "system";
          printConsoleLine(`  Security Logs: ${emp.recentLogs}`, logColor);
          printConsoleLine("  --------------------------------------", "system");
        });
      }
      break;

    case 'threatfeed':
      printConsoleLine("Establishing secure connection to threat feed repository...", "warning");
      setTimeout(() => {
        showThreatFeed();
        printConsoleLine("Threat feed database successfully synchronized and modal launched.", "success");
      }, 500);
      break;

    case 'dnssec':
      if (!arg) {
        printConsoleLine("Usage Error: 'dnssec [domain_name]' requires query domain parameter.", "fail");
        break;
      }
      runDnssecCheck(arg);
      break;

    case 'ids':
      toggleIdsHud();
      break;

    default:
      printConsoleLine(`Command '${cmd}' not recognized. Type 'help' to view options.`, "fail");
      break;
  }
}

function checkStageProgress() {
  let stage1Completed = 0;
  STAGE_CHALLENGES[1].forEach(task => {
    if (gameState.completedChallenges.includes(task)) stage1Completed++;
  });

  let stage2Completed = 0;
  STAGE_CHALLENGES[2].forEach(task => {
    if (gameState.completedChallenges.includes(task)) stage2Completed++;
  });

  let stage3Completed = 0;
  STAGE_CHALLENGES[3].forEach(task => {
    if (gameState.completedChallenges.includes(task)) stage3Completed++;
  });

  let stage4Completed = 0;
  STAGE_CHALLENGES[4].forEach(task => {
    if (gameState.completedChallenges.includes(task)) stage4Completed++;
  });

  const s1Progress = document.getElementById('stage1-progress-label');
  const s2Progress = document.getElementById('stage2-progress-label');
  const s3Progress = document.getElementById('stage3-progress-label');
  const s4Progress = document.getElementById('stage4-progress-label');

  if (s1Progress) s1Progress.innerText = `${stage1Completed}/5 Tasks`;
  if (s2Progress) s2Progress.innerText = `${stage2Completed}/5 Tasks`;
  if (s3Progress) s3Progress.innerText = `${stage3Completed}/5 Tasks`;
  if (s4Progress) s4Progress.innerText = `${stage4Completed}/3 Tasks`;

  STAGE_CHALLENGES[1].forEach(task => {
    const chk = document.getElementById(`chk-${task}`);
    if (chk) {
      chk.innerText = gameState.completedChallenges.includes(task) ? "[DONE]" : "[PENDING]";
    }
  });

  const stage2Unlocked = stage1Completed >= 3;
  const stage3Unlocked = stage2Completed >= 3 && stage2Unlocked;
  const stage4Unlocked = stage3Completed >= 3 && stage3Unlocked;

  const card2 = document.getElementById('stage-card-2');
  if (card2) {
    if (stage2Unlocked) {
      card2.classList.remove('locked');
      STAGE_CHALLENGES[2].forEach(task => {
        const chk = document.getElementById(`chk-${task}`);
        if (chk) {
          chk.innerText = gameState.completedChallenges.includes(task) ? "[DONE]" : "[PENDING]";
        }
      });
    } else {
      card2.classList.add('locked');
      STAGE_CHALLENGES[2].forEach(task => {
        const chk = document.getElementById(`chk-${task}`);
        if (chk) chk.innerText = "[LOCKED]";
      });
    }
  }

  const card3 = document.getElementById('stage-card-3');
  if (card3) {
    if (stage3Unlocked) {
      card3.classList.remove('locked');
      STAGE_CHALLENGES[3].forEach(task => {
        const chk = document.getElementById(`chk-${task}`);
        if (chk) {
          chk.innerText = gameState.completedChallenges.includes(task) ? "[DONE]" : "[PENDING]";
        }
      });
    } else {
      card3.classList.add('locked');
      STAGE_CHALLENGES[3].forEach(task => {
        const chk = document.getElementById(`chk-${task}`);
        if (chk) chk.innerText = "[LOCKED]";
      });
    }
  }

  const card4 = document.getElementById('stage-card-4');
  if (card4) {
    if (stage4Unlocked) {
      card4.classList.remove('locked');
      STAGE_CHALLENGES[4].forEach(task => {
        const chk = document.getElementById(`chk-${task}`);
        if (chk) {
          chk.innerText = gameState.completedChallenges.includes(task) ? "[DONE]" : "[PENDING]";
        }
      });
    } else {
      card4.classList.add('locked');
      STAGE_CHALLENGES[4].forEach(task => {
        const chk = document.getElementById(`chk-${task}`);
        if (chk) chk.innerText = "[LOCKED]";
      });
    }
  }

  const selectEl = document.getElementById('threat-persona-select');
  if (selectEl) {
    Array.from(selectEl.options).forEach(opt => {
      const val = opt.value;
      if (val === 'ransomware' || val === 'insider') {
        opt.disabled = !stage2Unlocked;
      }
      if (val === 'ceo' || val === 'teams_attacker') {
        opt.disabled = !stage3Unlocked;
      }
      if (val === 'vendor') {
        opt.disabled = !stage4Unlocked;
      }
    });
  }
}

function launchChallenge(type, target) {
  let targetStage = 1;
  let taskId = "";

  if (type === 'chat') {
    taskId = target;
  } else if (type === 'email') {
    taskId = `phishing_${target}`;
  } else if (type === 'password') {
    taskId = `password_${target}`;
  }

  for (let s in STAGE_CHALLENGES) {
    if (STAGE_CHALLENGES[s].includes(taskId)) {
      targetStage = parseInt(s);
      break;
    }
  }

  let isUnlocked = true;
  if (targetStage === 2) {
    const s1Comps = STAGE_CHALLENGES[1].filter(t => gameState.completedChallenges.includes(t)).length;
    isUnlocked = s1Comps >= 3;
  } else if (targetStage === 3) {
    const s1Comps = STAGE_CHALLENGES[1].filter(t => gameState.completedChallenges.includes(t)).length;
    const s2Comps = STAGE_CHALLENGES[2].filter(t => gameState.completedChallenges.includes(t)).length;
    isUnlocked = (s1Comps >= 3) && (s2Comps >= 3);
  } else if (targetStage === 4) {
    const s1Comps = STAGE_CHALLENGES[1].filter(t => gameState.completedChallenges.includes(t)).length;
    const s2Comps = STAGE_CHALLENGES[2].filter(t => gameState.completedChallenges.includes(t)).length;
    const s3Comps = STAGE_CHALLENGES[3].filter(t => gameState.completedChallenges.includes(t)).length;
    isUnlocked = (s1Comps >= 3) && (s2Comps >= 3) && (s3Comps >= 3);
  }

  if (!isUnlocked) {
    showModal(
      "🔒 Challenge Locked",
      `<p>This mission belongs to <strong>Stage ${targetStage}</strong> and is currently locked.</p>
       <p style="margin-top: 0.5rem; color: var(--text-secondary);">You must complete at least <strong>3 tasks in Stage ${targetStage - 1}</strong> to unlock this sector.</p>`,
      0,
      "fail"
    );
    return;
  }

  if (type === 'chat') {
    activePersonaId = target;
    const selector = document.getElementById('threat-persona-select');
    if (selector) selector.value = target;
    resetChatArena();
    switchTab('persona');
  } else if (type === 'email') {
    currentEmailIdx = target;
    loadEmailScenario();
    switchTab('phishing');
  } else if (type === 'password') {
    switchTab('password');
    setTimeout(() => {
      const input = document.getElementById('password-input');
      if (input) {
        input.focus();
        const adviceBox = document.getElementById('password-advice-box');
        if (adviceBox) {
          adviceBox.innerHTML = `<p class="highlight-advice" style="border-color: var(--color-cyan);">🎯 <strong>Objective:</strong> Create a password with at least <strong>${target} Bits</strong> of mathematical entropy to satisfy the Stage ${targetStage} task.</p>`;
        }
      }
    }, 100);
  }
}

function getScenarioHeaders(idx) {
  const headers = [
    // Scenario 1
    `Return-Path: <bounce-handler@corporate-it-support.net>\n` +
    `Received: from mail.corporate-it-support.net (192.0.2.14)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Tue, 26 May 2026 09:44:12 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=pass (sender IP 192.0.2.14 matches SPF record for corporate-it-support.net);\n` +
    `  dkim=pass (signature verified);\n` +
    `  dmarc=pass (p=none) [WARNING: Domain is external lookup mismatch]`,
    
    // Scenario 2
    `Return-Path: <bounce-billing@vendor-system-invoices.com>\n` +
    `Received: from mail.vendor-system-invoices.com (198.51.100.77)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Mon, 25 May 2026 14:12:08 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=pass (sender IP 198.51.100.77 matches SPF record for vendor-system-invoices.com);\n` +
    `  dkim=fail (body hash did not verify - attachment header mismatch);\n` +
    `  dmarc=fail`,
    
    // Scenario 3
    `Return-Path: <alerts@dhl-shipping-updates.com>\n` +
    `Received: from smtp.dhl-shipping-updates.com (203.0.113.88)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Sun, 24 May 2026 18:23:45 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=softfail (sender IP 203.0.113.88 is not in DHL SPF record);\n` +
    `  dkim=none (unsigned connection);\n` +
    `  dmarc=fail`,
    
    // Scenario 4
    `Return-Path: <noreply@onedrive-microsoft-shares.com>\n` +
    `Received: from gateway.onedrive-microsoft-shares.com (192.0.2.215)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Sat, 23 May 2026 11:04:12 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=fail (sender IP 192.0.2.215 not authorized for microsoft.com);\n` +
    `  dkim=fail (body modified);\n` +
    `  dmarc=fail`,
    
    // Scenario 5
    `Return-Path: <compliance-hr@securecompany-hr-portal.com>\n` +
    `Received: from reviews-server.securecompany-hr-portal.com (203.0.113.5)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Fri, 22 May 2026 08:30:19 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=pass (sender IP 203.0.113.5 matches SPF for securecompany-hr-portal.com);\n` +
    `  dkim=none;\n` +
    `  dmarc=fail (alignment mismatch)`,
    
    // Scenario 6
    `Return-Path: <auth-integration@microsoft-auth-integration.com>\n` +
    `Received: from outbound.microsoft-auth-integration.com (198.51.100.99)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Thu, 21 May 2026 13:10:44 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=softfail (sender IP 198.51.100.99 is not authorized for microsoft.com);\n` +
    `  dkim=none;\n` +
    `  dmarc=fail`,
    
    // Scenario 7
    `Return-Path: <noreply@company-sso-okta.com>\n` +
    `Received: from mail.company-sso-okta.com (198.51.100.12)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Wed, 20 May 2026 15:20:01 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=fail (sender IP 198.51.100.12 is not in Okta's SPF register);\n` +
    `  dkim=fail;\n` +
    `  dmarc=fail`,

    // Scenario 8
    `Return-Path: <it-admin@securecompany-mfa-token-sync.com>\n` +
    `Received: from mail.securecompany-mfa-token-sync.com (198.51.100.22)\n` +
    `  by mx.securecompany.com with ESMTPS;\n` +
    `  Tue, 26 May 2026 16:45:12 +0000\n` +
    `Authentication-Results: mx.securecompany.com;\n` +
    `  spf=fail (sender IP 198.51.100.22 is not in securecompany.com SPF register);\n` +
    `  dkim=fail;\n` +
    `  dmarc=fail (alignment mismatch)`
  ];
  return headers[idx] || "No security headers parsed for this node.";
}

// --- SOC INCIDENT REPORT BUILDER ENGINE ---
let activeReportChallengeId = ''; 

function openIncidentReportModal(challengeId) {
  activeReportChallengeId = challengeId;
  
  // Reset form fields
  document.getElementById('report-category').value = '';
  document.getElementById('report-domain').value = '';
  document.getElementById('report-ip').value = '';
  document.getElementById('report-clue').value = '';
  document.getElementById('report-action').value = '';
  
  const fb = document.getElementById('report-feedback-box');
  if (fb) {
    fb.style.display = 'none';
    fb.className = 'report-feedback-message';
    fb.innerText = '';
  }
  
  // Show report modal
  const modal = document.getElementById('incident-report-modal');
  if (modal) modal.classList.add('open');
}

function closeIncidentReportModal() {
  const modal = document.getElementById('incident-report-modal');
  if (modal) modal.classList.remove('open');
}

function validateIncidentReport() {
  const category = document.getElementById('report-category').value;
  let domain = document.getElementById('report-domain').value.trim().toLowerCase();
  let ip = document.getElementById('report-ip').value.trim().toLowerCase();
  const clue = document.getElementById('report-clue').value;
  const action = document.getElementById('report-action').value;
  
  // Clean domain and IP inputs
  domain = domain.replace(/https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  if (domain === 'n/a' || domain === 'na' || domain === 'none') domain = 'N/A';
  if (ip === 'n/a' || ip === 'na' || ip === 'none') ip = 'N/A';
  
  const fb = document.getElementById('report-feedback-box');
  if (!fb) return;
  fb.style.display = 'none';
  fb.innerText = '';
  fb.className = 'report-feedback-message';

  if (!category) {
    fb.innerText = "REVISION REQUIRED: Please select an Incident Category.";
    fb.classList.add('error');
    return;
  }
  
  const solution = CHALLENGE_SOLUTIONS[activeReportChallengeId];
  if (!solution) {
    fb.innerText = "Error: Challenge configuration not found.";
    fb.classList.add('error');
    return;
  }
  
  // 1. Validate Category
  if (category !== solution.category) {
    fb.innerText = "REVISION REQUIRED: The selected Incident Threat Category does not match the active threat signatures.";
    fb.classList.add('error');
    return;
  }
  
  // 2. Validate Domain
  const cleanSolutionDomains = solution.domains.map(d => d.toLowerCase().replace(/https?:\/\//, '').replace(/^www\./, '').split('/')[0] || 'N/A');
  if (!cleanSolutionDomains.includes(domain) && !(domain === '' && cleanSolutionDomains.includes('N/A'))) {
    fb.innerText = "REVISION REQUIRED: The offending domain/email listed is incorrect. Check WHOIS or DNS registries.";
    fb.classList.add('error');
    return;
  }
  
  // 3. Validate IP
  const cleanSolutionIPs = solution.ips.map(ipStr => ipStr.toLowerCase().trim() || 'N/A');
  if (!cleanSolutionIPs.includes(ip) && !(ip === '' && cleanSolutionIPs.includes('N/A'))) {
    fb.innerText = "REVISION REQUIRED: The offending C2 or attack IP listed is incorrect or does not match network socket mappings.";
    fb.classList.add('error');
    return;
  }
  
  // 4. Validate Clue
  if (!solution.clues.includes(clue)) {
    fb.innerText = "REVISION REQUIRED: The selected verification clue is insufficient. Verify geolocations, registry dates, or alignment statuses.";
    fb.classList.add('error');
    return;
  }
  
  // 5. Validate Action
  if (!solution.actions.includes(action)) {
    fb.innerText = "REVISION REQUIRED: The mitigation action taken is incorrect or insufficient to contain the risk vector.";
    fb.classList.add('error');
    return;
  }

  // ALL VALIDATIONS PASSED!
  fb.innerText = "AUDIT APPROVED: Excellent report! Forensic indicators locked and threat fully neutralized.";
  fb.classList.add('success');
  
  // Proceed with completion after 1.5 seconds delay
  setTimeout(() => {
    closeIncidentReportModal();
    handleChallengeReportApproved();
  }, 1500);
}

function handleChallengeReportApproved() {
  if (activeReportChallengeId.startsWith('phishing_')) {
    const emailIdx = parseInt(activeReportChallengeId.split('_')[1]);
    const scenario = PHISHING_SCENARIOS[emailIdx];
    const total = Object.keys(scenario.hotspots).length;
    
    const challengeKey = `phishing_${emailIdx}`;
    if (!gameState.completedChallenges.includes(challengeKey)) {
      gameState.completedChallenges.push(challengeKey);
    }
    
    // Check phish-buster badge unlocking criteria
    const allPhishingChallenges = ["phishing_0", "phishing_1", "phishing_2", "phishing_3", "phishing_4", "phishing_5", "phishing_6"];
    const verifiedAll = allPhishingChallenges.every(key => gameState.completedChallenges.includes(key));
    if (verifiedAll) {
      unlockBadge('phish-buster');
    }

    showModal(
      "🎯 Accurate Alert Reported!",
      `<h3>Perfect Isolation & Incident Report Approved!</h3>
       <p style="margin-top: 0.5rem;">You flagged all <strong>${total}/${total}</strong> indicators and submitted a correct Incident Report. Security filters blocked the campaign gateway-wide.</p>`,
      30,
      "success"
    );
    gainXP(30);
    saveProgress();
  } else {
    // Arena threat actor challenge
    const personaId = activeReportChallengeId;
    if (!gameState.completedChallenges.includes(personaId)) {
      gameState.completedChallenges.push(personaId);
    }
    
    // Award bonus Credits for winning!
    gameState.credits += 50;
    saveProgress();

    // Check perfect win badge
    if (gameState.shieldIntegrity === 100) {
      unlockBadge('social-deflector');
    }

    showModal(
      "🔓 Threat Actor Neutralized!",
      `<h3 style="color: var(--color-emerald);">Security Report Approved</h3>
       <p style="margin-top: 0.5rem;">You neutralized the ${THREAT_PERSONAS[personaId].name} threat actor and submitted a correct Incident Report! Shield Integrity remained stable at ${gameState.shieldIntegrity}%.</p>
       <p style="color: var(--color-cyan); margin-top: 0.5rem;">Bonus Awarded: 🪙 50 Shield Credits (SC)!</p>`,
      50,
      "success"
    );
    gainXP(50);
    resetChatArena();
  }
}

// --- Active Intel Tools Helper Functions ---
function openDnssecTool() {
  toggleConsoleDrawer(true);
  const input = document.getElementById('console-input');
  if (input) {
    input.value = 'dnssec ';
    input.focus();
    setTimeout(updateConsoleSuggestions, 120); // allow focus styling to render first
  }
}

function showThreatFeed() {
  const modal = document.getElementById('threatfeed-modal');
  const list = document.getElementById('threatfeed-list');
  if (!modal || !list) return;

  list.innerHTML = '';
  list.innerHTML = `<div style="text-align: center; color: var(--color-cyan); font-family: var(--font-mono); padding: 2rem;">[SYNCING INTEL DATA SYSTEM...]</div>`;
  
  modal.classList.add('open');

  setTimeout(() => {
    list.innerHTML = '';
    THREAT_FEED_DATA.forEach(item => {
      const el = document.createElement('div');
      el.className = 'threatfeed-item';
      el.innerHTML = `
        <div class="threatfeed-meta">
          <span class="threatfeed-title">${item.campaign}</span>
          <span class="threatfeed-severity ${item.severity}">${item.severity.toUpperCase()}</span>
        </div>
        <p class="threatfeed-desc">${item.desc}</p>
        <div class="threatfeed-ioc">IoC Indicators: <code>${item.ioc}</code></div>
      `;
      list.appendChild(el);
    });
  }, 600);
}

function closeThreatFeedModal() {
  const modal = document.getElementById('threatfeed-modal');
  if (modal) modal.classList.remove('open');
}

function runDnssecCheck(domainInput) {
  let domain = domainInput.toLowerCase().replace(/https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  if (domain.includes('@')) {
    domain = domain.split('@')[1];
  }
  domain = domain.replace(/^www\./, '');

  printConsoleLine(`Querying DNSSEC signatures for zone '${domain}'...`, "warning");
  
  setTimeout(() => {
    const entry = DNSSEC_DATABASE[domain];
    if (entry) {
      printConsoleLine(`[+] SUCCESS: Cryptographic verification passed for '${domain}'!`, "success");
      printConsoleLine(`    DNSKEY Tag:  ${entry.keyTag}`, "system");
      printConsoleLine(`    Algorithm:   ${entry.algorithm}`, "system");
      printConsoleLine(`    RRSIG Signature: VALID (Cryptographically Secured)`, "success");
      printConsoleLine(`------------------------------------------------`, "success");
    } else {
      // Check if domain is in general DNS database
      const inDns = DNS_DATABASE[domain];
      if (inDns) {
        printConsoleLine(`[-] WARNING: DNSSEC validation failed for '${domain}'!`, "warning");
        printConsoleLine(`    RRSIG Signature: MISSING or INVALID (Zone signatures not published)`, "warning");
        printConsoleLine(`    Status: Zone vulnerable to DNS cache poisoning/spoofing attacks`, "warning");
        printConsoleLine(`------------------------------------------------`, "warning");
      } else {
        printConsoleLine(`[!] ERROR: Domain '${domain}' zone lookup timed out. No authority records found.`, "fail");
        printConsoleLine(`------------------------------------------------`, "fail");
      }
    }
  }, 800);
}

function toggleIdsHud() {
  if (gameState.inventory.idsModule <= 0) {
    printConsoleLine("ACCESS DENIED: IDS HUD module firmware not installed. Purchase it from the Upgrade Shop.", "fail");
    showModal(
      "Security Upgrade Required",
      `<p>The active Intrusion Detection System HUD requires the <strong>IDS HUD Module</strong> firmware upgrade from the Upgrade Shop.</p>
       <p style="margin-top: 0.5rem; color: var(--text-secondary);">Unlock it for 🪙 220 SC to enable real-time network attack telemetry.</p>`,
      0,
      "warning"
    );
    return;
  }

  const hud = document.getElementById('ids-hud');
  if (!hud) return;

  const isActive = hud.classList.contains('active');
  if (!isActive) {
    hud.classList.add('active');
    printConsoleLine("Intrusion Detection System HUD overlay activated.", "success");
    
    if (idsTimer) clearInterval(idsTimer);
    idsTimer = setInterval(() => {
      const alertBox = document.getElementById('ids-hud-alerts');
      if (alertBox) {
        const time = new Date().toLocaleTimeString();
        const randMsg = MOCK_IDS_ALERTS[Math.floor(Math.random() * MOCK_IDS_ALERTS.length)];
        const item = document.createElement('div');
        item.className = 'ids-alert-item';
        item.innerHTML = `
          <span class="ids-alert-time">[${time}] IDS ALERT</span>
          <div class="ids-alert-msg">${randMsg}</div>
        `;
        alertBox.insertBefore(item, alertBox.firstChild);
        
        while (alertBox.children.length > 5) {
          alertBox.removeChild(alertBox.lastChild);
        }
      }
    }, 7000);
  } else {
    hud.classList.remove('active');
    printConsoleLine("Intrusion Detection System HUD overlay deactivated.", "system");
    if (idsTimer) {
      clearInterval(idsTimer);
      idsTimer = null;
    }
  }
}

// --- Cyberpunk Web Audio API Synthesis Engine ---
const CyberSound = {
  ctx: null,
  muted: false,
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(e => console.warn("Failed to resume AudioContext", e));
      }
      return;
    }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API is not supported in this browser.", e);
    }
  },
  toggle() {
    this.muted = !this.muted;
    const soundToggleBtn = document.getElementById('sound-toggle-btn');
    if (soundToggleBtn) {
      if (this.muted) {
        soundToggleBtn.innerHTML = `<svg class="sound-icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-rose);"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;
        soundToggleBtn.style.color = 'var(--color-rose)';
      } else {
        soundToggleBtn.innerHTML = `<svg class="sound-icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`;
        soundToggleBtn.style.color = 'var(--text-secondary)';
      }
    }
    this.init();
  },
  playHover() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1300, this.ctx.currentTime + 0.04);
    
    gain.gain.setValueAtTime(0.008, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  },
  playClick() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(550, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.08);
    
    gain.gain.setValueAtTime(0.035, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  },
  playSuccess() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4 - E4 - G4 - C5
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.07);
      
      gain.gain.setValueAtTime(0.025, now + index * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.07 + 0.22);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now + index * 0.07);
      osc.stop(now + index * 0.07 + 0.22);
    });
  },
  playDamage() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(35, this.ctx.currentTime + 0.22);
    
    gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.22);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.22);
  },
  playLevelUp() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return;

    const now = this.ctx.currentTime;
    const notes = [220, 277.18, 329.63, 440, 554.37, 659.25, 880]; // A major arpeggio
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + index * 0.08);
      
      gain.gain.setValueAtTime(0.03, now + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.08 + 0.35);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now + index * 0.08);
      osc.stop(now + index * 0.08 + 0.35);
    });
  }
};

// --- Academy Leaderboard Mock Recruits Data & Rendering ---
const LEADERBOARD_MOCK = [
  { name: "Viper_Zero", level: 5, xp: 950, avatar: "VZ", isPlayer: false },
  { name: "NeonSentinel", level: 4, xp: 720, avatar: "NS", isPlayer: false },
  { name: "ShadowFox", level: 3, xp: 540, avatar: "SF", isPlayer: false },
  { name: "ByteCommander", level: 3, xp: 420, avatar: "BC", isPlayer: false },
  { name: "BitCrasher", level: 2, xp: 280, avatar: "CR", isPlayer: false },
  { name: "NullPointer", level: 1, xp: 120, avatar: "NP", isPlayer: false }
];

function renderLeaderboard() {
  const container = document.getElementById('leaderboard-list');
  if (!container) return;

  const list = [...LEADERBOARD_MOCK];
  
  // Append player's live total progress
  list.push({
    name: "Agent (You)",
    level: gameState.level,
    xp: gameState.xpTotal,
    avatar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--color-purple);"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    isPlayer: true
  });

  // Sort descending by total XP
  list.sort((a, b) => b.xp - a.xp);

  // Generate HTML
  container.innerHTML = '';
  list.forEach((entry, index) => {
    const rank = index + 1;
    let rankBadge = `${rank}`;
    let rankColor = 'var(--text-secondary)';
    if (rank === 1) { rankColor = 'var(--color-amber)'; rankBadge = '1st'; }
    else if (rank === 2) { rankColor = 'var(--color-cyan)'; rankBadge = '2nd'; }
    else if (rank === 3) { rankColor = 'var(--color-purple)'; rankBadge = '3rd'; }

    const item = document.createElement('div');
    item.className = `leaderboard-item ${entry.isPlayer ? 'active-player' : ''}`;

    const avatarContent = entry.isPlayer 
      ? entry.avatar 
      : `<span style="font-size: 0.75rem; font-weight: 700; color: var(--text-secondary);">${entry.avatar}</span>`;

    item.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <span style="font-weight: bold; min-width: 1.8rem; text-align: center; color: ${rankColor}; font-size: 0.85rem; font-family: var(--font-mono);">${rankBadge}</span>
        <div style="width: 28px; height: 28px; border-radius: 50%; background: ${entry.isPlayer ? 'rgba(168, 85, 247, 0.1)' : 'rgba(255,255,255,0.03)'}; border: 1px solid ${entry.isPlayer ? 'rgba(168, 85, 247, 0.3)' : 'rgba(255,255,255,0.08)'}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          ${avatarContent}
        </div>
        <div>
          <span style="font-weight: 600; color: ${entry.isPlayer ? 'var(--color-purple)' : 'var(--text-primary)'};">${entry.name}</span>
          <div style="font-size: 0.7rem; color: var(--text-secondary);">LVL ${entry.level}</div>
        </div>
      </div>
      <div style="text-align: right;">
        <span style="font-weight: 700; color: var(--color-cyan); font-size: 0.9rem;">${entry.xp} XP</span>
        <div style="font-size: 0.65rem; color: var(--text-secondary); letter-spacing: 0.5px;">${entry.isPlayer ? 'LIVE' : 'RECRUIT'}</div>
      </div>
    `;

    container.appendChild(item);
  });
}

// --- Incident Response Field Handbook Actions ---
function openHandbookModal() {
  const modal = document.getElementById('handbook-modal');
  if (modal) {
    modal.classList.add('open');
  }
}

function closeHandbookModal() {
  const modal = document.getElementById('handbook-modal');
  if (modal) {
    modal.classList.remove('open');
  }
}

// --- Interactive Console Command Suggestions & Autocomplete ---
function updateConsoleSuggestions() {
  const input = document.getElementById('console-input');
  const listEl = document.getElementById('console-suggestions-list');
  if (!input || !listEl) return;

  const value = input.value.trim().toLowerCase();
  listEl.innerHTML = '';

  // Get active targets (domains/IPs) from unlocked challenges
  const activeTargets = new Set();
  
  // Go through all stages and collect relevant domains and IPs
  Object.keys(CHALLENGE_SOLUTIONS).forEach(challengeId => {
    const solution = CHALLENGE_SOLUTIONS[challengeId];
    if (solution.domains) {
      solution.domains.forEach(d => { if (d && d !== "N/A" && d !== "") activeTargets.add(d); });
    }
    if (solution.ips) {
      solution.ips.forEach(ip => { if (ip && ip !== "N/A" && ip !== "") activeTargets.add(ip); });
    }
  });

  const targets = Array.from(activeTargets);

  if (value === '') {
    // Default commands suggestions
    const defaults = ['help', 'netstat', 'threatfeed', 'systeminfo'];
    defaults.forEach(cmd => {
      const btn = createSuggestionBadge(cmd, () => {
        input.value = cmd;
        input.focus();
        updateConsoleSuggestions();
      });
      listEl.appendChild(btn);
    });
  } else {
    const tokens = value.split(/\s+/);
    const cmd = tokens[0];
    
    if (['dns', 'dnssec', 'whois'].includes(cmd)) {
      if (consoleErrorCount < 2) {
        const btn = createSuggestionBadge("[enter domain here]", null, true);
        listEl.appendChild(btn);
      } else {
        // Suggest domains
        targets.forEach(t => {
          if (!t.includes('.')) return; // skip IPs for DNS commands
          const suggestionText = `${cmd} ${t}`;
          const btn = createSuggestionBadge(t, () => {
            input.value = suggestionText;
            input.focus();
            updateConsoleSuggestions();
          });
          listEl.appendChild(btn);
        });
      }
    } else if (cmd === 'block') {
      if (consoleErrorCount < 2) {
        const btn = createSuggestionBadge("[enter IP here]", null, true);
        listEl.appendChild(btn);
      } else {
        // Suggest IPs to block
        targets.forEach(t => {
          if (t.includes('.')) {
            const isIp = !/[a-zA-Z]/.test(t);
            if (isIp) {
              const suggestionText = `block ${t}`;
              const btn = createSuggestionBadge(t, () => {
                input.value = suggestionText;
                input.focus();
                updateConsoleSuggestions();
              });
              listEl.appendChild(btn);
            }
          }
        });
      }
    } else if (cmd === 'lookup') {
      if (consoleErrorCount < 2) {
        const btn = createSuggestionBadge("[enter name here]", null, true);
        listEl.appendChild(btn);
      } else {
        // Suggest names from our directory
        const names = ["sarah", "sterling", "finance", "billing", "support"];
        names.forEach(n => {
          const suggestionText = `lookup ${n}`;
          const btn = createSuggestionBadge(n, () => {
            input.value = suggestionText;
            input.focus();
            updateConsoleSuggestions();
          });
          listEl.appendChild(btn);
        });
      }
    } else {
      // Filter commands matching what they typed
      const commands = ['help', 'systeminfo', 'netstat', 'block', 'lookup', 'whois', 'dns', 'headers', 'decrypt', 'threatfeed', 'dnssec', 'ids', 'clear'];
      const matches = commands.filter(c => c.startsWith(cmd));
      if (matches.length > 0) {
        matches.forEach(m => {
          const btn = createSuggestionBadge(m, () => {
            input.value = m + ' ';
            input.focus();
            updateConsoleSuggestions();
          });
          listEl.appendChild(btn);
        });
      } else {
        listEl.innerHTML = `<span style="color: var(--text-muted)">No suggestions. Type <code style="color: var(--color-cyan)">help</code> for commands list.</span>`;
      }
    }
  }
}

function createSuggestionBadge(text, onClick, isHint = false) {
  const btn = document.createElement('button');
  btn.style.background = isHint ? 'rgba(234, 179, 8, 0.05)' : 'rgba(255,255,255,0.05)';
  btn.style.border = isHint ? '1px dashed rgba(234, 179, 8, 0.3)' : '1px solid rgba(255,255,255,0.1)';
  btn.style.borderRadius = '4px';
  btn.style.color = isHint ? '#eab308' : 'var(--color-cyan)';
  btn.style.padding = '0.15rem 0.4rem';
  btn.style.fontSize = '0.65rem';
  btn.style.cursor = isHint ? 'default' : 'pointer';
  btn.style.fontFamily = 'var(--font-mono)';
  btn.style.transition = 'all 0.15s ease';
  btn.style.outline = 'none';
  
  btn.innerText = text;
  
  if (!isHint) {
    btn.addEventListener('mouseover', () => {
      btn.style.background = 'rgba(0, 242, 254, 0.1)';
      btn.style.borderColor = 'var(--color-cyan)';
    });
    btn.addEventListener('mouseout', () => {
      btn.style.background = 'rgba(255,255,255,0.05)';
      btn.style.borderColor = 'rgba(255,255,255,0.1)';
    });
    
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      onClick();
    });
  } else {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
    });
  }
  
  return btn;
}

