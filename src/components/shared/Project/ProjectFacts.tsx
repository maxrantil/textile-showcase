// ABOUTME: A project in one line, its facts, and the full text behind one click; all of it filled in in the Studio
// The text is in a <details>, so search engines and the browser's own page search still find it

import type { TextileDesign } from '@/types/textile'
import { formatDimensions } from './formatDimensions'

interface ProjectFactsProps {
  project: TextileDesign
  classPrefix: 'mobile' | 'desktop'
}

export function ProjectFacts({ project, classPrefix: p }: ProjectFactsProps) {
  const facts = [
    ['Materials', project.materials],
    ['Technique', project.technique],
    ['Dimensions', project.dimensions && formatDimensions(project.dimensions)],
    ['Exhibitions', project.exhibitions],
    ['Credits', project.credits],
    ['Availability', project.availability],
  ].filter(([, value]) => value)
  const texts = [project.description, project.detailedDescription].filter(
    Boolean
  )

  return (
    <section className={`${p}-project-section project-facts`}>
      <p className="project-facts-line">{project.oneLine}</p>
      {facts.length > 0 && (
        <dl>
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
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
