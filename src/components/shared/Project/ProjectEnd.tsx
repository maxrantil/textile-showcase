// ABOUTME: End of a project page: the next project's photograph across the full width, then plain links
// Used by the desktop and phone layouts; `layout` only keeps their click counts apart in analytics
'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePrefetchProjects } from '@/hooks/shared/usePrefetchProjects'
import type { AdjacentProject, NextProject } from '@/types/textile'
import { UmamiEvents } from '@/utils/analytics'
import { getSimpleImageUrl } from '@/utils/image-helpers'
import { imageLoader } from '@/utils/image-loader'
import { fullWidthImageSrc } from '@/utils/image-sources'

interface ProjectEndProps {
  layout: 'desktop' | 'mobile'
  nextProject?: NextProject
  previousProject?: AdjacentProject
}

export function ProjectEnd({
  layout,
  nextProject,
  previousProject,
}: ProjectEndProps) {
  // iOS Lockdown Mode refuses some formats the optimizer sends; JPEG always works
  const [useSimpleImage, setUseSimpleImage] = useState(false)
  usePrefetchProjects(previousProject?.slug, nextProject?.slug)

  const track = (direction: 'next' | 'previous', project: string) =>
    UmamiEvents.trackEvent(`${layout}-project-navigation`, {
      direction,
      project,
    })
  const photograph = fullWidthImageSrc(nextProject?.image)

  return (
    <nav className="project-end" aria-label="More projects">
      {nextProject && (
        <Link
          href={`/project/${nextProject.slug}`}
          prefetch={false}
          className="project-end-next"
          onClick={() => track('next', nextProject.slug)}
        >
          {photograph && (
            <Image
              loader={useSimpleImage ? undefined : imageLoader}
              unoptimized={useSimpleImage}
              src={
                useSimpleImage
                  ? getSimpleImageUrl(nextProject.image)
                  : photograph
              }
              // The title in the same link already names the project
              alt=""
              width={1920}
              height={1280}
              sizes="100vw"
              className="project-end-photo"
              onError={() => setUseSimpleImage(true)}
            />
          )}
          <span className="project-end-title">
            Next: <i>{nextProject.title}</i>
            {nextProject.year && `, ${nextProject.year}`}
          </span>
        </Link>
      )}
      <div className="project-end-links">
        {previousProject && (
          <Link
            href={`/project/${previousProject.slug}`}
            prefetch={false}
            className="project-end-previous"
            onClick={() => track('previous', previousProject.slug)}
          >
            Previous: <i>{previousProject.title}</i>
          </Link>
        )}
        <Link
          href="/"
          className="project-end-all"
          onClick={() => UmamiEvents.backToGallery()}
        >
          All work
        </Link>
      </div>
    </nav>
  )
}
