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
    const el = ref.current
    if (!el) return
    let cancelled = false
    el.innerHTML = ''
    setLoaded(false)
    loadWidgets()
      .then((twttr) =>
        twttr.widgets.createTweet(id, el, {
          align: 'center',
          dnt: true,
          theme: resolvedTheme === 'dark' ? 'dark' : 'light',
        })
      )
      .then((tweet) => !cancelled && setLoaded(Boolean(tweet)))
      .catch(() => undefined)
    return () => {
      cancelled = true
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
