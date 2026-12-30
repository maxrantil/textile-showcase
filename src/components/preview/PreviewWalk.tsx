// ABOUTME: Idea 3: large photographs down the desktop project page in place of the carousel
'use client'

import Image from 'next/image'
import type { TextileDesign } from '@/types/textile'
import { imageLoader } from '@/utils/image-loader'
import { carouselImageSrc } from '@/utils/image-sources'
import { imageRatio, walkRows } from './walkRows'
import './idea-3-walk.css'

export function PreviewWalk({ project }: { project: TextileDesign }) {
  const photographs = project.gallery?.length
    ? project.gallery
    : project.image
      ? [{ _key: 'main', asset: project.image, caption: undefined }]
      : []
  const ratios = photographs.map(({ asset }) =>
    imageRatio(asset?.asset?._ref ?? asset?._ref)
  )

  return (
    <div className="preview-walk">
      {walkRows(ratios).map((row, rowIndex) => (
        <div
          key={row[0]}
          className="preview-walk-row"
          data-side={rowIndex % 2 ? 'left' : 'right'}
        >
          {rowIndex === 0 && (
            // The page's own <h1> stays for screen readers
            <p className="preview-walk-title" aria-hidden="true">
              <i>{project.title}</i>
              {project.year && `, ${project.year}`}
            </p>
          )}
          {row.map((index) => (
            <Image
              key={photographs[index]._key}
              loader={imageLoader}
              src={carouselImageSrc(photographs[index].asset)}
              alt={
                photographs[index].caption ||
                `${project.title}, photograph ${index + 1} of ${photographs.length}`
              }
              width={Math.round(1200 * ratios[index])}
              height={1200}
              sizes="(min-width: 1400px) 1000px, 70vw"
              style={{ ['--ratio' as string]: ratios[index] }}
              className={
                ratios[index] < 1
                  ? 'preview-photo preview-photo-upright'
                  : 'preview-photo'
              }
            />
          ))}
        </div>
      ))}
    </div>
  )
}
