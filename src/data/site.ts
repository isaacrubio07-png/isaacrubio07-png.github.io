// Public site copy that is not a collection entry.
// Editorial master: the private documentation project, 03_CONTENT/ (PROFILE, BIOGRAPHY, RESEARCH_INTERESTS,
// LEADERSHIP, CONTACT, SEO_METADATA). A change there must be mirrored here; tests/content.test.mjs checks
// the fixed formulations in the built pages.
// Inline emphasis uses *asterisks* and is rendered by utils/inline.ts (journal titles and gene symbols only).

export const site = {
  name: 'H. Isaac Rubio',
  legalName: 'Hugo Isaac Rubio Lara',
  authorName: 'Hugo Isaac Rubio-Lara',
  roleLine: 'Medical Student · Biomedical Researcher · Technology Founder',
  roles: ['Medical Student', 'Biomedical Researcher', 'Technology Founder'],
  /** Same line for display: a no-break space keeps each dot at the end of a line, never at the start. */
  roleLineDisplay: 'Medical Student\u00a0· Biomedical Researcher\u00a0· Technology Founder',
  location: 'Tijuana, Baja California, Mexico',
  locale: 'en',
  /** ISO date of the last content review, shown on the CV. */
  updated: '2026-12-15',
} as const;

export const contact = {
  universityEmail: 'hugo.rubio@uabc.edu.mx',
  professionalEmail: 'isaac.rubio554@gmail.com',
  linkedin: 'https://www.linkedin.com/in/h-isaac-rubio-02b8a4340',
  linkedinLabel: 'linkedin.com/in/h-isaac-rubio-02b8a4340',
  pubmed: 'https://pubmed.ncbi.nlm.nih.gov/40392845/',
  intro: 'I am glad to hear from researchers, students and founders.',
  reasons: [
    {
      title: 'Research and collaboration',
      text: 'Questions about my work on ALS, functional genomics or computational biology.',
    },
    {
      title: 'Academic programs and positions',
      text: 'My CV is available on the CV page.',
      href: '/cv/',
    },
    {
      title: 'Technology and BRIGA Studio',
      text: 'Products, partnerships and speaking.',
    },
  ],
} as const;

export const nav = [
  { href: '/research/', label: 'Research' },
  { href: '/leadership/', label: 'Leadership' },
  { href: '/publications/', label: 'Publications' },
  { href: '/engineering/', label: 'Engineering' },
  { href: '/about/', label: 'About' },
  { href: '/cv/', label: 'CV' },
] as const;

export const cvPdf = '/cv/h-isaac-rubio-cv.pdf';

export const profile = {
  /** V3 hero (owner's wording, 2026-12-14). */
  headline: 'Medicine. Computational Biology. AI for Science.',
  intro:
    'Medical student and biomedical researcher exploring how computational models can help us understand human biology and disease.',
  introDetail:
    'My research training is experimental: ALS and neurodegeneration at UC San Diego and at Massachusetts General Hospital / Harvard Medical School, including co-authorship of a 2025 *PNAS* study. My computational work began in 2024 with protein language models, and since 2026 I have directed a project that combines them with transcriptomic data.',
  /** V1–V2.1 headline. Kept as the profile statement of the CV and About. */
  statement:
    'Medical student and biomedical researcher, training at the interface of experimental biology and machine learning.',
  currentPosition: 'Medical student · Universidad Autónoma de Baja California (UABC)',
  introShort:
    'Medical student at UABC with research training in ALS and neurodegeneration at UC San Diego and Massachusetts General Hospital / Harvard Medical School. Co-author of a 2025 *PNAS* study. Now working toward computational biology and AI for science.',
  thesis: 'Using science and technology to build meaningful solutions.',
  /** Disciplines line of the hero (owner's reference wording, V2). Fields of work and study, not titles. */
  fields: ['Medicine', 'Computational biology', 'AI for science'],
  centralQuestion:
    'Can we use machine learning to predict how specific genetic or molecular perturbations will change the behavior of human cells, and then experimentally test those predictions?',
  longTerm:
    'I intend to pursue doctoral training in computational or systems biology. My long-term goal is to build technology, and eventually a biotechnology company, that uses AI to accelerate biological discovery.',
  factsStrip: [
    {
      kicker: 'Publication',
      title: 'Co-author, *PNAS* (2025)',
      text: 'Stathmin-2 and motor axon regeneration',
      href: '/publications/',
    },
    {
      kicker: '2025 – 2026',
      title: 'Massachusetts General Hospital · Harvard Medical School',
      text: 'MD Student Research Intern',
      href: '/research/#mgh',
    },
    {
      kicker: '2024',
      title: 'UC San Diego',
      text: 'Undergraduate Research Volunteer',
      href: '/research/#ucsd',
    },
  ],
  facts: [
    { term: 'Current position', value: 'Medical student, Universidad Autónoma de Baja California (UABC), School of Medicine and Psychology' },
    { term: 'Program start', value: 'January 2023' },
    { term: 'Based in', value: 'Tijuana, Baja California, Mexico' },
    { term: 'Research areas', value: 'Neurodegeneration (ALS/FTD) · functional genomics · computational biology' },
    { term: 'Languages', value: 'Spanish (native) · English (advanced)' },
  ],
} as const;

