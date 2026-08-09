export type LinkItem = {
  label: string;
  href: string;
  note?: string;
};

export type Initiative = {
  id: string;
  number: string;
  title: string;
  area: string;
  stage: string;
  question: string;
  summary: string;
  focus: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  links?: LinkItem[];
};

export type EducationProject = {
  id: string;
  number: string;
  title: string;
  category: string;
  stage: string;
  question: string;
  summary: string;
  guardrail: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
};

export type Engagement = {
  id: string;
  date?: string;
  title: string;
  venue: string;
  format: string;
  summary: string;
  href?: string;
  note?: string;
  topics: string[];
};

export const siteIdentity = {
  name: "Tama Thé, MD",
  thesis: "Solving problems with data-driven precision.",
  bio:
    "I am a pediatric emergency physician and medical educator. My work includes cancer-screening systems, rural diabetic-retinopathy screening, clinical assessment research, AI literacy, and the UK AI Incubator. Across those projects, I focus on how information reaches the person responsible for the next step.",
  email: "mailto:Tama.the@uky.edu?subject=Healthcare%20AI%20conversation",
};

export const incubatorSiteUrl = "https://aiincubator-uky.vercel.app";

export const forbesFeatureUrl =
  "https://www.forbes.com/sites/rayravaglia/2026/07/19/you-cant-outsource-understandinghow-two-universities-are-teaching-ai/";

export const wkytFeatureUrl =
  "https://www.wkyt.com/2026/02/27/uk-partners-with-microsoft-first-ai-conference-campus/";

export const credentials = [
  {
    label: "Clinical practice",
    detail: "Pediatric emergency physician",
  },
  {
    label: "Public health",
    detail:
      "University of Kentucky collaboration with Kentucky CHFS focused on cancer-screening gaps",
  },
  {
    label: "AI literacy",
    detail:
      "Foundational, hands-on courses available across the university to students, faculty, and staff",
  },
  {
    label: "Teaching",
    detail:
      "2025 Faculty Excellence in Teaching Award – College of Medicine",
  },
];

export const homePathways = [
  {
    number: "01",
    title: "AI in Healthcare",
    description:
      "Projects built around screening, access, logistics, and the human work that has to follow an AI result.",
    href: "/healthcare",
  },
  {
    number: "02",
    title: "AI in Medical Education",
    description:
      "Research and teaching on clinical reasoning, assessment, and learning in an AI-shaped workplace.",
    href: "/medical-education",
  },
  {
    number: "03",
    title: "AI Incubator",
    description:
      "A cross-campus community for learning to work with AI by testing ideas, building projects, and sharing what works.",
    href: "/incubator",
  },
  {
    number: "04",
    title: "AI Literacy",
    description:
      "Practice-based learning for testing AI, recognizing its limits, and deciding when it belongs in the work.",
    href: "/ai-literacy",
  },
  {
    number: "05",
    title: "Speaking",
    description:
      "Talks, workshops, and public conversations that start with real problems instead of a tour of AI tools.",
    href: "/speaking",
  },
];

export const literacyPractices = [
  {
    number: "01",
    title: "Use it.",
    summary:
      "Work with AI on recognizable tasks instead of only watching someone else demonstrate it.",
  },
  {
    number: "02",
    title: "Test it.",
    summary:
      "Look for missing context, unsupported confidence, and the places where a polished answer hides weak work.",
  },
  {
    number: "03",
    title: "Compare it.",
    summary:
      "Set the output beside trusted sources, professional standards, and the work a person would actually do.",
  },
  {
    number: "04",
    title: "Decide.",
    summary:
      "Know when AI helps, when more review is needed, and when it does not belong in the task.",
  },
];

export const literacyContexts = [
  {
    number: "01",
    title: "Curriculum",
    summary:
      "Learning experiences organized around capabilities, limitations, verification, and responsible use.",
  },
  {
    number: "02",
    title: "Faculty and learner development",
    summary:
      "Practice for clinicians, educators, staff, and students who are already encountering AI in everyday work.",
  },
  {
    number: "03",
    title: "Learning in public",
    summary:
      "Talks, workshops, and open demonstrations that begin with real problems instead of a product tour.",
  },
];

