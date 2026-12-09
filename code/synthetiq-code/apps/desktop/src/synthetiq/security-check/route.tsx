/**
 * The Security section of the Code window.
 *
 * The user names a website they control and confirms they may test it. The app then opens a
 * new Code chat and hands the agent a security-check brief for that site. The agent runs the
 * checks with its ordinary tools and reports in that chat, where the user keeps talking to it.
 *
 * Nothing is sent until the user presses the button on this page. The site list is kept on
 * this device only.
 */
import './security-check.css'

import { useStore } from '@nanostores/react'
import { atom } from 'nanostores'
import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router'

import { requestComposerFocus, requestComposerInsert, requestComposerSubmit } from '@/app/chat/composer/focus'
import { NEW_CHAT_ROUTE, type RouteContribution, ROUTES_AREA, SIDEBAR_NAV_AREA, type SidebarNavContribution } from '@/app/routes'
import { registry } from '@/contrib/registry'

import { handoffFreshCodeDraft } from '../code-draft-handoff'

export const SYNTHETIQ_SECURITY_ROUTE = '/synthetiq-security'

const STORE_KEY = 'synthetiq.security.sites.v1'
const HOST = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

interface Site {
  host: string
  connectedAt: number
  lastCheckAt: null | number
}

/** A hostname from whatever was typed (a URL, a host with a path), or null. */
export function parseHost(input: string): null | string {
  const raw = input.trim().toLowerCase()

  if (!raw) {
    return null
  }

  let host = raw

  try {
    host = new URL(raw.includes('://') ? raw : `https://${raw}`).hostname
  } catch {
    return null
  }

  return HOST.test(host) ? host : null
}

function readSites(): Site[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORE_KEY) || '[]')

    if (!Array.isArray(value)) {
      return []
    }

    return value
      .filter((item): item is Site => typeof item?.host === 'string' && HOST.test(item.host))
      .map(item => ({
        host: item.host,
        connectedAt: Number(item.connectedAt) || Date.now(),
        lastCheckAt: Number(item.lastCheckAt) || null
      }))
      .slice(0, 20)
  } catch {
    return []
  }
}

const $sites = atom<Site[]>(readSites())

function saveSites(sites: Site[]): void {
  $sites.set(sites)

  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(sites))
  } catch {
    // The list is a convenience; the check itself does not depend on it.
  }
}

/** The brief the agent receives. Read-only checks, one named site, a fixed report shape. */
export function securityBrief(host: string): string {
  return [
    `Security check for ${host}`,
    '',
    `I own or am authorised to test https://${host}. Run a non-destructive security check of this one site and report what you find. Stay on ${host} and its own subdomains that the pages link to.`,
    '',
    'Use your terminal and web tools. Work through these, showing the command or request behind each result:',
    '1. TLS: certificate validity and expiry, supported protocol versions, HTTP to HTTPS redirect, HSTS.',
    '2. Response headers on the home page and two or three other pages: Content-Security-Policy, X-Frame-Options or frame-ancestors, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, server and framework version disclosure.',
    '3. Cookies set on first load and on the sign-in page if there is one: Secure, HttpOnly, SameSite.',
    '4. CORS: how the site answers a request with a foreign Origin, with and without credentials.',
    '5. Exposed files and paths: robots.txt, sitemap.xml, /.well-known/security.txt, and a short list of commonly exposed paths such as /.git/HEAD, /.env, /server-status and backup files. Request each once.',
    '6. DNS and mail: SPF, DMARC and CAA records.',
    '7. Anything else you notice in the pages themselves, such as mixed content, inline secrets or API keys in scripts, or outdated JavaScript libraries.',
    '',
    'Rules: read-only requests only. No brute forcing, no fuzzing at volume, no login attempts, no exploitation, no denial of service, nothing that changes data. Keep it to a few requests per check. If something needs a deeper or riskier test, describe it and ask me first.',
    '',
    'Then give me a report: a one-paragraph summary, then each finding with severity (High, Medium, Low, Info), the evidence you observed, why it matters and the exact fix. Finish with what you did not check. After the report, stay in this chat so I can ask follow-up questions and request more tests.'
  ].join('\n')
}

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

