// src/sanity/queries.ts

/**
 * Base fragments for reusable query parts
 */
const fragments = {
  // Image with asset reference
  imageWithAssetRef: `
      asset {
        _ref,
        _type
      }
    `,

  // Gallery image with caption
  galleryImage: `
      _key,
      asset {
        _ref,
        _type
      },
      caption
    `,

  // Basic textile design fields
  basicTextileDesign: `
      _id,
      title,
      slug,
      year,
      featured,
      order,
      _createdAt
    `,
}

/**
 * Home page gallery queries
 */
export const homeQueries = {
  // Get designs for home page with proper sorting
  getDesignsForHome: `
      *[_type == "textileDesign"] {
        ${fragments.basicTextileDesign},
        image {
          ${fragments.imageWithAssetRef}
        }
      } | order(
        order asc,      // First, sort by manual order field (ascending - 0, 1, 2, etc.)
        featured desc,  // Then by featured status (featured items first)
        _createdAt desc // Finally by creation date (newest first)
      )[0...20]
    `,

  // Get featured designs only
  getFeaturedDesigns: `
      *[_type == "textileDesign" && featured == true] {
        ${fragments.basicTextileDesign},
        image {
          ${fragments.imageWithAssetRef}
        }
      } | order(order asc, _createdAt desc)[0...10]
    `,
}

/**
 * Project page queries
 */
export const projectQueries = {
  // Get single project by slug with all details
  getProjectBySlug: `
      *[_type == "textileDesign" && (slug.current == $slug || _id == $slug)][0] {
        ${fragments.basicTextileDesign},
        image {
          ${fragments.imageWithAssetRef}
        },
        gallery[] {
          ${fragments.galleryImage}
        },
        oneLine,
        description,
        detailedDescription,
        materials,
        dimensions,
        technique,
        credits,
        exhibitions,
        availability,
        processNotes,
        careInstructions
      }
    `,

  // Get project navigation (previous/next); the last project leads back to the first
  getProjectNavigation: `
      {
        "current": *[_type == "textileDesign" && slug.current == $slug][0] {
          _id,
          title,
          slug,
          order
        },
        "previous": *[_type == "textileDesign" && order < *[_type == "textileDesign" && slug.current == $slug][0].order] | order(order desc)[0] {
          _id,
          title,
          slug
        },
        "next": *[_type == "textileDesign" && order > *[_type == "textileDesign" && slug.current == $slug][0].order] | order(order asc)[0] {
          _id,
          title,
          slug,
          year,
          image {
            ${fragments.imageWithAssetRef}
          }
        },
        "first": *[_type == "textileDesign" && defined(slug.current)] | order(order asc)[0] {
          _id,
          title,
          slug,
          year,
          image {
            ${fragments.imageWithAssetRef}
          }
        }
      }
    `,
}

/**
 * About page queries
 */
export const aboutQueries = {
  // The one entry with this fixed id; drafts have another id, so they stay private
  getAboutPage: `
      *[_id == "aboutPage"][0] {
        photo {
          ${fragments.imageWithAssetRef},
          alt,
          hotspot
        }
      }
    `,
}

/**
 * Sitemap and SEO queries
 */
export const seoQueries = {
  // Get all slugs for sitemap generation
  getAllSlugs: `
      *[_type == "textileDesign" && defined(slug.current)] {
        "slug": slug.current,
        _updatedAt
      }
    `,

  // Get every image shown on the site, for the image cache warmer
  getAllImages: `
      *[_type == "textileDesign"] | order(order asc) {
        image {
          ${fragments.imageWithAssetRef}
        },
        gallery[] {
          ${fragments.galleryImage}
        }
      }
    `,

  // Get metadata for all projects
  getAllMetadata: `
      *[_type == "textileDesign"] {
        _id,
        title,
        slug,
        description,
        year,
        _updatedAt,
        image {
          ${fragments.imageWithAssetRef}
        }
      } | order(order asc, _createdAt desc)
    `,
}

/**
 * Admin and management queries
 */
export const adminQueries = {
  // Get all designs with full details for admin
  getAllDesignsAdmin: `
      *[_type == "textileDesign"] {
        ${fragments.basicTextileDesign},
        image {
          ${fragments.imageWithAssetRef}
        },
        oneLine,
        description,
        detailedDescription,
        materials,
        dimensions,
        technique,
        credits,
        exhibitions,
        availability,
        processNotes,
        careInstructions,
        _updatedAt
      } | order(order asc, _createdAt desc)
    `,

  // Get design count and statistics
  getDesignStats: `
      {
        "total": count(*[_type == "textileDesign"]),
        "featured": count(*[_type == "textileDesign" && featured == true]),
        "published": count(*[_type == "textileDesign" && defined(slug.current)]),
        "lastUpdated": *[_type == "textileDesign"] | order(_updatedAt desc)[0]._updatedAt
      }
    `,
}

/**
 * All queries combined for easy import
 */
export const queries = {
  // Home page
  getDesignsForHome: homeQueries.getDesignsForHome,
  getFeaturedDesigns: homeQueries.getFeaturedDesigns,

  // Project pages
  getProjectBySlug: projectQueries.getProjectBySlug,
  getProjectNavigation: projectQueries.getProjectNavigation,

  // About page
  getAboutPage: aboutQueries.getAboutPage,

  // SEO and sitemap
  getAllSlugs: seoQueries.getAllSlugs,
  getAllImages: seoQueries.getAllImages,
  getAllMetadata: seoQueries.getAllMetadata,

  // Admin
  getAllDesignsAdmin: adminQueries.getAllDesignsAdmin,
  getDesignStats: adminQueries.getDesignStats,
}

/**
 * Query parameter validation helpers
 */
export const queryParams = {
  validateSlug: (slug: string): boolean => {
    return typeof slug === 'string' && slug.length > 0 && slug.length < 200
  },

  validateLimit: (limit: number): boolean => {
    return Number.isInteger(limit) && limit > 0 && limit <= 100
  },

  validateOffset: (offset: number): boolean => {
    return Number.isInteger(offset) && offset >= 0
  },
}