export const bio = {
  /** V3.1 About narrative (owner's draft of 2026-12-14, edited). First person, one idea per paragraph. */
  story: [
    'I grew up in Tijuana, Mexico, and entered medical school at the Universidad Autónoma de Baja California in 2023 wanting to make a meaningful difference in people’s lives. At first I was drawn to neurosurgery, for its intellectual and technical demands. As my training advanced, I became more interested in the biological mechanisms behind disease, and in how understanding them can lead to interventions that reach many people at once.',
    'Research at UC San Diego and then at Massachusetts General Hospital introduced me to experimental neurobiology: a mouse model of nerve injury, molecular methods and human cellular models of ALS. That work showed me how much of discovery depends on deciding which experiment to run next, and it led me toward computational biology and machine learning, which I see as a complement to experiments, not a replacement for them.',
    'My computational training began in 2024 with a course project on protein language models. In 2026 I proposed and directed a project that combines them with transcriptomic data, and I am now building the formal foundations, in programming, statistics and machine learning, that I want to take into doctoral training.',
    'My family did not have the financial means to pay for research abroad, so I secured external support for both research stays. That experience is the reason I started Science Beyond Frontiers: to make the same path easier for other students in Mexico.',
    'Today my interests sit where medicine, experimental biology, computation and engineering meet. My long-term goal is to help build technologies that improve our understanding of biological systems and turn scientific discoveries into meaningful improvements in human health.',
  ],
  /** V3.2: the former "What I am still developing" list is folded into the story; skill levels live on the CV. */
  howIBuild:
    'I define the problem, the product and its requirements, design the system and its workflows, direct an AI-assisted build, test the result and put it into operation.',
  personal: 'Outside medicine and research I train for endurance events, mainly road running and triathlon.',
} as const;

export const interests = {
  lead: 'The direction I want to train in: models that propose what a perturbation will do to human cells, and experiments that check the proposal.',
  /** V3 research loop: a method and a direction, not a system I have built. */
  loop: [
    { title: 'Perturb', text: 'Change one gene or molecule in a human cellular model, by knockdown, CRISPR interference or a compound.' },
    { title: 'Measure', text: 'Read out what changes in the cells: transcripts, proteins, morphology.' },
    { title: 'Predict', text: 'Train models on those measurements to predict the effect of perturbations that have not been tried.' },
    { title: 'Validate', text: 'Test the most informative predictions at the bench and return the results to the model.' },
  ],
  caveat:
    'This is the direction I want to pursue in doctoral training. My experience so far covers the perturbation and measurement steps at the bench and the first steps of the computational side.',
  areas: [
    {
      title: 'Computational modeling of cellular perturbations',
      text: 'Can a model trained on existing perturbation data predict the effect of a perturbation nobody has tried, well enough to decide which experiment to run next?',
    },
    {
      title: 'Machine learning for biological representations',
      text: 'Protein language models and transcriptomic datasets compress a great deal of biology into learned representations. I want to understand what they capture, and how to evaluate them without information leaking between training and test data.',
    },
    {
      title: 'Experimental validation in human cellular systems',
      text: 'Gene knockdown and CRISPR interference in human iPSC-based models make it possible to test predictions in the relevant cell type. Neurodegeneration (ALS and frontotemporal dementia) is the disease context I know best.',
    },
  ],
  /** Metadata only (schema.org knowsAbout). Never rendered as tags. */
  keywords: [
    'Amyotrophic lateral sclerosis',
    'Neurodegeneration',
    'Functional genomics',
    'Computational biology',
    'Machine learning for biology',
    'Protein language models',
    'Human iPSC-based disease models',
  ],
} as const;

