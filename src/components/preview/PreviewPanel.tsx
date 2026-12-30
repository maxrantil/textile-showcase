// ABOUTME: Bar at the bottom of the preview build that steps through the design ideas or mixes them
// ABOUTME: Writes the chosen ideas to <html data-ideas> for the CSS, and to a cookie for the next page load
'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ALL_IDEAS, IDEAS, IDEAS_COOKIE } from './ideas'
import './panel.css'

const sameIdeas = (a: number[], b: number[]) => a.join() === b.join()

function showIdeas(ideas: number[]) {
  document.documentElement.dataset.ideas = ideas.join(' ')
}

function rememberIdeas(ideas: number[]) {
  document.cookie = `${IDEAS_COOKIE}=${ideas.join('-')}; path=/; max-age=31536000; samesite=lax`
}

export function PreviewPanel({ initialIdeas }: { initialIdeas: number[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const [ideas, setIdeas] = useState(initialIdeas)
  const [isToday, setIsToday] = useState(false)
  const [isMixing, setIsMixing] = useState(false)

  const choose = (next: number[]) => {
    setIdeas(next)
    setIsToday(false)
    showIdeas(next)
    rememberIdeas(next)
  }

  // Today's site, each idea alone, then all together
  const steps = [[], ...ALL_IDEAS.map((id) => [id]), ALL_IDEAS]
  const step = steps.findIndex((ids) => sameIdeas(ids, ideas))

  const goToStep = (index: number) => {
    const next = steps[(index + steps.length) % steps.length]
    choose(next)
    const idea = next.length === 1 && IDEAS.find(({ id }) => id === next[0])
    if (!idea) return
    if (idea.page === pathname) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else {
      router.push(idea.page)
    }
  }

  const label =
    ideas.length === 0
      ? 'The site today'
      : ideas.length === ALL_IDEAS.length
        ? 'All ideas together'
        : ideas
            .map((id) => {
              const name = IDEAS.find((idea) => idea.id === id)?.name
              return ideas.length === 1 ? `${id}. ${name}` : id
            })
            .join(' + ')

  return (
    <aside className="preview-panel" aria-label="Design preview">
      {isMixing && (
        <fieldset className="preview-mix">
          <legend>Mix ideas</legend>
          {IDEAS.map(({ id, name }) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={ideas.includes(id)}
                onChange={(event) =>
                  choose(
                    event.target.checked
                      ? [...ideas, id].sort((a, b) => a - b)
                      : ideas.filter((other) => other !== id)
                  )
                }
              />
              {id}. {name}
            </label>
          ))}
        </fieldset>
      )}
      <div className="preview-bar">
        <button
          type="button"
          onClick={() => goToStep(step === -1 ? 0 : step - 1)}
        >
          Previous
        </button>
        <strong role="status">
          {isToday ? 'Today, for comparison' : label}
        </strong>
        <button type="button" onClick={() => goToStep(step + 1)}>
          Next
        </button>
        <button
          type="button"
          aria-pressed={isToday}
          disabled={ideas.length === 0}
          onClick={() => {
            showIdeas(isToday ? ideas : [])
            setIsToday(!isToday)
          }}
        >
          Compare
        </button>
        <button
          type="button"
          aria-expanded={isMixing}
          onClick={() => setIsMixing(!isMixing)}
        >
          Mix
        </button>
      </div>
    </aside>
  )
}