export const healthcareInitiatives: Initiative[] = [
  {
    id: "ahead",
    number: "01",
    title: "KY-AHEAD",
    area: "Population health / Oncology",
    stage: "Pre-launch workflow design",
    question:
      "How can care teams identify people due for cancer screening and help them complete it?",
    summary:
      "KY-AHEAD is designed to use data and AI-assisted review to identify Kentuckians who may be due for colorectal, cervical, or lung cancer screening. Care teams remain responsible for outreach, navigation, and scheduling.",
    focus:
      "A University of Kentucky collaboration with Kentucky CHFS focused on linking identification to outreach, navigation, scheduling, and completed care.",
    image: "/images/studio/ai-for-ky.png",
    imageAlt:
      "AI for Kentucky public-health concept visualization with an accurate relief map covered in dense cobalt and white pushpins",
    imageCaption: "Concept visualization",
    links: [
      {
        label: "Related Kentucky healthcare talk",
        href: "https://www.kentuckyrec.com/kentucky-rec-annual-conference-oct-23-2025-dr-tama-the-the-promise-of-ai-for-kentucky-healthcare/",
      },
    ],
  },
  {
    id: "retinopathy",
    number: "02",
    title: "Rural Diabetic Retinopathy Screening",
    area: "Rural health / Ophthalmology",
    stage: "Defining a bounded pilot",
    question:
      "Can rural screening identify diabetic retinopathy early enough for patients to receive follow-up care?",
    summary:
      "The proposed pilot would connect retinal cameras and AI-assisted triage in rural primary care with specialist review, referral, patient navigation, and documentation of completed follow-up.",
    focus:
      "The current work is defining who receives each referral, what can be handled locally, and who helps the patient reach follow-up care.",
    image: "/images/studio/retinopathy.png",
    imageAlt:
      "Conceptual studio visualization of a portable retinal camera, lenses, and a retinal image on a small monitor",
    imageCaption: "Concept visualization",
  },
  {
    id: "whole-blood-drone",
    number: "03",
    title: "Whole-Blood Drone Delivery",
    area: "Trauma / Aerospace",
    stage: "Phase 1 feasibility design",
    question:
      "Can whole-blood units travel by drone and still meet the requirements for emergency use?",
    summary:
      "The proposed nonclinical Phase 1 study would test whether a lightweight drone system can carry whole-blood units while preserving temperature and laboratory integrity.",
    focus:
      "The current work centers on the protocol, packaging, cold-chain performance, flight conditions, and the evidence required before any later rural field simulation.",
    image: "/images/studio/blood-drone.png",
    imageAlt:
      "Conceptual studio visualization of a large drone carrying an insulated container beside testing instruments and packaging materials",
    imageCaption: "Concept visualization",
  },
];

export const implementationQuestions = [
  {
    number: "01",
    label: "Model",
    question: "Does it work well enough for this job?",
  },
  {
    number: "02",
    label: "Workflow",
    question: "Whose day changes when the result appears?",
  },
  {
    number: "03",
    label: "Trust",
    question: "Will the person receiving it understand it?",
  },
  {
    number: "04",
    label: "Ownership",
    question: "Who is responsible for the next step?",
  },
  {
    number: "05",
    label: "Follow-up",
    question: "How will we know when it stops working?",
  },
];