export const researchIntro =
  'My research training is experimental and centered on ALS: axon regeneration in vivo at UC San Diego, then human cellular models at Massachusetts General Hospital. My computational training began in 2024 with protein language models and continued in 2026 with a project I proposed and direct. Each case sets out the question, my contribution, and the methods I used independently, under supervision or through exposure.';

export const education = {
  institution: 'Universidad Autónoma de Baja California (UABC)',
  school: 'School of Medicine and Psychology (Facultad de Medicina y Psicología), Tijuana',
  program: 'Medicine (undergraduate medical program)',
  dates: 'Jan 2023 – present',
  status: 'Medical student. Degree in progress.',
} as const;

/** Research page matrix. Three levels, kept apart on purpose: independently, under supervision, exposure. */
export const skillsMatrix = [
  {
    area: 'Molecular biology',
    direct: 'RNA extraction; cDNA synthesis; RT-qPCR; Western blotting',
    supervised: 'DNA extraction and PCR-based genotyping',
    exposure: 'Preparation of samples for RNA sequencing',
  },
  {
    area: 'Tissue and imaging',
    direct: 'Immunohistochemistry of muscle sections; confocal microscopy and image acquisition; neuromuscular junction classification and quantification (Fiji/ImageJ)',
    supervised: 'Quantification of nerve roots, shared with the team',
    exposure: 'Electron microscopy of nerve samples',
  },
  {
    area: 'Cellular models',
    direct: '',
    supervised: 'Knockdown experiments in human iPSC-derived neurons and glia, as part of a team project',
    exposure: 'iPSC differentiation; CRISPR interference (CRISPRi); lentiviral delivery; microfluidic culture of motor neurons',
  },
  {
    area: 'Research process',
    direct: 'Presenting at laboratory meetings',
    supervised: 'Experimental design proposals; preliminary data analysis and interpretation; optimization of protocols',
    exposure: 'Functional genomics workflows',
  },
  {
    area: 'Computational',
    direct: 'Design and direction of AI-assisted analysis workflows; dataset curation; verification of outputs',
    supervised: 'Protein language model embeddings (ESM-2, ProtT5); supervised classification; PCA and UMAP; public RNA-seq data',
    exposure: '',
  },
] as const;

/** Science Beyond Frontiers (V3.1: own page). Total confirmed by the owner; documents cover two cohorts (3 + 6) and a third. */
export const leadership = {
  heading: 'Science Beyond Frontiers',
  role: 'Co-Founder & Director',
  dates: '2024 – present',
  oneLine: 'A program that opens research stays at UC San Diego to medical students from Mexico.',
  description: [
    'I started Science Beyond Frontiers during my own research stay at UC San Diego in 2024, together with Dulce Leyva, a fellow medical student at UABC, and with the academic support of researchers at UC San Diego. UABC approved and supported the program in June 2024.',
    'By December 2026, fifteen Mexican students had completed research stays at UC San Diego through the program, in four host laboratories.',
  ],
  stats: [
    { value: '15', label: 'students who completed research stays' },
    { value: '4', label: 'host laboratories at UC San Diego' },
    { value: '2024', label: 'approved and supported by UABC' },
  ],
  labs: ['Cleveland Laboratory', 'Chaim Laboratory', 'Jinich Laboratory', 'Daneman Laboratory'],
  responsibilities: [
    'Coordinating students before and during their stays',
    'Connecting students with researchers and host laboratories',
    'Working with university authorities, including the rector’s office',
    'Seeking funding and institutional support',
    'Speaking to students about research training',
  ],
  homeLine:
    'Fifteen Mexican students have completed research stays at UC San Diego through the program I co-founded and direct.',
  source: 'Figures as of December 2026, as reported by the program’s founders.',
} as const;

