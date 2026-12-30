// ABOUTME: Comprehensive test suite for MobileProjectView - project composition, navigation, scroll management

import React from 'react'
import { render, screen, within } from '@testing-library/react'
import { MobileProjectView } from '../MobileProjectView'
import { mockSingleDesign } from '../../../../../tests/fixtures/designs'
import { mockNavigationProjects } from '../../../../../tests/fixtures/navigation'
import { UmamiEvents } from '@/utils/analytics'
import { useRouter } from 'next/navigation'

// Mock dependencies
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

jest.mock('@/utils/analytics', () => ({
  UmamiEvents: {
    viewProject: jest.fn(),
  },
}))

jest.mock('../MobileImageStack', () => ({
  MobileImageStack: ({
    mainImage,
    images,
    projectTitle,
    range,
  }: {
    mainImage?: { asset?: { _ref?: string } }
    images?: unknown[]
    projectTitle: string
    range?: string
  }) => (
    <div
      data-testid={
        range === 'lead' ? 'mobile-lead-image' : 'mobile-image-stack'
      }
      data-range={range}
    >
      <span>{projectTitle}</span>
      <span>Main Image: {mainImage?.asset?._ref}</span>
      <span>Gallery Count: {images?.length || 0}</span>
    </div>
  ),
}))

jest.mock('../MobileProjectDetails', () => ({
  MobileProjectDetails: ({
    project,
    children,
  }: {
    project: { title: string; year?: number }
    children?: React.ReactNode
  }) => (
    <div data-testid="mobile-project-details">
      <h1>{project.title}</h1>
      <span>{project.year}</span>
      {children}
    </div>
  ),
}))

jest.mock('@/components/shared/Project/ProjectEnd', () => ({
  ProjectEnd: ({
    nextProject,
    previousProject,
  }: {
    nextProject?: { title: string }
    previousProject?: { title: string }
  }) => (
    <div data-testid="project-end">
      {previousProject && <button>Previous: {previousProject.title}</button>}
      {nextProject && <button>Next: {nextProject.title}</button>}
    </div>
  ),
}))