export const educationProjects: EducationProject[] = [
  {
    id: "seef",
    number: "01",
    title: "SEEF",
    category: "Assessment research",
    stage: "Institutional rubrics / General-purpose LLM",
    question:
      "Can a general-purpose model evaluate performance using the rubrics schools already trust?",
    summary:
      "SEEF studies whether a general-purpose language model can support scoring within current institutional grading structures without task-specific model training. The work emphasizes rubric alignment, transparent rationale, and the variability introduced by prompts, model versions, and drift.",
    guardrail:
      "The purpose is to test the quality and limits of AI-supported evaluation—not to turn a fluent model response into unquestioned judgment.",
    image: "/media-wall/assessment-results.jpg",
    imageAlt:
      "Presentation still showing a comparison of human and AI ratings in an assessment study",
    imageCaption: "Assessment research presentation",
  },
  {
    id: "stemmler",
    number: "02",
    title: "Entrustable Professional AI",
    category: "Stemmler study / Formative assessment",
    stage: "Multi-center validation design",
    question:
      "Can formative assessment look more like the clinical work learners will actually do?",
    summary:
      "The proposed multi-center study evaluates AI-supported formative clinical-practice and performance assessment across bounded data interpretation, communication and documentation of reasoning, and sequential decisions in evolving cases.",
    guardrail:
      "The platform functions as a research instrument. Scores and feedback remain formative and research-use only while validity, fairness, feasibility, implementation, and learning signals are evaluated.",
    image: "/media-wall/assessment-engine.jpg",
    imageAlt:
      "Presentation still showing the code and interface behind an AI-supported assessment demonstration",
    imageCaption: "Assessment system demonstration",
  },
  {
    id: "reasoning",
    number: "03",
    title: "Clinical Reasoning and Assessment",
    category: "Medical education research",
    stage: "NBME fellowship completed June 2026",
    question:
      "How do we use AI to examine reasoning without making it the answer key?",
    summary:
      "Large language models can sound certain and polished even when the reasoning underneath is incomplete. This work asks how educators can make reasoning visible enough to test, question, and improve.",
    guardrail:
      "A plausible answer is not the same as defensible reasoning. Educators still need evidence, uncertainty, and a clear account of how a conclusion was reached.",
    image: "/media-wall/learning-sources.jpg",
    imageAlt:
      "Presentation slide from a discussion of evidence and transparency in AI-supported assessment",
    imageCaption: "AI and assessment discussion",
  },
];

