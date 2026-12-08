export interface PhishingScenario {
  id: string;
  title: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  attachment?: string;
  linkPreview?: string;
  question: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type NetworkConceptId =
  | 'firewall'
  | 'vpn'
  | 'dns'
  | 'https'
  | 'ip'
  | '2fa';

export interface NetworkConcept {
  id: NetworkConceptId;
  title: string;
  shortDesc: string;
  deepDive: string;
  keyTakeaway: string;
}

export interface CyberChallenge {
  id: string;
  title: string;
  category: string;
  points: number;
  prompt: string;
  snippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PHISHING_SCENARIOS: PhishingScenario[] = [
  {
    id: 'phish-1',
    title: 'Urgent Account Suspension Notice',
    senderName: 'Northstar Security Team',
    senderEmail: 'alerts@northstar-verify-login.example.com',
    subject: 'ACTION REQUIRED: Account will be locked in 2 hours',
    body: 'We detected unusual sign-in activity. Verify your password and recovery code immediately at http://northstar-login-check.example.net/verify or your access will be permanently disabled.',
    linkPreview: 'http://northstar-login-check.example.net/verify',
    question: 'What is the strongest combination of red flags in this fictional message?',
    options: [
      { id: 'fake-urgent', label: 'Fake lookalike sender domain, unencrypted HTTP link, and artificial urgency' },
      { id: 'long-subject', label: 'The subject line uses uppercase letters' },
      { id: 'time-zone', label: 'It does not list the sender time zone' },
      { id: 'legit', label: 'No red flags — standard security alert' },
    ],
    correctOptionId: 'fake-urgent',
    explanation:
      'Attackers pair urgent 2-hour deadlines with lookalike domains (northstar-verify-login.example.com) and HTTP links to pressure users into entering credentials without checking the real domain.',
  },
  {
    id: 'phish-2',
    title: 'Unexpected Invoice Attachment',
    senderName: 'Billing Desk',
    senderEmail: 'billing@vendor-portal-mail.example.org',
    subject: 'Overdue Invoice #INV-99210 — Immediate Review',
    body: 'Please open the attached executable archive right away to confirm our updated bank wire details before late fees apply.',
    attachment: 'Invoice_99210_Details.zip.exe',
    question: 'Why should this fictional attachment never be opened?',
    options: [
      { id: 'double-ext', label: 'Double extension (.zip.exe) disguises an executable program as a harmless file' },
      { id: 'file-num', label: 'Invoice numbers cannot have five digits' },
      { id: 'too-short', label: 'The email body has fewer than 50 words' },
      { id: 'safe-zip', label: 'Zip files are always automatically verified' },
    ],
    correctOptionId: 'double-ext',
    explanation:
      'Double file extensions like ".zip.exe" try to trick recipients into thinking a file is an archive or document when it is actually an executable program.',
  },
  {
    id: 'phish-3',
    title: 'Request for Sensitive PIN & One-Time Code',
    senderName: 'IT Helpdesk Support',
    senderEmail: 'it-desk-support@company-help.example.net',
    subject: 'Routine System Upgrade — Reply With Your 2FA Code',
    body: 'To keep your mailbox active during tonight’s maintenance, reply to this email with your current password and the 6-digit SMS code sent to your phone.',
    question: 'Which core rule exposes this fictional email as a phishing attempt?',
    options: [
      { id: 'never-ask', label: 'Legitimate support never asks you to share passwords or 2FA codes' },
      { id: 'maintenance', label: 'IT teams never perform maintenance at night' },
      { id: 'sms-length', label: 'Verification codes are always 12 characters long' },
      { id: 'reply-only', label: 'It is safe as long as you reply instead of clicking a link' },
    ],
    correctOptionId: 'never-ask',
    explanation:
      'No legitimate IT desk or service provider ever needs your password or one-time 2FA code. Sharing them gives an attacker direct access to your account.',
  },
  {
    id: 'phish-4',
    title: 'Spoofed Display Name Payroll Update',
    senderName: 'CEO · Elena Vance',
    senderEmail: 'randomuser9482@free-webmail.example.com',
    subject: 'Quick favor — need confidential tax PDF now',
    body: 'I am stuck in a board meeting and cannot call. Send the full employee roster and tax documents before 4 PM.',
    question: 'How can you spot this fictional impersonation attempt?',
    options: [
      { id: 'display-mismatch', label: 'Display name claims CEO, while actual email address uses an unrelated free domain' },
      { id: 'board-meeting', label: 'Executives never attend board meetings' },
      { id: 'pdf-format', label: 'PDF files cannot be emailed' },
      { id: 'time-4pm', label: '4 PM is outside business hours' },
    ],
    correctOptionId: 'display-mismatch',
    explanation:
      'Email display names can be set to anything. Always inspect the actual address inside the header and verify unusual sensitive requests through a trusted secondary channel.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topic: 'Password Security',
    question: 'Which practice creates the strongest protection for your online accounts?',
    options: [
      'Reusing one complex 12-character password across every site',
      'Using a unique, long passphrase per account stored in a password manager',
      'Appending the current year to your favorite word',
      'Changing the same password by one symbol each month',
    ],
    correctIndex: 1,
    explanation:
      'Unique long passphrases stop credential-stuffing attacks from cascading if a single website experiences a data breach.',
  },
  {
    id: 2,
    topic: 'Two-Factor Authentication',
    question: 'Why does Two-Factor Authentication (2FA) significantly reduce account takeovers?',
    options: [
      'It hides your username from search engines',
      'It automatically encrypts your hard drive',
      'It requires a second independent proof beyond just your password',
      'It blocks all spam emails from reaching your inbox',
    ],
    correctIndex: 2,
    explanation:
      'Even if a password is leaked, an attacker cannot sign in without your second factor (authenticator app or hardware key).',
  },
  {
    id: 3,
    topic: 'Phishing',
    question: 'Before clicking a link in an unexpected security alert email, what is the safest step?',
    options: [
      'Click the link in incognito mode to stay protected',
      'Navigate directly to the service by typing its official bookmark or URL yourself',
      'Reply asking the sender to confirm they are real',
      'Forward the email to five coworkers first',
    ],
    correctIndex: 1,
    explanation:
      'Opening your own saved bookmark or typing the official address bypasses deceptive lookalike links completely.',
  },
  {
    id: 4,
    topic: 'Encryption',
    question: 'What is the key difference between Base64 encoding and real encryption?',
    options: [
      'Base64 requires a secret private key to decode',
      'Encryption protects confidentiality with keys; Base64 only reformats data openly',
      'Base64 is stronger than AES-256 on mobile devices',
      'There is no difference—they are interchangeable terms',
    ],
    correctIndex: 1,
    explanation:
      'Anyone can decode Base64 instantly with zero secret key. Real encryption relies on cryptographic algorithms and secret keys.',
  },
  {
    id: 5,
    topic: 'HTTPS',
    question: 'What does a valid HTTPS connection guarantee between your browser and a website?',
    options: [
      'The website company is 100% trustworthy and scam-free',
      'Traffic in transit is encrypted and the server holds a valid TLS certificate for that domain',
      'Your computer is permanently immune to malware',
      'No cookies are ever stored in your browser',
    ],
    correctIndex: 1,
    explanation:
      'HTTPS encrypts data in transit using TLS and authenticates the domain name—though you still must verify the domain itself is genuine.',
  },
  {
    id: 6,
    topic: 'Malware Awareness',
    question: 'Which habit is most effective for defending against common malware infections?',
    options: [
      'Keeping your OS and software updated and downloading only from trusted official sources',
      'Turning off automatic security updates to save bandwidth',
      'Opening unknown email attachments only on weekends',
      'Disabling your browser built-in protection warnings',
    ],
    correctIndex: 0,
    explanation:
      'Timely security patches close known vulnerabilities, and sticking to verified official software sources prevents trojanized installers.',
  },
  {
    id: 7,
    topic: 'Safe Browsing',
    question: 'You connect to free public Wi-Fi at an airport cafe. Which precaution helps protect your session?',
    options: [
      'Disable HTTPS checks in browser settings',
      'Prefer trusted cellular data or a reputable VPN, and stick to HTTPS websites',
      'Log into sensitive banking dashboards without lock screen enabled',
      'Accept all unknown network certificate warnings',
    ],
    correctIndex: 1,
    explanation:
      'Public Wi-Fi networks can be monitored or spoofed. Using a trusted VPN and verifying HTTPS certificates keeps your session shielded.',
  },
  {
    id: 8,
    topic: 'Privacy',
    question: 'How does the Principle of Least Privilege apply to everyday digital privacy?',
    options: [
      'Sharing full location history with every app for convenience',
      'Granting apps and accounts only the minimum permissions and data they actually need',
      'Making all social profiles public by default',
      'Saving passwords in plain text notes for fast access',
    ],
    correctIndex: 1,
    explanation:
      'Limiting app permissions (camera, location, contacts) and third-party OAuth access minimizes exposure if an app is compromised.',
  },
  {
    id: 9,
    topic: 'Network Security',
    question: 'What is the primary job of a firewall in a home or enterprise network?',
    options: [
      'Generating stronger Wi-Fi passwords automatically',
      'Inspecting and filtering incoming and outgoing network traffic based on security rules',
      'Increasing your internet download speed above your ISP cap',
      'Replacing the need for website logins',
    ],
    correctIndex: 1,
    explanation:
      'Firewalls act as a rule-based checkpoint that permits safe traffic while blocking unauthorized ports and suspicious connections.',
  },
  {
    id: 10,
    topic: 'Digital Identity',
    question: 'Which practice best protects your long-term digital identity?',
    options: [
      'Using your real birthdate and home address as public security questions',
      'Monitoring breach alerts, locking down recovery emails with 2FA, and limiting public PII',
      'Posting photos of ID cards or boarding passes online',
      'Connecting every app to one shared unprotected email without backup codes',
    ],
    correctIndex: 1,
    explanation:
      'Your recovery email is the root of your digital identity—protecting it with strong unique credentials and 2FA blocks account hijacking.',
  },
];

export const NETWORK_CONCEPTS: NetworkConcept[] = [
  {
    id: 'firewall',
    title: 'Firewall',
    shortDesc: 'Filters incoming and outgoing network packets using explicit security rules.',
    deepDive:
      'Acts like a strict checkpoint between your device and external networks, blocking unexpected inbound ports while allowing approved traffic.',
    keyTakeaway: 'Keep your OS firewall active and close unused listening ports.',
  },
  {
    id: 'vpn',
    title: 'VPN',
    shortDesc: 'Creates an encrypted tunnel between your device and a remote server.',
    deepDive:
      'Prevents local Wi-Fi eavesdroppers from inspecting your traffic on untrusted public networks by wrapping packets inside strong encryption.',
    keyTakeaway: 'Helpful on public Wi-Fi; still pair with HTTPS and strong login hygiene.',
  },
  {
    id: 'dns',
    title: 'DNS',
    shortDesc: 'Translates human-friendly domain names into numeric IP addresses.',
    deepDive:
      'Works like the internet address book. Encrypted DNS (DoH/DoT) prevents local observers from snooping on which domains your device looks up.',
    keyTakeaway: 'Use DNS-over-HTTPS (DoH) or trusted resolvers to guard lookup privacy.',
  },
  {
    id: 'https',
    title: 'HTTPS',
    shortDesc: 'Secures web browsing by encrypting data in transit with TLS certificates.',
    deepDive:
      'Verifies you are talking to the domain shown in the address bar and stops third parties on the path from reading or tampering with pages.',
    keyTakeaway: 'Never enter credentials on an unencrypted HTTP form.',
  },
  {
    id: 'ip',
    title: 'IP Address',
    shortDesc: 'Unique numeric label assigned to each device connected to a network.',
    deepDive:
      'Allows routers to route packets to the right destination. Public IPs identify your network gateway externally, while private IPs work inside your LAN.',
    keyTakeaway: 'Private IPs (like 192.168.x.x) stay local behind your router NAT.',
  },
  {
    id: '2fa',
    title: 'Two-Factor Authentication',
    shortDesc: 'Adds a second verification step beyond just typing your password.',
    deepDive:
      'Combines something you know (password) with something you have (authenticator app TOTP or FIDO2 hardware key) to block stolen-password logins.',
    keyTakeaway: 'Prefer authenticator apps or security keys over SMS whenever offered.',
  },
];

export const CYBER_CHALLENGES: CyberChallenge[] = [
  {
    id: 'chal-email',
    title: 'Challenge 01 · Spot the Suspicious Email',
    category: 'Email Triage',
    points: 20,
    prompt: 'Which fictional sender header indicates an impersonation risk?',
    options: [
      'From: Campus Library <notices@university.example.edu>',
      'From: Security Alert <help@paypa1-account-support.example.com>',
      'From: Newsletter <digest@trusted-journal.example.org>',
      'From: Class Portal <updates@school-portal.example.edu>',
    ],
    correctIndex: 1,
    explanation:
      '"paypa1-account-support.example.com" swaps the letter "l" with the digit "1" (typosquatting), a classic phishing tactic.',
  },
  {
    id: 'chal-password',
    title: 'Challenge 02 · Find the Weak Password',
    category: 'Authentication',
    points: 20,
    prompt: 'Which fictional example below would be cracked fastest by an automated dictionary check?',
    options: [
      'cobalt-lantern-74-fjord!',
      '9#vR!k2$mP8qL@x4',
      'Password123!',
      'cedar*river*moon*89',
    ],
    correctIndex: 2,
    explanation:
      '"Password123!" is one of the first entries in every leaked-word and rule-based dictionary list despite having uppercase, digits, and a symbol.',
  },
  {
    id: 'chal-site',
    title: 'Challenge 03 · Identify the Secure Website',
    category: 'Web Safety',
    points: 20,
    prompt: 'You want to check your fictional bank portal. Which URL shows proper transport security and clean domain structure?',
    options: [
      'http://login.mybank-portal.example.com',
      'https://mybank.example.com/login',
      'https://mybank.example.com.verify-user.example.net',
      'http://192.0.2.44/bank/signin',
    ],
    correctIndex: 1,
    explanation:
      'Option B uses HTTPS directly on the true primary domain "mybank.example.com". Option C hides an unrelated domain ("verify-user.example.net") at the end!',
  },
  {
    id: 'chal-terms',
    title: 'Challenge 04 · Match the Security Term',
    category: 'Foundations',
    points: 20,
    prompt: 'Which definition accurately describes a cryptographic hash function (like SHA-256)?',
    options: [
      'A reversible text format used to attach images inside emails',
      'A one-way mathematical fingerprint that cannot be reversed back to the original input',
      'A tool that hides your public IP address on public Wi-Fi',
      'A network switch that assigns private IP addresses',
    ],
    correctIndex: 1,
    explanation:
      'Hashes produce a fixed-length fingerprint for integrity checks and password verification; they are strictly one-way, unlike Base64 or encryption.',
  },
  {
    id: 'chal-link',
    title: 'Challenge 05 · Detect the Suspicious Link',
    category: 'URL Inspection',
    points: 20,
    prompt: 'A fictional message button reads "Open Cloud Drive". Which inspected destination URL should raise an alert?',
    options: [
      'https://drive.cloudhost.example.com/shared/notes',
      'https://cloudhost.example.com/docs/overview',
      'https://cloudhost-secure-reset.example.org/auth?token=fake',
      'https://help.cloudhost.example.com/faq',
    ],
    correctIndex: 2,
    explanation:
      '"cloudhost-secure-reset.example.org" is an external hyphenated domain pretending to be cloudhost.example.com, not an official subdomain.',
  },
];
