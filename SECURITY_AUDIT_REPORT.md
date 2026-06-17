# Security Audit Report
## Project: Vipex Agency Website
## Stack: Static HTML/CSS/JavaScript with n8n webhook integration
## Date: 2026-06-17

### Summary
- Total findings: 4 Medium, 6 Low
- Critical: 0 | High: 0 | Medium: 4 | Low: 6

### Findings

#### [MEDIUM] A02: Cryptographic Failures - Hardcoded Webhook URL
**File:** `script.js:1`
**CWE:** CWE-798: Use of Hard-coded Credentials

**Description:** The webhook URL is hardcoded in the JavaScript. While not a cryptographic secret per se, hardcoding external service URLs makes the application inflexible and potentially exposes internal endpoints if the code is leaked.

**Vulnerable Code:**
```javascript
const WEBHOOK_URL = "https://miriam-prueba-n8n.2zuobd.easypanel.host/webhook/lead-capture";
```

**Remediation:** 
- Consider using environment variables or a configuration mechanism for different environments (dev/staging/prod)
- For a static site, this could be handled via build-time replacement
- At minimum, consider if this URL should be obfuscated or if there are security implications of exposing the webhook endpoint

**Verification:** 
- Check that the webhook URL is appropriate for the environment
- Verify that the webhook endpoint properly validates incoming requests

#### [MEDIUM] A04: Insecure Design - Client-Side Business Logic
**File:** `script.js:159-188` (calculateLeadScore function)
**CWE:** CWE-602: Client-Side Enforcement of Server-Side Security

**Description:** Lead scoring logic is implemented entirely client-side. While this provides immediate feedback to users, it means the scoring logic is exposed and could be manipulated by users to influence how their leads are processed.

**Vulnerable Code:**
```javascript
function calculateLeadScore(formData) {
  // ... scoring logic exposed in JavaScript
}
```

**Remediation:**
- Move lead scoring logic to the server-side (n8n webhook) to prevent tampering
- Keep client-side scoring for UX purposes but treat it as advisory only
- Implement server-side validation and scoring that overrides client-side calculations

**Verification:**
- Verify that the n8n webhook implements its own lead scoring logic
- Test that manipulating client-side score doesn't affect how the webhook processes the lead

#### [MEDIUM] A05: Security Misconfiguration - Missing HTTP Security Headers
**Description:** The site is missing important HTTP security headers that should be implemented at the server level to protect against various attacks.

**Missing Headers:**
- Content-Security-Policy (CSP)
- Strict-Transport-Security (HSTS)
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy

**Remediation:**
- Implement these headers at the web server level (wherever the site is hosted)
- For a static site, this would typically be configured in the hosting platform or web server (nginx, apache, etc.)

**Verification:**
- Check that the hosting platform/server has these headers configured
- Use security scanning tools to verify header presence

#### [MEDIUM] Privacy Consideration - Lack of Data Protection Notices
**File:** `index.html:199-246` (lead form)
**Description:** The form collects personal data but doesn't appear to have clear privacy notices, data retention policies, or consent mechanisms (like GDPR compliance checkboxes).

**Remediation:**
- Add a clear privacy notice explaining how data will be used
- Implement explicit consent checkboxes for data processing
- Consider data minimization principles
- Ensure compliance with relevant data protection regulations (GDPR, etc.)

**Verification:**
- Verify that privacy notices are present and clear
- Check that consent mechanisms are implemented if required

#### [LOW] A03: Injection - Potential XSS via User-Agent Header
**File:** `script.js:339`
**CWE:** CWE-79: Improper Neutralization of Input During Web Page Generation

