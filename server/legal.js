'use strict';

function legalShell(title, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${title} — MyRoom</title>
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png"/>
<link rel="icon" type="image/svg+xml" href="/assets/myroom-icon-app.svg"/>
<link rel="icon" href="/favicon.ico"/>
<style>
  :root { --blue:#1F6EB6; --deep:#214C9A; --paper:#F4F1EC; --ink:#26221F; --muted:#6B635C; }
  * { box-sizing:border-box; }
  body { margin:0; font:600 15px/1.65 system-ui,-apple-system,sans-serif; background:var(--paper); color:var(--ink); }
  header { background:linear-gradient(180deg,var(--blue),var(--deep)); color:#fff; padding:16px 24px; display:flex; align-items:center; justify-content:space-between; }
  header a { color:#fff; text-decoration:none; font-weight:800; }
  main { max-width:760px; margin:28px auto 64px; background:#fff; border-radius:20px; padding:32px; box-shadow:0 8px 30px rgba(38,34,31,.08); }
  h1 { margin:0 0 6px; font-size:28px; color:var(--deep); }
  .updated { color:var(--muted); font-size:13px; margin:0 0 22px; }
  h2 { margin:24px 0 8px; font-size:18px; color:var(--blue); }
  p, li { color:#3C3631; }
  footer { text-align:center; padding:18px; font-size:13px; color:var(--muted); }
  footer a { color:var(--blue); text-decoration:none; margin:0 8px; }
</style>
</head>
<body>
<header>
  <a href="/">← Back to MyRoom</a>
  <span>MyRoom Legal &amp; Safety</span>
</header>
<main>
  ${bodyHtml}
</main>
<footer>
  © ${new Date().getFullYear()} MyRoom ·
  <a href="/privacy">Privacy Policy</a> ·
  <a href="/terms">Terms of Service</a> ·
  <a href="/contact">Contact &amp; Safety</a>
</footer>
</body>
</html>`;
}

function privacyHtml(contactEmail) {
  return legalShell('Privacy Policy', `
    <h1>Privacy Policy</h1>
    <p class="updated">Effective Date: 2026 · MyRoom</p>
    <p>MyRoom is built for nostalgic social expression — not surveillance capitalism. Here is what we collect, why we collect it, and how you stay in control.</p>
    <h2>1. Information We Collect</h2>
    <ul>
      <li><b>Account details:</b> Your display name, handle, email address, optional phone number (profile field only unless SMS login is enabled), and a salted cryptographic hash (scrypt) of your password. We never store plaintext passwords.</li>
      <li><b>Your Room &amp; Content:</b> Pins, comments, guestbook entries, MyFamily entries (respecting your Public/Private setting), Room Studio themes, uploaded background images, direct messages, and Top 8/Top 3 interaction counts.</li>
      <li><b>Essential session cookie:</b> One <code>HttpOnly</code>, <code>SameSite=Lax</code> cookie to keep you signed in. We do not use third-party advertising trackers.</li>
    </ul>
    <h2>2. MyFamily Privacy</h2>
    <p>When your MyFamily setting is <b>Private</b>, your family member names are withheld at the server API level and are never sent to other visitors.</p>
    <h2>3. Music Connectors</h2>
    <p>If you link a music provider via OAuth (such as Spotify when configured), we store only encrypted access tokens and your chosen display label. Demo connectors are clearly labeled and do not contact external music accounts.</p>
    <h2>4. Your Rights (Export &amp; Deletion)</h2>
    <p>You can export a full JSON copy of your account data or permanently delete your account at any time inside <b>Settings → Account &amp; Data</b>. Deleting your account permanently removes your profile, sessions, Pins, guestbook entries, messages, MyFamily list, and theme from our database.</p>
    <h2>5. Age Requirement (COPPA)</h2>
    <p>MyRoom is intended for users aged 13 and older. We do not knowingly collect personal information from children under 13.</p>
    <h2>6. Contact</h2>
    <p>Privacy questions or data requests: <a href="mailto:${contactEmail}">${contactEmail}</a>.</p>
  `);
}

function termsHtml(contactEmail) {
  return legalShell('Terms of Service', `
    <h1>Terms of Service</h1>
    <p class="updated">Effective Date: 2026 · MyRoom</p>
    <p>Welcome to MyRoom. By creating an account or using MyRoom, you agree to these terms.</p>
    <h2>1. Eligibility</h2>
    <p>You must be at least 13 years old (or the minimum digital consent age in your jurisdiction) to create a MyRoom account.</p>
    <h2>2. Your Content &amp; Room Customization</h2>
    <p>You own the Pins, guestbook messages, and customizations you create on MyRoom. You grant MyRoom a limited license to host and display your content as needed to operate the service. Room Studio HTML and CSS are sanitized and scoped server-side to protect all members from malicious code.</p>
    <h2>3. Community Rules (Be Weird, Be Kind)</h2>
    <ul>
      <li>No harassment, hate speech, threats, doxxing, or non-consensual intimate imagery.</li>
      <li>No illegal content, spam, credential harvesting, or attempts to bypass Room Studio sanitization or security controls.</li>
      <li>Use the built-in <b>Report</b> and <b>Block</b> tools if someone crosses the line.</li>
    </ul>
    <h2>4. The First Friend Rule</h2>
    <p>Every MyRoom member is automatically connected with founder Chase Dillard (@chasedillard) as their first friend when joining, in the spirit of the classic web.</p>
    <h2>5. Moderation &amp; Enforcement</h2>
    <p>We review reports and may remove violating content or suspend accounts that harm the community. Report urgent safety issues to <a href="mailto:${contactEmail}">${contactEmail}</a>.</p>
  `);
}

function contactHtml(contactEmail) {
  return legalShell('Contact & Trust/Safety', `
    <h1>Contact &amp; Trust / Safety</h1>
    <p class="updated">MyRoom Community &amp; Moderation</p>
    <p>Need help with your account, want to report abuse, or have a copyright/privacy request?</p>
    <ul>
      <li><b>In-app reporting:</b> Tap the <code>•••</code> menu on any Pin, Room, or Guestbook entry to submit a report or block a user immediately.</li>
      <li><b>Moderation &amp; Safety email:</b> <a href="mailto:${contactEmail}">${contactEmail}</a></li>
      <li><b>Data Export &amp; Account Deletion:</b> Available self-serve inside <b>Settings → Account &amp; Data</b> once signed in.</li>
    </ul>
  `);
}

module.exports = { privacyHtml, termsHtml, contactHtml };