export const engagements: Engagement[] = [
  {
    id: "medicolegal-symposium",
    date: "February 21, 2026",
    title: "AI in Healthcare",
    venue: "UK/NKU Medicolegal Symposium",
    format: "Keynote host and invited speaker",
    summary:
      "Hosted the opening physician-attorney roundtable and delivered separate sessions for legal and medical audiences on the operational and medicolegal implications of AI in healthcare.",
    topics: ["Healthcare", "Law", "Implementation"],
  },
  {
    id: "louisville-ai-week",
    date: "February 11, 2026",
    title: "Blueprint for Care: Moving AI from Concepts to Experiences",
    venue: "Louisville AI Week",
    format: "Invited presentation",
    summary:
      "A conversation with University of Kentucky leaders about moving healthcare AI from institutional strategy into practical experiences and workflows.",
    topics: ["Healthcare", "Strategy", "Implementation"],
  },
  {
    id: "aamc-emerging-technologies",
    date: "February 4–5, 2026",
    title: "Emerging Technologies for Teaching and Learning",
    venue: "Association of American Medical Colleges",
    format: "Planning committee and session moderator",
    summary:
      "Helped shape the national conference's AI program and moderated five sessions on emerging technologies in medical education.",
    topics: ["Medical education", "AI", "Convening"],
  },
  {
    id: "dreams-of-data",
    date: "October 23, 2025",
    title: "Dreams of Data: The Promise of AI for Kentucky Healthcare",
    venue: "Kentucky REC Annual Conference",
    format: "Invited talk",
    summary:
      "What Kentucky can do with better data, stronger connections, and a practical approach to AI in healthcare.",
    href: "https://www.kentuckyrec.com/2025-annual-conference/",
    topics: ["Healthcare", "Rural access", "Screening"],
  },
  {
    id: "kentucky-legislature-ai",
    date: "September 11, 2025",
    title: "Artificial Intelligence at the University of Kentucky",
    venue: "Kentucky General Assembly",
    format: "Legislative presentation",
    summary:
      "A presentation with Hubert Ballard on AI work across the University of Kentucky and UK HealthCare.",
    href: "https://www.youtube.com/watch?v=v1aHwVq0dLI&t=4664s",
    note: "Presentation begins at 1:17:44",
    topics: ["Kentucky", "Healthcare", "Higher education"],
  },
  {
    id: "old-dominion-grand-rounds",
    date: "June 9, 2025",
    title: "Using a Large Language Model to Grade Medical Student Notes",
    venue: "Old Dominion University",
    format: "Invited educational grand rounds",
    summary:
      "A discussion of what it takes to evaluate whether a language model can score medical student documentation accurately and reliably.",
    topics: ["Assessment", "Medical education", "Clinical reasoning"],
  },
  {
    id: "dawn-of-ai",
    date: "May 7, 2025",
    title: "The Dawn of AI in Medical Education",
    venue: "Society for Academic Emergency Medicine",
    format: "Webinar",
    summary:
      "What large language models mean for clinical reasoning, assessment, and the way physicians are trained.",
    href: "https://www.saem.org/detail-pages/media/the-dawn-of-ai-in-medical-education",
    topics: ["Medical education", "Reasoning", "Assessment"],
  },
  {
    id: "new-mexico-grand-rounds",
    date: "March 12, 2025",
    title: "The Dawn of AI in Medical Education",
    venue: "University of New Mexico",
    format: "Invited emergency medicine grand rounds",
    summary:
      "A practical look at how AI may change clinical reasoning, teaching, and assessment in emergency medicine.",
    topics: ["Medical education", "Emergency medicine", "Assessment"],
  },
  {
    id: "kentucky-future",
    title: "Creating an AI Future for Kentucky",
    venue: "Microsoft × University of Kentucky",
    format: "Public conversation",
    summary:
      "A Kentucky-centered conversation about students, faculty, the workforce, and what responsible AI adoption can make possible.",
    href: "https://www.youtube.com/watch?v=tjLBKX_7irw",
    topics: ["Kentucky", "AI literacy", "Workforce"],
  },
  {
    id: "precision-medicine",
    title: "Precision Medicine 2.0: Logistical Precision with AI",
    venue: "Markey Cancer Center",
    format: "CME presentation",
    summary:
      "Why precision medicine depends as much on logistics, access, navigation, and follow-through as it does on the science.",
    href: "https://cme.cecentral.com/node/3673/bio/11990/view",
    topics: ["Cancer", "Implementation", "Access"],
  },
  {
    id: "assessment",
    title: "AI for Assessment and Evaluation in Medical Education",
    venue: "Cassyni",
    format: "Invited presentation",
    summary:
      "What educators need to understand before using AI for assessment, scoring, and feedback.",
    href: "https://cassyni.com/events/R2RUrHw6cqfDzUzGihxfkq",
    note: "Tama's section begins at 19:00",
    topics: ["Assessment", "Evaluation", "Faculty development"],
  },
  {
    id: "personalizing-learning",
    title: "Personalizing Learning with AI",
    venue: "Cassyni",
    format: "Invited presentation",
    summary:
      "How AI is changing learning at work, including the quiet changes happening inside searches, drafts, and everyday workflows.",
    href: "https://cassyni.com/events/HVY1tsKLvcDMQrSyQAqNds",
    note: "Tama's section begins at 29:00",
    topics: ["Learning", "Clinical education", "AI literacy"],
  },
];

export const signatureTopics = [
  {
    number: "01",
    title: "Find the signal",
    summary:
      "Use the information already present across healthcare and public systems to identify risk and opportunity earlier.",
  },
  {
    number: "02",
    title: "Connect the systems",
    summary:
      "Build governed connections across institutions without requiring one organization to own every record or every function.",
  },
  {
    number: "03",
    title: "Own the next step",
    summary:
      "Return something useful to the person responsible for outreach, referral, treatment, teaching, or follow-up.",
  },
  {
    number: "04",
    title: "Learn across the network",
    summary:
      "Measure what happened, see where people are still being missed, and improve the system without losing local context.",
  },
];

export const speakingRecordVenues = [
  "Kentucky General Assembly",
  "UK/NKU Medicolegal Symposium",
  "Louisville AI Week",
  "National Board of Medical Examiners",
  "Association of American Medical Colleges",
  "Howard University",
];

export const contactEmail = siteIdentity.email;
