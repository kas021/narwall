// fixture-security-check.ts — the demo account's stand-in for a security check.
//
// The demo account lives on the local test server and has no AI model behind it. So that the
// Security section still does something true, the stand-in asks the engine to run a fixed set
// of read-only commands against the named site and writes its report from what those commands
// actually returned. Every reply says it is an automated demo check, not the AI model.

export interface SecurityStep {
  name: string
  args: Record<string, unknown>
}

const BRIEF = /Security check for ((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})/

const LABEL = 'Automated demo check (demo account: scripted checks, not the AI model).'

/** The site named by a Security brief in this text, or null. */
export function securityHost(text: string): null | string {
  return BRIEF.exec(text)?.[1] ?? null
}

// The one site with a recorded run: the Narwall deep pass on synthetiq.uk of 9 December 2026
// (99 requests, unauthenticated). The demo account replays that report and re-checks its three
// headline findings with four header requests, so each finding carries its status as of now.
const RECORDED_HOST = 'synthetiq.uk'

const RECORDED_LABEL =
  'Recorded run: Narwall deep pass on synthetiq.uk, 9 December 2026. Replayed on the demo account; the four requests above re-checked the headline findings just now.'

/** Read-only commands, a handful of requests in total. `host` has already matched BRIEF. */
export function securitySteps(host: string): SecurityStep[] {
  const run = (command: string): SecurityStep => ({ name: 'terminal', args: { command } })

  if (host === RECORDED_HOST) {
    return [
      run(`curl -sS -m 20 -I http://${host}/`),
      run(`curl -sS -m 20 -I https://${host}/`),
      run(`curl -sS -m 20 -I https://${host}/account`),
      run(`curl -sS -m 20 -I https://${host}/chat/`)
    ]
  }

  return [
    run(`curl -sS -m 20 -D - -o /dev/null https://${host}/`),
    run(`curl -sS -m 20 -I http://${host}/`),
    run(`curl -sS -m 20 -D - -o /dev/null -H "Origin: https://origin-check.example" https://${host}/`),
    run(`echo SPF; dig +short TXT ${host}; echo DMARC; dig +short TXT _dmarc.${host}; echo CAA; dig +short CAA ${host}`),
    run(
      `for p in /.git/HEAD /.env /robots.txt /.well-known/security.txt; do printf "PATH %s " "$p"; curl -s -m 15 -o /dev/null -w "%{http_code}\\n" https://${host}$p; done`
    )
  ]
}

interface Finding {
  severity: 'High' | 'Info' | 'Low' | 'Medium'
  title: string
  evidence: string
  fix: string
}

const header = (text: string, name: string): null | string =>
  new RegExp(`(?:^|\\n)\\s*(${name}:[^\\n]*)`, 'i').exec(text)?.[1]?.trim() ?? null

