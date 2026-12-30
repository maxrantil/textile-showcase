// ABOUTME: Idea 7: a photograph beside the artist statement; colour samples stand in for a portrait of Ida
import './idea-7-about.css'

const STAND_IN = 'dcd57ab64552578412c7adf992c82cf3e262631b-4032x3024.jpg'

export function PreviewAboutPhoto() {
  const src = `https://cdn.sanity.io/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/${STAND_IN}`

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="preview-about-photo"
      src={`${src}?w=1400&q=80&auto=format`}
      alt="Colour samples for Composing Tones laid out on a table"
      width={1400}
      height={1050}
      loading="lazy"
    />
  )
}
