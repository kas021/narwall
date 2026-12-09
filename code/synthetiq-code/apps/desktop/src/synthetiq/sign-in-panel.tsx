import { useEffect, useState } from 'react'

import { ExternalLink } from '@/lib/external-link'

import { signIn } from './account'
import { SynthetiqGlyph } from './brand'
import { BrowserSignInButton } from './browser-sign-in-button'
import { signInError, SYNTHETIQ_COPY as COPY } from './copy'
import './sign-in-panel.css'

/** The same account entry for the welcome screen and account settings. */
export function SignInPanel({ onSignedIn }: { onSignedIn?: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // The demo account exists only on the local test server, so the button is offered only
  // when this launch is pointed at one. Its replies are staged; no AI model answers.
  const [demo, setDemo] = useState(false)

  useEffect(() => {
    let live = true

    void window.synthetiq?.gateway?.config().then(
      config => {
        if (live) setDemo(config.environment === 'fixture')
      },
      () => undefined
    )

    return () => {
      live = false
    }
  }, [])

  const continueWithDemo = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const code = await signIn('fixture@synthetiq.test', 'fixture-password')
      if (code) setError(signInError(code))
      else onSignedIn?.()
    } catch {
      setError('The demo account is not available.')
    } finally {
      setBusy(false)
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const code = await signIn(email.trim(), password)
      if (code) setError(signInError(code))
      else onSignedIn?.()
    } catch {
      setError('Sign-in could not be completed. Check your connection and try again.')
    } finally {
      setPassword('')
      setBusy(false)
    }
  }

  return (
    <section aria-label="Sign in to Synthetiq" className="synthetiq-login">
      <SynthetiqGlyph className="synthetiq-login-mark" />
      <h1>Welcome back</h1>
      <p className="synthetiq-login-intro">Sign in to Synthetiq to start coding.</p>
      {demo && (
        <button className="sq-primary" disabled={busy} onClick={() => void continueWithDemo()} type="button">
          Continue with demo account
        </button>
      )}
      <BrowserSignInButton
        busy={busy}
        onError={setError}
        onSignedIn={() => onSignedIn?.()}
        setBusy={setBusy}
      />
      <form onSubmit={event => void submit(event)}>
        <label htmlFor="synthetiq-email">Email address</label>
        <input autoComplete="username" disabled={busy} id="synthetiq-email" name="email"
          onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} />
        <label htmlFor="synthetiq-password">Password</label>
        <input autoComplete="current-password" disabled={busy} id="synthetiq-password" name="password"
          onChange={event => setPassword(event.target.value)} placeholder="Enter your password" required type="password" value={password} />
        {error && <p className="synthetiq-login-error" role="alert">{error}</p>}
        <button className="sq-primary" disabled={busy || !email.trim() || !password} type="submit">
          {busy ? COPY.signingIn : 'Sign in with email'}
        </button>
      </form>
      <p className="synthetiq-login-footer">New to Synthetiq? <ExternalLink href={COPY.createAccountUrl}>Create an account</ExternalLink></p>
      <p className="synthetiq-login-legal"><ExternalLink href="https://synthetiq.uk/ai/privacy/">Privacy</ExternalLink></p>
    </section>
  )
}