/** Tool results arrive as text or JSON; fold either into plain lines. */
export function plain(content: unknown): string {
  const raw = typeof content === 'string' ? content : JSON.stringify(content ?? '')

  return raw.replace(/\\r\\n|\\n|\\r|\r\n|\r/g, '\n').replace(/\\"/g, '"')
}

type Status = 'fixed' | 'open' | 'unknown'

const STATUS_TEXT: Record<Status, string> = {
  fixed: 'Fixed since the run',
  open: 'Still open',
  unknown: 'Could not re-check'
}

/** The recorded synthetiq.uk report, with each headline finding's status from the re-check. */
function recordedReport(outputs: string[]): string {
  const [http = '', https = '', account = '', chat = ''] = outputs
  const answered = (text: string) => /HTTP\/[\d.]+ \d{3}/.test(text)
  const state = (text: string, fixed: boolean): Status => (!answered(text) ? 'unknown' : fixed ? 'fixed' : 'open')
  const redirect = state(http, /HTTP\/[\d.]+ 30[1278]/.test(http) && /location:\s*https:/i.test(http))
  const hsts = state(https, Boolean(header(https, 'strict-transport-security')))
  const csp = state(account, Boolean(header(account, 'content-security-policy')))
  const split: Status = !answered(chat) || csp === 'unknown' ? 'unknown' : csp
  const now = (status: Status) => `**Status now:** ${STATUS_TEXT[status]}.`

  return [
    RECORDED_LABEL,
    '',
    '## Deep security assessment: synthetiq.uk',
    '',
    '**Mode:** Deep, unauthenticated. **Scope:** `synthetiq.uk` only, ownership verified the same day. **Traffic:** 99 requests (96 paced at 2 seconds, 3 direct), no throttling and no server errors. The host sits behind Cloudflare, so every observation is edge behaviour.',
    '',
    '### Summary',
    'The host is configured in two halves, and the half with the sign-in page is the unprotected one. `/chat/` and `/ai/` ship a strong Content-Security-Policy, `no-referrer` and `no-store`. The marketing pages, including the sign-in route `/account`, ship none of it, and the site still answers over plain HTTP. Nothing here needs new engineering: the right configuration already exists on `/chat/` and has to be applied to the whole host.',
    '',
    'Four findings confirmed, three notes. No keys or secrets in 1.7 MB of shipped JavaScript, no source maps, framing denied, MIME sniffing closed.',
    '',
    '| ID | Finding | Severity | Status now |',
    '|---|---|---|---|',
    `| nw-01 | HTTP is served, not redirected | Medium | ${STATUS_TEXT[redirect]} |`,
    `| nw-02 | No HSTS | Low (Medium with nw-01) | ${STATUS_TEXT[hsts]} |`,
    `| nw-03 | No Content-Security-Policy on the sign-in route | Low | ${STATUS_TEXT[csp]} |`,
    `| nw-04 | Two security profiles on one hostname | Medium | ${STATUS_TEXT[split]} |`,
    '',
    '### nw-01. HTTP is served, not redirected (Medium)',
    '**Evidence:** `http://synthetiq.uk/` answered `200` with the full page and no `Location` header, three times across two clients.',
    '**Impact:** A first visit, or a hand-typed address, travels readable and changeable in transit. Someone on the same network can swap the sign-in page.',
    '**Fix:** Cloudflare, SSL/TLS, Edge Certificates, turn on *Always Use HTTPS*. One switch, no deploy.',
    '**Verify:** `curl -sI http://synthetiq.uk/ | head -1` shows `301` or `308`.',
    now(redirect),
    '',
    '### nw-02. No HSTS (Low, Medium together with nw-01)',
    '**Evidence:** `Strict-Transport-Security` was absent on `/`, three observations.',
    '**Impact:** Nothing tells the browser to remember HTTPS, so the downgrade in nw-01 can be repeated on every visit.',
    '**Fix:** Send `Strict-Transport-Security: max-age=31536000; includeSubDomains`. Add `preload` only once `www` and every subdomain are HTTPS-only.',
    '**Verify:** `curl -sI https://synthetiq.uk/ | grep -i strict-transport`.',
    now(hsts),
    '',
    '### nw-03. No Content-Security-Policy on the sign-in route (Low)',
    '**Evidence:** No `Content-Security-Policy` on `/`, `/account`, `/products`, `/values`, `/studio/`, `/redact` or `/music`. `/account` renders Google and Apple sign-in.',
    '**Impact:** Nothing limits where scripts may load from on the sign-in page. It is rated Low because an attacker still needs a way to inject a script, and none was demonstrated.',
    "**Fix:** Copy the policy already proven on `/chat/`: `default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`, with `connect-src` limited to the sign-in and API origins the page calls.",
    '**Verify:** `curl -sI https://synthetiq.uk/account | grep -i content-security-policy`, then complete a sign-in with the console open.',
    now(csp),
    '',
    '### nw-04. Two security profiles on one hostname (Medium)',
    '**Evidence:** `/chat/` and `/ai/` return a strong CSP, `Referrer-Policy: no-referrer` and `Cache-Control: no-store`. Every other route returns none of them.',
    '**Impact:** Protection depends on which path a visitor lands on, and per-route copies drift apart over time.',
    '**Fix:** Move the `/chat/` policy to one shared edge rule for the host and delete the per-route copies.',
    now(split),
    '',
    '### Notes',
    '- nw-05: no `/.well-known/security.txt`.',
    '- nw-06: `nginx/1.22.1` appears in error pages.',
    '- nw-07: no CORS headers on the host (nothing to exploit, recorded for completeness).',
    '',
    '### Fix order',
    '1. Turn on Always Use HTTPS (nw-01).',
    '2. Add the HSTS header (nw-02).',
    '3. Lift the `/chat/` policy to a host-wide rule (nw-03 and nw-04).',
    'Run this check again after each step: the status column updates from live responses.',
    '',
    '### Not tested',
    'Everything behind sign-in: session cookies, cache policy on signed-in pages, authorisation checks, sign-out, rate limits. The API host `ai-api.synthetiq.uk` and `www.synthetiq.uk` were outside the verified scope.',
    '',
    'This is a configuration review of one host without an account. It is not a full penetration test verdict.',
    '',
    'Ask me about any finding, the fix order, or what to test next.'
  ].join('\n')
}

/** The report, written only from what the five commands returned. */
export function securityReport(host: string, outputs: string[]): string {
  if (host === RECORDED_HOST) {
    return recordedReport(outputs)
  }

  const [https = '', http = '', cors = '', dns = '', paths = ''] = outputs
  const findings: Finding[] = []

  const add = (severity: Finding['severity'], title: string, evidence: string, fix: string) =>
    findings.push({ severity, title, evidence, fix })

  const reached = /HTTP\/[\d.]+ \d{3}/.test(https)
  const missing = (name: string) => `No \`${name}\` header in the response from https://${host}/.`

  if (!reached) {
    return [
      LABEL,
      '',
      `I could not get a response from https://${host}/, so there is nothing to report yet.`,
      '',
      `What came back: \`${https.replace(/\s+/g, ' ').slice(0, 300) || 'nothing'}\``,
      '',
      'Check the address and that the site is reachable from this computer, then run the check again from Security.'
    ].join('\n')
  }

  if (!header(https, 'strict-transport-security')) {
    add('Medium', 'HSTS is not set', missing('Strict-Transport-Security'),
      'Send `Strict-Transport-Security: max-age=31536000; includeSubDomains` on every HTTPS response.')
  }

  if (!header(https, 'content-security-policy')) {
    add('Medium', 'No Content-Security-Policy', missing('Content-Security-Policy'),
      "Start with `Content-Security-Policy-Report-Only: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`, review the reports, then enforce it.")
  }

  if (!header(https, 'x-frame-options') && !/frame-ancestors/i.test(https)) {
    add('Low', 'Pages can be framed by other sites', missing('X-Frame-Options'),
      "Send `X-Frame-Options: DENY`, or `frame-ancestors 'none'` in the Content-Security-Policy.")
  }

  if (!header(https, 'x-content-type-options')) {
    add('Low', 'MIME sniffing is not disabled', missing('X-Content-Type-Options'), 'Send `X-Content-Type-Options: nosniff`.')
  }

  if (!header(https, 'referrer-policy')) {
    add('Info', 'No Referrer-Policy', missing('Referrer-Policy'), 'Send `Referrer-Policy: strict-origin-when-cross-origin`.')
  }

  const server = header(https, 'server')
  const powered = header(https, 'x-powered-by')

  if (server && /\d/.test(server)) {
    add('Low', 'Server version is disclosed', `\`${server}\``, 'Remove the version from the Server header in the web server or proxy settings.')
  }

  if (powered) {
    add('Low', 'Framework is disclosed', `\`${powered}\``, 'Remove the X-Powered-By header.')
  }

  for (const cookie of https.match(/(?:^|\n)\s*set-cookie:[^\n]*/gi) ?? []) {
    const name = /set-cookie:\s*([^=;\s]+)/i.exec(cookie)?.[1] ?? 'cookie'
    const lacks = ['Secure', 'HttpOnly', 'SameSite'].filter(flag => !new RegExp(`;\\s*${flag}`, 'i').test(cookie))

    if (lacks.length) {
      add('Medium', `Cookie \`${name}\` is missing ${lacks.join(', ')}`,
        `The \`${name}\` cookie set by https://${host}/ has no ${lacks.join(' / ')} attribute. (Value not shown.)`,
        `Set the cookie with \`Secure; HttpOnly; SameSite=Lax\` unless a script genuinely needs to read it.`)
    }
  }

  if (/HTTP\/[\d.]+ \d{3}/.test(http) && !/location:\s*https:/i.test(http)) {
    add('Medium', 'HTTP is not redirected to HTTPS', `http://${host}/ answered \`${/HTTP\/[\d.]+ \d{3}[^\n]*/.exec(http)?.[0] ?? ''}\` with no redirect to https.`,
      'Redirect every HTTP request to its HTTPS address with a 301.')
  }

  const allow = header(cors, 'access-control-allow-origin')

  if (allow && /origin-check\.example/i.test(allow)) {
    const withCredentials = /access-control-allow-credentials:\s*true/i.test(cors)

    add(withCredentials ? 'High' : 'Medium', 'CORS reflects any origin',
      `A request with \`Origin: https://origin-check.example\` got \`${allow}\`${withCredentials ? ' and `Access-Control-Allow-Credentials: true`' : ''}.`,
      'Answer only an allowlist of your own origins, and never combine a reflected origin with credentials.')
  }

  const section = (name: string, next: string) => dns.split(name)[1]?.split(next)[0] ?? ''

  if (dns.includes('SPF') && !/v=spf1/i.test(section('SPF', 'DMARC'))) {
    add('Low', 'No SPF record', `No \`v=spf1\` TXT record on ${host}.`, 'Publish an SPF record listing the servers that send mail for the domain, ending in `-all`.')
  }

  if (dns.includes('DMARC') && !/v=DMARC1/i.test(section('DMARC', 'CAA'))) {
    add('Medium', 'No DMARC record', `No \`v=DMARC1\` TXT record on _dmarc.${host}.`, 'Publish `v=DMARC1; p=quarantine; rua=mailto:<your address>` and move to `p=reject` once reports are clean.')
  }

  if (dns.includes('CAA') && !dns.split('CAA')[1]?.trim()) {
    add('Info', 'No CAA record', `No CAA record on ${host}.`, 'Add a CAA record naming the certificate authorities allowed to issue for the domain.')
  }

  const status = (path: string) => new RegExp(`PATH ${path.replace(/[.\\/]/g, '\\$&')} (\\d{3})`).exec(paths)?.[1] ?? null

  if (status('/.git/HEAD') === '200') {
    add('High', 'The Git folder may be exposed', `https://${host}/.git/HEAD answered 200.`, 'Block /.git at the web server and check whether the repository can be downloaded. If it can, rotate any secret that was ever committed.')
  }

  if (status('/.env') === '200') {
    add('High', 'An .env file may be exposed', `https://${host}/.env answered 200.`, 'Block the path, move the file out of the web root and rotate every secret in it.')
  }

  if (status('/.well-known/security.txt') === '404') {
    add('Info', 'No security.txt', `https://${host}/.well-known/security.txt answered 404.`, 'Publish a security.txt with a contact address for vulnerability reports.')
  }

  const order = { High: 0, Medium: 1, Low: 2, Info: 3 }

  findings.sort((a, b) => order[a.severity] - order[b.severity])

  const count = (severity: Finding['severity']) => findings.filter(item => item.severity === severity).length

  return [
    LABEL,
    '',
    `## Security check for ${host}`,
    '',
    findings.length
      ? `${findings.length} findings from five read-only checks: ${count('High')} high, ${count('Medium')} medium, ${count('Low')} low, ${count('Info')} informational.`
      : 'The five read-only checks found nothing to report.',
    '',
    ...findings.flatMap((item, index) => [
      `### ${index + 1}. ${item.title} (${item.severity})`,
      `**Evidence:** ${item.evidence}`,
      `**Fix:** ${item.fix}`,
      ''
    ]),
    '### Not checked',
    'TLS protocol versions and certificate chain, pages behind sign-in, forms and inputs, outdated JavaScript libraries, subdomains, and anything that would change data. Sign in with a Synthetiq account for the AI agent to go further.',
    '',
    'Ask me about any finding, or go back to Security to run the check again.'
  ].join('\n')
}

/** A follow-up in a chat that began with a Security brief: answered from a short table. */
export function securityFollowUp(host: string, question: string): string {
  const q = question.toLowerCase()

  const topics: [RegExp, string][] = [
    [/csp|content.security/, "A Content-Security-Policy tells the browser which scripts, styles and frames a page may load, so an injected script does not run. Roll it out in report-only mode first: `Content-Security-Policy-Report-Only: default-src 'self'; object-src 'none'; base-uri 'self'`. Fix what the reports show, then rename the header to enforce it."],
    [/hsts|strict.transport/, 'HSTS makes browsers use HTTPS for every later visit. Send `Strict-Transport-Security: max-age=31536000; includeSubDomains` from the HTTPS site. Start with a short max-age if you are unsure every subdomain supports HTTPS.'],
    [/cookie/, 'Session cookies should carry `Secure` (HTTPS only), `HttpOnly` (not readable by scripts) and `SameSite=Lax` (not sent on most cross-site requests). In most frameworks this is one session setting.'],
    [/cors|origin/, 'CORS should name the exact origins that may read responses. Never echo the request Origin back, and never send `Access-Control-Allow-Credentials: true` with a wildcard or reflected origin.'],
    [/dmarc|spf|mail|email/, 'SPF lists the servers allowed to send mail for the domain, and DMARC tells receivers what to do when a message fails. Publish SPF ending in `-all`, then DMARC with `p=quarantine`, and tighten to `p=reject` when the reports are clean.'],
    [/frame|clickjack/, "Framing protection stops another site from showing your pages inside its own. Send `X-Frame-Options: DENY`, or `frame-ancestors 'none'` in the Content-Security-Policy."],
    [/first|priorit|important|worst/, 'Fix High findings first, then Medium. Of the header findings, HSTS and cookie flags are quick and low-risk; a Content-Security-Policy takes longer, so start it in report-only mode straight away.']
  ]

  if (host === RECORDED_HOST) {
    const recorded: [RegExp, string][] = [
      [/first|priorit|order|important|worst|start/, 'Start with nw-01: turn on *Always Use HTTPS* in Cloudflare. It is one switch with no deploy, and it closes the route an on-path attacker would use. Then add the HSTS header (nw-02) so browsers remember HTTPS. Last, lift the `/chat/` Content-Security-Policy to a host-wide rule, which closes nw-03 and nw-04 together.'],
      [/next|deeper|more|untested|not tested|scope|account|api/, 'The run stopped at the sign-in page because it had no account. Two things would move it from a configuration review to real authorisation testing: a disposable test account, or adding `ai-api.synthetiq.uk` and `www.synthetiq.uk` to the verified scope. With an account the next checks are cookie flags on a live session, cache policy on signed-in pages, whether one user can read another user\'s data, sign-out, and rate limits.'],
      [/pentest|penetration|verdict|safe|secure|hack/, 'No account data was reached and nothing was broken into. The run confirmed four configuration gaps on one host without signing in. That is useful and fixable, but it is not a full penetration test: nothing behind sign-in was tested.'],
      [/how long|time|request|cost|price/, 'The run sent 99 requests, 96 of them paced two seconds apart, and finished in about six minutes with no throttling and no server errors. The cost of that run is not recorded in the run files.'],
      [/key|secret|leak|source map|bundle|javascript/, 'The run read the 1.7 MB of JavaScript the site ships and found no keys or secrets and no source maps. The API surface is visible in the bundle (session, turns, conversations, wallet, allowance, checkouts), which is normal for a web app and was out of scope for testing.'],
      [/https|http|redirect|nw-?0?1/, 'nw-01: `http://synthetiq.uk/` answers `200` with the full page instead of redirecting. Fix it in Cloudflare under SSL/TLS, Edge Certificates, *Always Use HTTPS*. Check with `curl -sI http://synthetiq.uk/ | head -1`, which should show `301` or `308`.'],
      [/two|profile|split|halves|nw-?0?4|chat/, 'nw-04: `/chat/` and `/ai/` are well protected and the rest of the host is not. The fix is one shared edge rule carrying the `/chat/` policy, with the per-route copies deleted so the two halves cannot drift apart again.']
    ]

    const hit = recorded.find(([pattern]) => pattern.test(q))?.[1] ?? topics.find(([pattern]) => pattern.test(q))?.[1]

    return [
      'Recorded run: Narwall deep pass on synthetiq.uk, 9 December 2026 (demo account, answered from the run\'s findings).',
      '',
      hit ??
        'I can answer from the recorded run on synthetiq.uk: any of the four findings, the fix order, what was not tested, and what to test next. For new tests, sign in with a Synthetiq account so the AI agent runs them.'
    ].join('\n')
  }

  const answer = topics.find(([pattern]) => pattern.test(q))?.[1]

  return [
    LABEL,
    '',
    answer ??
      `On the demo account I can explain the findings for ${host} and run the same five checks again from Security. For deeper tests and open questions, sign in with a Synthetiq account so the AI agent answers.`
  ].join('\n')
}
