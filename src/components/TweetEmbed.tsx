'use client'

import { useTheme } from 'next-themes'
import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

interface Props {
  id: string
}

// Minimal types for X's widgets.js API (X doesn't publish types or a React component).
interface Twttr {
  widgets: {
    createTweet: (
      id: string,
      el: HTMLElement,
      options?: Record<string, unknown>
    ) => Promise<HTMLElement | undefined>
  }
}

declare global {
  interface Window {
    twttr?: Twttr
  }
}

// Renders a tweet with X's documented JS API (twttr.widgets.createTweet).
// Falls back to a plain link if widgets.js can't load.
export default function TweetEmbed({ id }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const [loaded, setLoaded] = useState(false)
  const [twttr, setTwttr] = useState<Twttr>()

  useEffect(() => {
    const host = ref.current
    // Wait until next-themes knows the theme, so the tweet isn't rendered twice.
    if (!host || !resolvedTheme || !twttr) return
    // Each run renders into its own container, so a late createTweet from a
    // previous run can't add a duplicate next to the current one.
    const el = document.createElement('div')
    host.appendChild(el)
    let cancelled = false
    setLoaded(false)
    twttr.widgets
      .createTweet(id, el, {
        align: 'center',
        dnt: true,
        theme: resolvedTheme === 'dark' ? 'dark' : 'light',
      })
      .then((tweet) => !cancelled && setLoaded(Boolean(tweet)))
      .catch(() => undefined)
    return () => {
      cancelled = true
      el.remove()
    }
  }, [id, resolvedTheme, twttr])

  return (
    <div className="not-prose my-4 flex flex-col items-center">
      {/* next/script loads widgets.js once per page, and only on pages that embed a tweet. */}
      <Script
        src="https://platform.twitter.com/widgets.js"
        strategy="lazyOnload"
        onReady={() => setTwttr(window.twttr)}
      />
      <div ref={ref} className="w-full" />
      {!loaded && (
        <a
          href={`https://x.com/i/status/${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-500 hover:text-primary-600"
        >
          לציוץ בX ←
        </a>
      )}
    </div>
  )
}