/** Community health (V3.1). Institutional facts: UC San Diego Today (13 Jul 2026) and the clinic's own site. */
export const community = {
  heading: 'Health Frontiers in Tijuana',
  spanish: 'Fronteras Saludables',
  role: 'Student volunteer, later coordinator',
  dates: 'From 2023',
  context:
    'Health Frontiers in Tijuana is a binational, student-run free clinic established in 2011 by the UC San Diego School of Medicine and UABC. It serves people facing poverty, homelessness and limited access to care in Tijuana’s Zona Norte, in collaboration with the Desayunador Salesiano Padre Chava.',
  mine: [
    'I joined the clinic in my first year of medical school and later took on coordination responsibilities. It was also my first collaboration with students from UC San Diego.',
    'At the same time I managed operations at DIAGMOL, a clinical laboratory in Tijuana. I saw that the laboratory’s diagnostic capacity matched a need at the clinic, and helped set up a collaboration through which DIAGMOL provided free laboratory testing for the clinic’s patients.',
  ],
  shows: 'Community health work across the border, coordination between institutions, and turning an available resource into access to diagnostics.',
} as const;

export const diagmol = {
  heading: 'DIAGMOL Clinical Laboratory',
  role: 'Operations manager',
  dates: 'Jan 2023 – Jun 2024',
  location: 'Tijuana, Mexico',
  text: 'Ran day-to-day operations of a clinical laboratory: staff and equipment coordination, customer service, marketing, sample collection and operational problem-solving. Medical and technical direction remained with the laboratory’s licensed professionals.',
} as const;

/** Honors (V3.1). Verified in the press: Uniradio Informa and PoderMX, 30 Nov 2026. */
export const honors = [
  {
    year: '2026',
    title: 'Baja California State Youth Award',
    original: 'Premio Estatal de la Juventud',
    detail: 'Innovation, Science and Technology, category for ages 18 to 29. Awarded by the Baja California State Youth Institute (Juventud BC).',
  },
] as const;

/** Selected presentations (V3.1). Kind says what the audience was; no talk is described as invited. */
export const talks = [
  {
    title: 'Effect of RBP knockdown in iPSC-derived cell types',
    venue: 'Lagier-Tourenne Laboratory meeting, Massachusetts General Hospital',
    date: 'Jan 2026',
    kind: 'Laboratory meeting',
    note: 'With Dulce Leyva',
  },
  {
    title: 'Our path as Mexican students to Harvard',
    venue: 'CEART Ensenada, Secretaría de Cultura de Baja California',
    date: 'Mar 2026',
    kind: 'Public talk',
    note: 'With Dulce Leyva. Given in Spanish',
  },
  {
    title: 'STMN2 in ALS and Science Beyond Frontiers',
    venue: 'CASAS, UC San Diego',
    date: '',
    kind: 'Program presentation',
    note: '',
  },
  {
    title: 'STMN2 in neurodegeneration',
    venue: 'ENLACE program, Jinich Laboratory, UC San Diego',
    date: '',
    kind: 'Program seminar',
    note: '',
  },
  {
    title: 'Research stay at the Cleveland Laboratory: stathmin-2 and nerve injury',
    venue: 'Cleveland Laboratory, UC San Diego',
    date: '2024',
    kind: 'Laboratory meeting',
    note: 'With Dulce Leyva',
  },
  {
    title: 'Talks on ALS research and research training abroad',
    venue: 'Universidad Autónoma de Baja California',
    date: '2024 – 2026',
    kind: 'Academic talks',
    note: '',
  },
] as const;

