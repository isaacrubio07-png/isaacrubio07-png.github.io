// Every image used on the site: file, alternative text and, where the image needs one, its caption.
// Files are derivatives without metadata, written by scripts/prepare_assets.py. The key is the asset ID
// used in the project documentation (SELECTED_ASSETS.json).
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/images/*.{jpg,png}', { eager: true });

function file(name: string): ImageMetadata {
  const entry = files[`../assets/images/${name}`];
  if (!entry) throw new Error(`Missing image derivative: ${name}. Run "npm run assets".`);
  return entry.default;
}

export interface Media {
  src: ImageMetadata;
  alt: string;
  caption?: string;
}

const FICTITIOUS = 'Screens show fictitious demonstration data.';
const RENDER = 'Conceptual visualization of the interiors.';

export const media = {
  'PORT-11': {
    src: file('portrait-h-isaac-rubio.jpg'),
    alt: 'Portrait of H. Isaac Rubio outdoors in daylight, wearing a dark shirt.',
  },
  'PORT-12': {
    src: file('portrait-about.jpg'),
    alt: 'Portrait of H. Isaac Rubio, smiling.',
  },
  'PORT-01': {
    src: file('ucsd-laboratory-portrait.jpg'),
    alt: 'H. Isaac Rubio in a white laboratory coat inside a research laboratory.',
    caption: 'In the laboratory at UC San Diego, 2024.',
  },
  'LEAD-02': {
    src: file('science-beyond-frontiers-talk.jpg'),
    alt: 'H. Isaac Rubio presenting to students in a classroom, next to a projected slide.',
    caption: 'A talk to students on ALS research.',
  },
  'LEAD-08': {
    src: file('auditorium-talk.jpg'),
    alt: 'H. Isaac Rubio speaking in an auditorium, seen from behind the audience.',
    caption: 'Speaking to students about research training abroad.',
  },
  'PERS-03': {
    src: file('running-at-sunset.jpg'),
    alt: 'H. Isaac Rubio running on a coastal path at sunset.',
  },
  // Editorial composition of three selected screens (SOS-01, SOS-16, BRG-09), built by scripts/build-composites.mjs.
  'SOS-01': {
    src: file('sales-os-dashboard.png'),
    alt: 'BRIGA Sales OS executive dashboard with counters for companies, assignments and follow-ups, using fictitious data.',
    caption: `Executive dashboard. ${FICTITIOUS}`,
  },
  'SOS-07': {
    src: file('sales-os-import.png'),
    alt: 'BRIGA Sales OS import screen summarizing a test file of fictitious prospects before confirmation.',
    caption: `Import review with duplicate detection. ${FICTITIOUS}`,
  },
  'SOS-16': {
    src: file('sales-os-mobile.png'),
    alt: 'BRIGA Sales OS company directory on a phone, listing companies marked as demo.',
    caption: `Company directory on a phone. ${FICTITIOUS}`,
  },
  'CPL-03': {
    src: file('residential-living-room.jpg'),
    alt: 'Rendered living room with a light sofa, wall art and a kitchen with a wooden island in the background.',
    caption: `Living room. ${RENDER}`,
  },
  'CPL-04': {
    src: file('residential-staircase.jpg'),
    alt: 'Rendered interior staircase with floating wooden treads and wall lights.',
    caption: `Staircase. ${RENDER}`,
  },
  'CPL-05': {
    src: file('residential-kitchen.jpg'),
    alt: 'Rendered kitchen with a wooden island, two stools, pendant lamps and a steel refrigerator.',
    caption: `Kitchen. ${RENDER}`,
  },
  'CPL-06': {
    src: file('residential-suite.jpg'),
    alt: 'Rendered bedroom with a double bed, wooden nightstands and wall art above the headboard.',
    caption: `Bedroom. ${RENDER}`,
  },
} satisfies Record<string, Media>;

export type MediaKey = keyof typeof media;
export const captions = { FICTITIOUS, RENDER } as const;