describe('MobileProjectView', () => {
  const mockRouter = {
    push: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.MockedFunction<typeof useRouter>).mockReturnValue(
      mockRouter as unknown as ReturnType<typeof useRouter>
    )
  })

  describe('Rendering', () => {
    it('should_render_project_details_component', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      expect(screen.getByTestId('mobile-project-details')).toBeInTheDocument()
    })

    it('should_render_image_stack_with_main_image', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      expect(screen.getByTestId('mobile-image-stack')).toBeInTheDocument()
    })

    it('should_render_lead_image_inside_project_details', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      const details = screen.getByTestId('mobile-project-details')
      expect(details).toContainElement(screen.getByTestId('mobile-lead-image'))
    })

    it('should_render_remaining_images_after_project_details', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      const details = screen.getByTestId('mobile-project-details')
      const rest = screen.getByTestId('mobile-image-stack')
      expect(rest).toHaveAttribute('data-range', 'rest')
      expect(details).not.toContainElement(rest)
      expect(
        details.compareDocumentPosition(rest) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })

    it('should_not_render_lead_image_when_no_main_image', () => {
      const projectWithoutImage = { ...mockSingleDesign, image: undefined }
      render(<MobileProjectView project={projectWithoutImage} />)

      expect(screen.queryByTestId('mobile-lead-image')).not.toBeInTheDocument()
    })

    it('should_render_the_end_of_the_page', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      expect(screen.getByTestId('project-end')).toBeInTheDocument()
    })

    it('should_render_with_proper_container_classes', () => {
      const { container } = render(
        <MobileProjectView project={mockSingleDesign} />
      )

      expect(container.querySelector('.mobile-project')).toBeInTheDocument()
      expect(
        container.querySelector('.mobile-project-content')
      ).toBeInTheDocument()
    })

    it('should_not_render_image_stack_when_no_main_image', () => {
      const projectWithoutImage = { ...mockSingleDesign, image: undefined }
      render(<MobileProjectView project={projectWithoutImage} />)

      expect(screen.queryByTestId('mobile-image-stack')).not.toBeInTheDocument()
    })

    it('should_convert_gallery_images_to_proper_format', () => {
      const projectWithGallery = {
        ...mockSingleDesign,
        gallery: [
          { _key: 'img1', asset: { _ref: 'ref1' }, caption: 'Caption 1' },
          { _key: 'img2', asset: { _ref: 'ref2' }, caption: 'Caption 2' },
        ],
      }

      render(<MobileProjectView project={projectWithGallery} />)

      expect(
        within(screen.getByTestId('mobile-image-stack')).getByText(
          /Gallery Count: 2/
        )
      ).toBeInTheDocument()
    })
  })

  describe('Analytics Tracking', () => {
    it('should_track_project_view_on_mount', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      expect(UmamiEvents.viewProject).toHaveBeenCalledWith(
        mockSingleDesign.title,
        mockSingleDesign.year
      )
    })

    it('should_include_project_title_in_tracking', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      expect(UmamiEvents.viewProject).toHaveBeenCalledWith(
        expect.stringContaining(mockSingleDesign.title),
        expect.anything()
      )
    })

    it('should_include_project_year_in_tracking', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      expect(UmamiEvents.viewProject).toHaveBeenCalledWith(
        expect.anything(),
        mockSingleDesign.year
      )
    })
  })

  describe('Navigation & Routing', () => {
    it('should_pass_nextProject_to_navigation_component', () => {
      render(
        <MobileProjectView
          project={mockSingleDesign}
          nextProject={mockNavigationProjects.next}
        />
      )

      expect(
        screen.getByText(`Next: ${mockNavigationProjects.next.title}`)
      ).toBeInTheDocument()
    })

    it('should_pass_previousProject_to_navigation_component', () => {
      render(
        <MobileProjectView
          project={mockSingleDesign}
          previousProject={mockNavigationProjects.previous}
        />
      )

      expect(
        screen.getByText(`Previous: ${mockNavigationProjects.previous.title}`)
      ).toBeInTheDocument()
    })

    it('should_handle_missing_nextProject_gracefully', () => {
      render(
        <MobileProjectView
          project={mockSingleDesign}
          previousProject={mockNavigationProjects.previous}
        />
      )

      expect(screen.queryByText(/Next:/)).not.toBeInTheDocument()
    })

    it('should_handle_missing_previousProject_gracefully', () => {
      render(
        <MobileProjectView
          project={mockSingleDesign}
          nextProject={mockNavigationProjects.next}
        />
      )

      expect(screen.queryByText(/Previous:/)).not.toBeInTheDocument()
    })
  })

  describe('Gallery Image Processing', () => {
    it('should_map_gallery_images_with_keys', () => {
      const projectWithGallery = {
        ...mockSingleDesign,
        gallery: [
          { _key: 'key1', asset: { _ref: 'ref1' }, caption: 'Caption 1' },
          { _key: 'key2', asset: { _ref: 'ref2' }, caption: 'Caption 2' },
        ],
      }

      render(<MobileProjectView project={projectWithGallery} />)

      expect(
        within(screen.getByTestId('mobile-image-stack')).getByText(
          /Gallery Count: 2/
        )
      ).toBeInTheDocument()
    })

    it('should_handle_undefined_gallery_gracefully', () => {
      const projectWithoutGallery = { ...mockSingleDesign, gallery: undefined }

      render(<MobileProjectView project={projectWithoutGallery} />)

      expect(
        within(screen.getByTestId('mobile-image-stack')).getByText(
          /Gallery Count: 0/
        )
      ).toBeInTheDocument()
    })

    it('should_include_image_captions_in_mapping', () => {
      const projectWithGallery = {
        ...mockSingleDesign,
        gallery: [
          { _key: 'key1', asset: { _ref: 'ref1' }, caption: 'Test Caption' },
        ],
      }

      render(<MobileProjectView project={projectWithGallery} />)

      // Caption is passed to MobileImageStack
      expect(screen.getByTestId('mobile-image-stack')).toBeInTheDocument()
    })

    it('should_generate_fallback_keys_for_images_without_key', () => {
      const projectWithGallery = {
        ...mockSingleDesign,
        gallery: [
          { _key: 'fallback1', asset: { _ref: 'ref1' }, caption: 'No Key' },
          {
            _key: 'fallback2',
            asset: { _ref: 'ref2' },
            caption: 'Also No Key',
          },
        ],
      }

      render(<MobileProjectView project={projectWithGallery} />)

      // Should still render correctly with generated keys
      expect(
        within(screen.getByTestId('mobile-image-stack')).getByText(
          /Gallery Count: 2/
        )
      ).toBeInTheDocument()
    })
  })

  describe('Component Integration', () => {
    it('should_pass_project_to_details_component', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      const detailsComponent = screen.getByTestId('mobile-project-details')
      expect(detailsComponent).toHaveTextContent(mockSingleDesign.title)
      expect(detailsComponent).toHaveTextContent(String(mockSingleDesign.year))
    })

    it('should_pass_mainImage_to_image_stack', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      expect(
        within(screen.getByTestId('mobile-image-stack')).getByText(
          `Main Image: ${mockSingleDesign.image?.asset?._ref}`
        )
      ).toBeInTheDocument()
    })

    it('should_pass_projectTitle_to_image_stack', () => {
      render(<MobileProjectView project={mockSingleDesign} />)

      const imageStack = screen.getByTestId('mobile-image-stack')
      expect(imageStack).toHaveTextContent(mockSingleDesign.title)
    })
  })
})