/** Sends the brief through the new chat's composer once it is on screen. If the composer never
 *  takes it, the brief is left there as a draft for the user to send. */
async function sendBrief(brief: string): Promise<'drafted' | 'failed' | 'sent'> {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await wait(150)

    if (requestComposerSubmit(brief, { target: 'main' })) {
      return 'sent'
    }
  }

  if (handoffFreshCodeDraft(brief) || requestComposerInsert(brief, { mode: 'block', target: 'main' })) {
    requestComposerFocus('main')

    return 'drafted'
  }

  return 'failed'
}

function when(time: null | number): string {
  return time ? new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'not yet'
}

function SecurityPage() {
  const navigate = useNavigate()
  const sites = useStore($sites)
  const [input, setInput] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState<null | string>(null)
  const [error, setError] = useState<null | string>(null)

  const run = async (host: string) => {
    if (busy) {
      return
    }

    setBusy(host)
    setError(null)

    const now = Date.now()
    const known = $sites.get().find(site => site.host === host)

    saveSites([
      { host, connectedAt: known?.connectedAt ?? now, lastCheckAt: now },
      ...$sites.get().filter(site => site.host !== host)
    ])
    navigate(NEW_CHAT_ROUTE)

    const result = await sendBrief(securityBrief(host))

    if (result === 'failed') {
      setError('The chat did not open. Start a new chat and try again.')
    }

    setBusy(null)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()

    const host = parseHost(input)

    if (!host) {
      setError('Enter a website address such as example.com.')

      return
    }

    if (!confirmed) {
      setError('Confirm that you own this site or are authorised to test it.')

      return
    }

    setInput('')
    setConfirmed(false)
    void run(host)
  }

  return (
    <div className="syn-seccheck" data-synthetiq-security-route="">
      <header>
        <h1>Security</h1>
        <p>Connect a website you control. The agent checks it, reports what it finds, and stays in the chat for questions and further tests.</p>
      </header>

      <form onSubmit={submit}>
        <label htmlFor="syn-seccheck-host">Website</label>
        <input
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          id="syn-seccheck-host"
          onChange={event => setInput(event.target.value)}
          placeholder="example.com"
          spellCheck={false}
          value={input}
        />
        <label className="syn-seccheck-confirm">
          <input checked={confirmed} onChange={event => setConfirmed(event.target.checked)} type="checkbox" />
          <span>I own this site or am authorised to test it.</span>
        </label>
        {error && <p className="syn-seccheck-error" role="alert">{error}</p>}
        <button className="sq-primary" disabled={busy !== null} type="submit">
          {busy ? 'Starting…' : 'Connect and run security check'}
        </button>
        <p className="syn-seccheck-note">The check uses your selected Code model and your Synthetiq credits. Requests are read-only.</p>
      </form>

      {sites.length > 0 && (
        <section aria-label="Connected sites">
          <h2>Connected sites</h2>
          <ul>
            {sites.map(site => (
              <li key={site.host}>
                <div>
                  <strong>{site.host}</strong>
                  <span>Last check: {when(site.lastCheckAt)}</span>
                </div>
                <div>
                  <button disabled={busy !== null} onClick={() => void run(site.host)} type="button">
                    Run check again
                  </button>
                  <button
                    aria-label={`Remove ${site.host}`}
                    disabled={busy !== null}
                    onClick={() => saveSites($sites.get().filter(item => item.host !== site.host))}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

let registered = false

/** Adds the Security page and its sidebar row to the Code window. Call once, before render. */
export function registerSynthetiqSecurityRoute(): void {
  if (registered) {
    return
  }

  registered = true
  registry.register({
    id: 'synthetiq-security',
    area: ROUTES_AREA,
    title: 'Security',
    data: { path: SYNTHETIQ_SECURITY_ROUTE } satisfies RouteContribution,
    render: () => <SecurityPage />
  })
  registry.register({
    id: 'synthetiq-security-nav',
    area: SIDEBAR_NAV_AREA,
    data: { codicon: 'shield', label: 'Security', path: SYNTHETIQ_SECURITY_ROUTE } satisfies SidebarNavContribution
  })
}
