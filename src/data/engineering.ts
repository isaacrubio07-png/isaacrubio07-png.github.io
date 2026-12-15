// Engineering case studies (V3.1). Facts come from each system's own documentation, read locally and summarized:
// the document production system (its README and test suite, Nov 2026), SegurIA (the partners' project summary,
// high level only), BRIGA Sales OS (docs/ARCHITECTURE.md, docs/STATUS.md, docs/VALIDATION_REPORT.md, Nov 2026) and
// the residential visualization (project report). No code, configuration, business rule, price, client, partner
// or user data from those systems is reproduced here. Editorial master: 03_CONTENT/TECHNOLOGY_PROJECTS.md.

export interface Decision {
  title: string;
  text: string;
}

export interface Role {
  role: string;
  text: string;
}

export interface Layer {
  name: string;
  role?: string;
  parts: string[];
}

export interface CaseStudy {
  /** Id of the entry in the projects collection. */
  id: string;
  problem: string;
  scope: string;
  architecture?: { label: string; layers: Layer[]; note: string };
  pipeline?: { label: string; steps: { title: string; text?: string }[]; note: string };
  decisions: Decision[];
  testing: string[];
  testingNote?: string;
  /** V3.2: my role, one line per responsibility (problem definition, requirements, design, development, testing…). */
  mine: Role[];
  /** How the system was built: AI-assisted development under my direction, or with partners. One sentence. */
  agents: string;
  agentsTitle?: string;
  /** V3.1: what the system produces, for systems whose screens are not public. */
  outputs?: string[];
  /** V3.1: why it matters for the business. */
  relevance?: string;
  current: string;
  limitations: string[];
}

/** How I build: one short note, linked from every case (V3.2: the roles named once, here). */
export const howIBuild = {
  title: 'How I build',
  lead: 'In each system I own the problem definition, product strategy, requirements, system and workflow design, testing and operational rollout. The code is produced through AI-assisted development under my direction; in SegurIA, my partners lead the engineering.',
} as const;