/** Companies (V3.1). BRIGA figures reported by the owner (2026-12-14), stated with their date. */
export const ventures = [
  {
    name: 'BRIGA Studio',
    role: 'Founder & CEO',
    dates: 'Jun 2026 – present',
    text: 'A B2B company in operation that produces training materials, websites and administrative systems for firms in civil protection, industrial safety and EHS in Mexico. It has served ten clients between June and December 2026, with a team of three sales representatives and a developer.',
    href: 'https://briga-studio.vercel.app/',
    hrefLabel: 'briga-studio.vercel.app',
    brand: true,
  },
  {
    name: 'SegurIA',
    role: 'Co-Founder & CEO',
    dates: '2026 – present',
    text: 'A company building a web platform for the internal civil protection programs that Mexican regulations require, with partners.',
    href: '/engineering/seguria/',
    hrefLabel: 'Case study',
    brand: false,
  },
  {
    name: 'GEA Scrubs',
    role: 'Co-Founder',
    dates: 'Jun 2025 – present',
    text: 'A Mexican brand of medical uniforms that I co-founded with a friend. It sells online.',
    href: 'https://geascrubs.com/',
    hrefLabel: 'geascrubs.com',
    brand: false,
  },
] as const;

export const projectsIntro =
  'Alongside research I build systems and companies. Each case study sets out the problem, how the system works, my role, how it was tested and where it stands.';

export const otherWork = [
  {
    title: 'MECAPP',
    status: 'Interactive prototype · market validation',
    text: 'A clickable prototype of connected software for independent auto repair shops and their customers, built to test the idea with workshops. MECAPP is not a commercial platform in operation.',
  },
  {
    title: 'Cardiovascular 3D Visualizer',
    status: 'Open-source learning tool',
    text: 'An interactive 3D model of cardiopulmonary circulation that I built to study from, showing the heart as two pumps in series and following a blood cell through the full circuit. It is an educational visualization, not a clinical or hemodynamic model.',
  },
] as const;

/** Page titles and descriptions (SEO_METADATA.md). Titles ≤ 60 characters, descriptions ≤ 160. */
export const seo = {
  home: {
    title: 'H. Isaac Rubio — Medical Student & Biomedical Researcher',
    description:
      'H. Isaac Rubio (Hugo Isaac Rubio Lara): medical student and biomedical researcher working toward computational biology and AI for science. PNAS co-author.',
  },
  research: {
    title: 'Research',
    description:
      'Research experience in ALS and neurodegeneration at UC San Diego and Massachusetts General Hospital / Harvard Medical School, and in computational biology.',
  },
  publications: {
    title: 'Publications',
    description:
      'Co-author of a 2025 PNAS study showing that stathmin-2 enhances motor axon regeneration independent of tubulin binding. Citation, context and links.',
  },
  projects: {
    title: 'Engineering',
    description:
      'Engineering and entrepreneurship of H. Isaac Rubio: AI-assisted document automation, SegurIA, BRIGA Sales OS and a computational residential visualization.',
  },
  leadership: {
    title: 'Leadership & Impact',
    description:
      'Science Beyond Frontiers, community health at Health Frontiers in Tijuana, and the 2026 Baja California State Youth Award of H. Isaac Rubio.',
  },
  about: {
    title: 'About',
    description:
      'About H. Isaac Rubio: from Tijuana to research in neurobiology and computational biology. His path, what drives it and where he is heading.',
  },
  cv: {
    title: 'CV',
    description:
      'Academic CV of H. Isaac Rubio: education, research, publication, presentations, honors, leadership, entrepreneurship and skills. PDF available.',
  },
  contact: {
    title: 'Contact',
    description:
      'Contact H. Isaac Rubio for research collaboration, academic programs or technology projects. Email and LinkedIn.',
  },
  notFound: {
    title: 'Page not found',
    description: 'The page you were looking for is not on this site.',
  },
} as const;
