// ABOUTME: Mobile project detail view with image stack, project details, and navigation
'use client'
import { MobileImageStack } from './MobileImageStack'
import { MobileProjectDetails } from './MobileProjectDetails'
import { ProjectEnd } from '@/components/shared/Project/ProjectEnd'
import type {
  AdjacentProject,
  NextProject,
  TextileDesign,
} from '@/types/textile'
import { useEffect } from 'react'
import { UmamiEvents } from '@/utils/analytics'

interface MobileProjectViewProps {
  project: TextileDesign
  nextProject?: NextProject
  previousProject?: AdjacentProject
}

export function MobileProjectView({
  project,
  nextProject,
  previousProject,
}: MobileProjectViewProps) {
  // Track project view
  useEffect(() => {
    UmamiEvents.viewProject(project.title, project.year)
  }, [project.title, project.year])

  // Convert gallery images to proper format
  const galleryImages =
    project.gallery?.map((img, index) => ({
      _key: img._key || `gallery-${index}`,
      asset: img.asset,
      caption: img.caption,
    })) || []

  return (
    <>
      <div className="mobile-project">
        <div className="mobile-project-content">
          <MobileProjectDetails project={project}>
            {project.image && (
              <MobileImageStack
                mainImage={project.image}
                images={galleryImages}
                projectTitle={project.title}
                range="lead"
              />
            )}
          </MobileProjectDetails>
          {project.image && (
            <MobileImageStack
              mainImage={project.image}
              images={galleryImages}
              projectTitle={project.title}
              range="rest"
            />
          )}
        </div>
      </div>
      <ProjectEnd
        layout="mobile"
        nextProject={nextProject}
        previousProject={previousProject}
      />
    </>
  )
}