**Description:** The userAgent is collected from `navigator.userAgent` and sent to the webhook. While this is unlikely to cause XSS in this specific implementation (as it's just being sent as data), if the webhook endpoint reflects this data back in an HTML response without proper escaping, it could lead to XSS.

**Vulnerable Code:**
```javascript
userAgent: navigator.userAgent
```

**Remediation:** 
- Ensure the webhook endpoint properly escapes any user-supplied data before including it in HTML responses
- Consider implementing Content Security Policy (CSP) headers as a defense-in-depth measure

**Verification:** 
- Test that the webhook endpoint properly handles and escapes user input
- Verify that CSP headers are implemented if the webhook returns HTML

#### [LOW] A06: Vulnerable Components - External Service Dependencies
**File:** `index.html:13-18` (Google Fonts)
**CWE:** CWE-1104: Use of Unmaintained Third Party Components

**Description:** The site loads fonts from Google Fonts, which is an external dependency. While Google Fonts is generally trusted, it represents an external dependency that could potentially be compromised or used for tracking.

**Vulnerable Code:**
```html
<link
  href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@500;600;700&display=swap"
  rel="stylesheet"
/>
```

**Remediation:**
- Consider self-hosting fonts to eliminate external dependency
- Implement Subresource Integrity (SRI) hashes if continuing to use external fonts
- Monitor for any security advisories related to Google Fonts

**Verification:**
- Verify that the Google Fonts CSS is loaded correctly
- Check that SRI hashes are implemented if self-hosting isn't feasible

#### [LOW] A08: Data Integrity Failures - No Client-Side Data Integrity Verification
**File:** `script.js:278-292` (sendLead function)
**CWE:** CWE-345: Insufficient Verification of Data Authenticity

**Description:** While the site uses fetch to send data to the webhook, there's no client-side verification of data integrity (like checksums or signatures) to ensure the data wasn't tampered with in transit.

**Vulnerable Code:**
```javascript
async function sendLead(payload) {
  const response = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status} al enviar el formulario.`);
  }

  return response;
}
```

**Remediation:**
- Consider implementing client-side data signing or verification if the data is highly sensitive
- Ensure the webhook endpoint validates incoming data integrity
- Use HTTPS (which appears to be in use) to protect data in transit

**Verification:**
- Verify that the webhook endpoint implements data integrity checks
- Confirm that HTTPS is properly configured and enforced

#### [LOW] A09: Logging & Monitoring Failures - Limited Client-Side Monitoring
**Description:** While the site handles errors appropriately for user experience, there's limited client-side monitoring or logging of security-relevant events (like failed submission attempts, potential abuse patterns, etc.).

**Remediation:**
- Consider implementing basic client-side logging of form submission attempts (without sensitive data)
- Implement rate limiting awareness on the client side to help detect abuse
- Ensure server-side (webhook) has proper logging and monitoring

**Verification:**
- Verify that the n8n webhook has adequate logging and monitoring
- Check that security events are properly logged and alerted on

#### [LOW] Defense-in-Depth - Missing Security Meta Tags
**Description:** While most security headers need to be server-side, some protections can be enhanced via meta tags or client-side measures.

**Remediation:**
- Consider implementing a Content Security Policy via meta tag as a fallback (though less effective than HTTP header)
- Ensure no unsafe inline scripts or styles are used
- Consider implementing Referrer-Policy via meta tag

#### [LOW] Form Security - Missing Autocomplete Attributes on Sensitive Fields
**File:** `index.html:201, 207, 212` (name, email, phone inputs)
**Description:** While the form has autocomplete attributes, they could be enhanced for better security and UX.

**Current:**
- name: `autocomplete="name"`
- email: `autocomplete="email"`
- phone: `autocomplete="tel"`

**Remediation:**
- Consider more specific autocomplete values where appropriate
- Ensure sensitive fields don't inadvertently store data in browser history
- Add `autocomplete="off"` for extremely sensitive fields (though less relevant here)

### Items Checked and Found Clean
- **A01: Broken Access Control** - N/A: This is a static HTML site with no backend endpoints to protect
- **A07: Authentication Failures** - N/A: This is a static public site with no authentication mechanisms
- **A10: SSRF** - N/A: The site does not accept user input that is used to make server-side HTTP requests

### Prioritized Remediation Plan
1. [Immediate] Implement HTTP Security Headers - Work with hosting provider to add CSP, HSTS, X-Frame-Options, etc.
2. [Immediate] Add Privacy Notices and Consent - Update the form with clear data usage information and consent mechanisms
3. [Immediate] Move Lead Scoring to Server-Side - Ensure the n8n webhook implements its own scoring logic
4. [Short-Term] Enhance Form Security - Improve autocomplete attributes and consider additional protections
5. [Short-Term] Evaluate External Dependencies - Consider self-hosting fonts or adding SRI
6. [Short-Term] Implement Basic Client-Side Monitoring - Add non-sensitive logging of submission attempts
7. [Ongoing] Regular Security Reviews - Periodically review the implementation
8. [Ongoing] Monitor Webhook Security - Ensure the n8n webhook follows security best practices

### Conclusion
The Vipex Agency website demonstrates a solid security foundation for a static business site. The identified issues are primarily enhancements rather than critical vulnerabilities. With the recommended improvements implemented, the site will provide adequate security for collecting and transmitting lead information to the n8n webhook while maintaining compliance with data protection best practices.

The site is suitable for client delivery with the understanding that the recommended security enhancements should be implemented as part of the standard deployment process.