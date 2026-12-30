// ABOUTME: Idea 4: what a project is, its facts, and the full text behind one click
import type { TextileDesign } from '@/types/textile'
import { projectFacts } from './facts'
import './idea-4-facts.css'

export function PreviewFacts({ project }: { project: TextileDesign }) {
  const { line, facts } = projectFacts(project.slug?.current, project)
  const texts = [project.description, project.detailedDescription].filter(
    Boolean
  )
  if (!line && facts.length === 0) return null

  return (
    <section className="preview-facts" id="facts">
      {line && <p className="preview-facts-line">{line}</p>}
      <dl>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {texts.length > 0 && (
        <details>
          <summary>Read the full text</summary>
          {texts.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </details>
      )}
    </section>
  )
}