export const cases: CaseStudy[] = [
  {
    id: 'document-automation',
    problem:
      'Every training course BRIGA Studio delivers is a set of documents: a presentation, an instructor script, an exam, a printed manual and a delivery package. They must agree with each other and cite current Mexican standards correctly. Built by hand, each course meant rebuilding the same documents, and keeping them consistent was the bottleneck.',
    scope:
      'An internal production system. Each course is written once as a structured definition; the system drafts, builds, checks and packages every document from it, and people approve the syllabus and the final result.',
    pipeline: {
      label: 'Document production workflow, from course definition to delivery package',
      steps: [
        { title: 'Course definition', text: 'One structured file per course, validated against a schema' },
        { title: 'Syllabus approval', text: 'A person approves; any later change invalidates the approval' },
        { title: 'Drafting', text: 'AI agents draft sections in parallel, then they are integrated' },
        { title: 'Build', text: 'Presentation, instructor script, exam, manual and package' },
        { title: 'Automated checks', text: 'Content, outputs, packaging and Spanish spelling' },
        { title: 'Independent review', text: 'A separate reviewer agent, corrections, and final human review' },
      ],
      note: 'The workflow as designed and in use.',
    },
    outputs: [
      'Presentation (PDF)',
      'Instructor script (PDF)',
      'Exam (Word document)',
      'Trifold participant manual (PDF)',
      'A validated delivery package',
    ],
    decisions: [
      {
        title: 'Approval tied to the content',
        text: 'The syllabus approval is recorded against a fingerprint of its content, so a change after approval sends it back for review.',
      },
      {
        title: 'Standards from a verified source',
        text: 'References to Mexican standards come from one verified data file, not from what a language model remembers.',
      },
      {
        title: 'The reviewer does not write',
        text: 'Content is checked by a separate reviewer agent and then by a person, never only by the agent that drafted it.',
      },
      {
        title: 'Local and without paid services',
        text: 'The system runs on one machine with open-source libraries, and it can resume a production run where it stopped.',
      },
    ],
    testing: [
      '67 automated test cases for integration, link planning, auditing and quality checks',
      'Checks on every generated document and on the final package before delivery',
      'Spelling checks in Spanish',
      'A person reviews and approves before anything reaches a client',
    ],
    mine: [
      { role: 'Problem definition', text: 'Mapped the studio’s manual process and identified consistency as the bottleneck' },
      { role: 'Product strategy and requirements', text: 'Defined what a complete course package must contain and how it is approved' },
      { role: 'System and workflow design', text: 'Designed the workflow, its approval gates, its quality criteria and the verified source of standards' },
      { role: 'AI-assisted development', text: 'Directed the build of the pipeline and of its drafting and review steps' },
      { role: 'Testing and operation', text: 'Put the system into client work; I approve each syllabus and each final delivery' },
    ],
    agents: 'The pipeline and its 67 automated tests were produced through AI-assisted development under my direction.',
    relevance:
      'Course production is the studio’s main service. The system lets a small team deliver complete, consistent course packages, and it is the part of the business I have automated most.',
    current: 'In use for client work. By November 2026 it had produced twelve courses in two batches.',
    limitations: [
      'Human review remains part of every delivery, because generated content can contain errors.',
      'Built for one kind of document set; other formats need new templates.',
    ],
  },
  {
    id: 'seguria',
    problem:
      'Many workplaces in Mexico must keep an internal civil protection program: a long, regulated document with legal data, emergency brigades, risk analysis and annexes. It is usually assembled by hand in word processors, which makes completeness, versions and updates hard to control.',
    scope:
      'A web platform, shared by many client companies, to prepare these programs section by section, check that they are complete, freeze approved versions and export the final document.',
    architecture: {
      label: 'SegurIA platform architecture, simplified',
      layers: [
        { name: 'Web application', role: 'single-page application', parts: ['Sign-in per user and company', 'Guided sections of the program'] },
        { name: 'API', role: 'serverless functions', parts: ['Input validation', 'Completeness checks', 'Access per company'] },
        { name: 'Data', parts: ['Relational database', 'File storage for annexes'] },
        { name: 'Document generation', role: 'background worker', parts: ['Queued jobs', 'Frozen versions', 'Download of the final document'] },
      ],
      note: 'High-level view of the platform.',
    },
    decisions: [
      {
        title: 'Check before export',
        text: 'A program cannot be exported until its required sections are complete and valid.',
      },
      {
        title: 'Frozen versions',
        text: 'Each approved version is frozen, so what was delivered can always be reproduced.',
      },
      {
        title: 'Generation in the background',
        text: 'Long documents are generated by a separate worker, so the application stays responsive.',
      },
    ],
    testing: ['An automated test suite for the backend, maintained with my partners'],
    mine: [
      { role: 'Company leadership', text: 'Lead the company as CEO: priorities, partnerships and commercial direction' },
      { role: 'Problem definition and requirements', text: 'Defined what the platform must cover, from the structure of the regulated document to the information it needs' },
      { role: 'Domain knowledge', text: 'Bring the civil protection practice of BRIGA Studio into the product' },
      { role: 'Product review', text: 'Review and test the product with my partners as it is built' },
    ],
    agentsTitle: 'Who builds it',
    agents: 'The software is built with my partners, who lead its engineering.',
    current: 'In development with partners.',
    limitations: ['In development: scope and architecture may still change.'],
  },
  {
    id: 'briga-sales-os',
    problem:
      "BRIGA Studio needed one place to run its own sales process: which companies are prospects, who is assigned to each, what was done and what comes next, and how commissions are calculated, with control over who can see and export what.",
    scope:
      'Internal software for the studio’s own team: a company and prospect directory, assignment of prospects to sales representatives, opportunity and follow-up tracking, commission tracking, notifications and an executive dashboard, on desktop and on the phone.',
    architecture: {
      label: 'BRIGA Sales OS architecture, from the browser to the database',
      layers: [
        { name: 'Browser', role: 'desktop for management, phone for sales', parts: ['Server-rendered pages', 'No database keys in the browser'] },
        { name: 'Application server', role: 'Next.js', parts: ['Session check on every page and action', 'Input validation', 'Role guards'] },
        {
          name: 'Database',
          role: 'PostgreSQL on Supabase',
          parts: ['Row-level security by role and assignment', 'Transactional procedures for sensitive writes', 'Append-only audit log', 'Scheduled jobs'],
        },
        {
          name: 'Platform services',
          role: 'Supabase',
          parts: ['Invitations and multi-factor sign-in for the administrator', 'Private file storage', 'Email outbox with retries'],
        },
      ],
      note: 'Simplified from the system’s architecture documentation.',
    },
    decisions: [
      {
        title: 'All data access on the server',
        text: 'The browser never receives a database key. Pages and actions run on the server with the user’s own session.',
      },
      {
        title: 'Checks at every layer',
        text: 'Access is checked in the page, in the action and again in the database through row-level security, so one missed check does not expose data.',
      },
      {
        title: 'Sensitive writes as single transactions',
        text: 'Assignments, activity records and imports run as database procedures that validate role and rules and write everything at once.',
      },
      {
        title: 'Approval before risk',
        text: 'Releasing prospects and exporting data require explicit approval, and every change leaves an audit record.',
      },
    ],
    testing: [
      '120 unit tests and 178 integration tests against a real local PostgreSQL database, including the access policies',
      'Browser tests of the main flows with fictitious data',
      'An independent security review before any deployment, with findings fixed under regression tests or documented',
      'Type checking and linting with no errors',
    ],
    testingNote: 'Results of the local validation of November 2026.',
    mine: [
      { role: 'Product strategy', text: 'Defined the sales rules and approval policies as the company’s CEO' },
      { role: 'Workflow design', text: 'Designed the workflows for the management and sales roles' },
      { role: 'Requirements and development', text: 'Directed an AI-assisted build in phases, each with its own requirements' },
      { role: 'Testing', text: 'Reviewed each phase’s validation report before approving the next' },
    ],
    agents: 'The code, its automated tests and most of the technical documentation were produced through AI-assisted development under my direction.',
    current: 'Implemented and tested locally with fictitious data. Production depends on external validations and on my approval as CEO.',
    limitations: ['Not yet deployed; validated in a local environment with fictitious data only.'],
  },
  {
    id: 'residential-visualization',
    problem:
      'My family was not satisfied with the design proposals they had received for a house. Could AI-assisted 3D tools let them walk through the design before building, while marking clearly what the model does not define?',
    scope: 'Interiors of one residential design, ending in a walkthrough of 2 minutes 15 seconds at 1080p and 24 frames per second.',
    pipeline: {
      label: 'Residential visualization pipeline',
      steps: [
        { title: 'Building model', text: 'IFC / BIM model of the design' },
        { title: 'Scripted scenes', text: 'Scenes built by Python scripts in Blender' },
        { title: 'Automated rendering', text: 'Frames rendered without manual steps' },
        { title: 'Quality checks', text: 'Automated checks on the result' },
        { title: 'Walkthrough', text: 'Video assembled with ffmpeg' },
      ],
      note: 'Pipeline of the exercise.',
    },
    decisions: [
      {
        title: 'Uncertainty on screen',
        text: 'Elements that the model does not define are labeled in the video as visual hypotheses.',
      },
      {
        title: 'Differences written down',
        text: 'Where the visualization and the real building may differ, the difference was documented.',
      },
    ],
    testing: ['Automated quality checks on the final video before delivery'],
    mine: [
      { role: 'Requirements', text: 'Defined the requirements with my family and organized the project in phases' },
      { role: 'Workflow design', text: 'Designed the pipeline, from the building model to the final video' },
      { role: 'AI-assisted development', text: 'Directed the modeling, scripting and rendering steps' },
      { role: 'Testing', text: 'Verified the renders and the final video before delivery' },
    ],
    agents: 'The scripts that build and render the scenes were produced through AI-assisted development under my direction.',
    current: 'Completed. A conceptual visualization of the interiors.',
    limitations: ['I am not an architect. This is a conceptual visualization, not a construction document, and it shows only the interiors.'],
  },
];

export const caseById = (id: string) => cases.find((entry) => entry.id === id);
