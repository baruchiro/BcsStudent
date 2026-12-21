'use client'

import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'

interface Props {
  id: string
}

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

const WIDGETS_SRC = 'https://platform.twitter.com/widgets.js'
let widgetsPromise: Promise<Twttr> | null = null

function loadWidgets(): Promise<Twttr> {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr)
  if (!widgetsPromise) {
    widgetsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = WIDGETS_SRC
      script.async = true
      script.onload = () => (window.twttr ? resolve(window.twttr) : reject())
      script.onerror = () => {
        widgetsPromise = null
        reject()
      }
      document.body.appendChild(script)
    })
  }
  return widgetsPromise
}

// Official X embed, rendered in the browser. Falls back to a plain link if it can't load.
export default function TweetEmbed({ id }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const host = ref.current
    // Wait until next-themes knows the theme, so the tweet isn't rendered twice.
    if (!host || !resolvedTheme) return
    // Each run renders into its own container, so a late createTweet from a
    // previous run can't add a duplicate next to the current one.
    const el = document.createElement('div')
    host.appendChild(el)
    let cancelled = false
    setLoaded(false)
    loadWidgets()
      .then((twttr) =>
        cancelled
          ? undefined
          : twttr.widgets.createTweet(id, el, {
              align: 'center',
              dnt: true,
              theme: resolvedTheme === 'dark' ? 'dark' : 'light',
            })
      )
      .then((tweet) => !cancelled && setLoaded(Boolean(tweet)))
      .catch(() => undefined)
    return () => {
      cancelled = true
      el.remove()
    }
  }, [id, resolvedTheme])

  return (
    <div className="not-prose my-4 flex flex-col items-center">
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
