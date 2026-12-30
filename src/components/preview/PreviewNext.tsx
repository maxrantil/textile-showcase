// ABOUTME: Idea 5: the next project's photograph across the full width at the end of a project page
'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { TextileDesign } from '@/types/textile'
import { imageLoader } from '@/utils/image-loader'
import { carouselImageSrc } from '@/utils/image-sources'
import { COLOUR_PAIRS } from './colourPairs'
import './idea-5-next.css'

export function PreviewNext({ project }: { project: TextileDesign }) {
  const slug = project.slug?.current ?? project._id
  const pair = COLOUR_PAIRS[slug]

  return (
    <nav
      id="next-project"
      className="preview-next"
      aria-label="Next project"
      style={
        pair && {
          ['--next-page' as string]: pair.page,
          ['--next-text' as string]: pair.text,
        }
      }
    >
      <Link href={`/project/${slug}`} className="preview-next-link">
        <Image
          loader={imageLoader}
          src={carouselImageSrc(project.image)}
          alt=""
          width={1600}
          height={1200}
          sizes="100vw"
        />
        <span>
          Next: <i>{project.title}</i>
          {project.year && `, ${project.year}`}
        </span>
      </Link>
      <Link href="/" className="preview-next-all">
        All work
      </Link>
    </nav>
  )
}
