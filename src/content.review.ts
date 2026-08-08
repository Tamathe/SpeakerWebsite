import type { SiteContent } from "./types";

const updatedAt = "2026-08-08";
const approvedCopyVerifiedAt = "2026-07-10";

export const content = {
  site: {
    name: "Tama Thé, MD",
    shortName: "Tama Thé",
    defaultOrigin: "http://127.0.0.1:4173",
    profileUrl: "https://medicine.uky.edu/users/tsthe2",
    seo: {
      title: "Tama Thé, MD | Useful AI in Healthcare",
      description:
        "Tama Thé is a physician, educator, and builder working on practical AI in healthcare, medical education, and public-health implementation in Kentucky.",
      canonicalPath: "/",
      updatedAt,
      image: "/og.png",
      type: "profile",
    },
  },
  hero: {
    name: "Tama Thé",
    statement: "Making AI useful in healthcare.",
    descriptor: "Physician. Educator. Builder.",
    summary:
      "Clinical AI work across screening, education, assessment, and implementation—grounded in Kentucky problems and the people solving them.",
    primaryAction: { label: "Explore the work", href: "#field" },
    secondaryAction: { label: "For organizers", href: "/speaking/" },
  },
  heroMedia: {
    state: "source-offline",
    label: "Kentucky healthcare AI in the field",
    fallback:
      "A static signal map is shown while the documentary montage awaits source-drive access and reuse clearance.",
  },
  signalNodes: [
    {
      id: "cancer-screening",
      projectId: "ahead-cancer-screening",
      label: "Cancer screening",
      shortLabel: "Screening",
      summary:
        "Use linked public-health data to identify people overdue for high-impact prevention and connect analysis to an accountable next step.",
      evidence:
        "A state-university partnership is working with Kentucky Medicaid claims data to identify screening gaps.",
      relatedTalk: "Dreams of Data",
      mediaStoryId: "cancer-screening",
      accent: "chartreuse",
    },
    {
      id: "retinopathy",
      projectId: "diabetic-retinopathy",
      label: "Diabetic retinopathy",
      shortLabel: "Retinopathy",
      summary:
        "Bring AI-supported retinal screening closer to primary care while keeping referral and follow-up responsibility visible.",
      evidence:
        "UK HealthCare has implemented AI-assisted retinal screening, creating a concrete institutional context for this work.",
      relatedTalk: "Dreams of Data",
      mediaStoryId: "diabetic-retinopathy",
      accent: "cyan",
    },
    {
      id: "rural-access",
      projectId: "rural-access",
      label: "Rural access and infrastructure",
      shortLabel: "Rural access",
      summary:
        "Treat distance, workforce, handoffs, language, and statewide infrastructure as design constraints—not footnotes.",
      evidence:
        "This is a cross-project theme. A distinct public case study remains in editorial verification.",
      relatedTalk: "Precision Medicine 2.0",
      mediaStoryId: "human-connection",
      accent: "orange",
    },
    {
      id: "ai-literacy",
      projectId: "ai-literacy-at-scale",
      label: "AI literacy",
      shortLabel: "Literacy",
      summary:
        "Build judgment about when AI is useful, risky, or beside the point across students, faculty, staff, and clinicians.",
      evidence:
        "University-wide courses and faculty development now provide visible, institutionally documented learning pathways.",
      relatedTalk: "The Dawn of AI in Medical Education",
      mediaStoryId: "incubator-in-action",
      accent: "chartreuse",
    },
    {
      id: "clinical-reasoning",
      projectId: "clinical-reasoning-ai",
      label: "Clinical reasoning and assessment",
      shortLabel: "Reasoning",
      summary:
        "Study generative AI as a reference for diagnostic reasoning and assessment without confusing fluency with clinical reliability.",
      evidence:
        "The work is grant-supported; public study details and outcomes remain intentionally limited until verified.",
      relatedTalk: "AI for Assessment and Evaluation",
      mediaStoryId: "better-physician",
      accent: "white",
    },
  ],
  projects: [
    {
      id: "ahead-cancer-screening",
      slug: "ahead-cancer-screening",
      title: "AHEAD: closing Kentucky’s cancer-screening gap",
      shortTitle: "Cancer-screening gaps",
      summary:
        "A state-funded CHFS partnership using AI and linked public-health data to identify people overdue for high-impact prevention and support tailored outreach.",
      problem:
        "Screening eligibility, outreach, scheduling, and follow-through are distributed across systems. A useful model must lead to an accountable care step, not merely a risk score.",
      approach:
        "The approved public description centers on Medicaid claims data, geospatial analysis, tailored communication, and connection to screening pathways. Outcome claims are intentionally withheld while the project is active.",
      role: "Tama is identified in the approved site copy as principal investigator for the state-funded work.",
      status: "active",
      publication: "approved",
      evidence: [
        {
          id: "ahead-uk-healthcare-profile",
          label: "Institutional feature",
          claim:
            "UK HealthCare describes a state-university partnership using Medicaid claims data to identify people due for cancer screening.",
          state: "externally-verified",
          evidenceType: "institutional-page",
          sourceUrl: "https://ukhealthcare.uky.edu/wellness-community/blog/data-diagnosis",
          sourceLabel: "UK HealthCare: From Data to Diagnosis",
          verifiedAt: updatedAt,
        },
        {
          id: "ahead-approved-role-copy",
          label: "Approved biographical copy",
          claim: "Principal investigator for the state-funded AHEAD project.",
          state: "approved-copy",
          evidenceType: "approved-biographical-copy",
          verifiedAt: approvedCopyVerifiedAt,
        },
      ],
      storyIds: ["cancer-screening", "human-connection"],
      talkIds: ["dreams-of-data", "precision-medicine-2"],
      noteIds: ["what-cancer-screening-asks-of-ai", "quiet-work-healthcare-ai"],
      openQuestions: [
        "Confirm the public expansion of AHEAD, project dates, and current stage.",
        "Add an official grant or program record and approved partner attribution.",
        "Publish measured outcomes only after they are reviewed and sourced.",
      ],
      lastVerifiedAt: updatedAt,
      seo: {
        title: "AHEAD Cancer-Screening Work | Tama Thé",
        description:
          "How a Kentucky public-health collaboration is connecting data, screening gaps, outreach, and accountable follow-through.",
        canonicalPath: "/work/ahead-cancer-screening/",
        updatedAt,
        image: "/og.png",
        type: "article",
      },
    },
    {
      id: "diabetic-retinopathy",
      slug: "diabetic-retinopathy",
      title: "Diabetic-retinopathy screening closer to primary care",
      shortTitle: "Diabetic retinopathy",
      summary:
        "AI-supported screening and follow-up work aimed at earlier detection, clearer handoffs, and practical patient navigation.",
      problem:
        "Retinal disease can advance before symptoms become obvious. Detection is only one part of the workflow; referral, communication, and follow-up still determine whether screening helps.",
      approach:
        "The work explores camera-based screening in more reachable clinical settings while treating escalation and navigation as part of the product boundary.",
      role: "The approved copy identifies this as one of Tama’s active clinical-AI project areas. Exact role, partners, and evaluation design still need a public source.",
      status: "needs-verification",
      publication: "approved",
      evidence: [
        {
          id: "retinopathy-uk-healthcare",
          label: "Institutional context",
          claim:
            "UK HealthCare documents an AI-powered retinal-screening camera in clinical use at the Barnstable Brown Diabetes Center.",
          state: "externally-verified",
          evidenceType: "institutional-page",
          sourceUrl:
            "https://ukhealthcare.uky.edu/blog/post/barnstable-brown-retinal-scanning-ai",
          sourceLabel: "UK HealthCare: AI-powered retinal screening",
          verifiedAt: updatedAt,
        },
        {
          id: "retinopathy-approved-copy",
          label: "Approved project copy",
          claim: "AI-supported screening and follow-up are active areas of work.",
          state: "approved-copy",
          evidenceType: "approved-biographical-copy",
          verifiedAt: approvedCopyVerifiedAt,
        },
      ],
      storyIds: ["diabetic-retinopathy", "human-connection"],
      talkIds: ["dreams-of-data"],
      noteIds: ["quiet-work-healthcare-ai"],
      openQuestions: [
        "Confirm institutions, geography, dates, project stage, and Tama’s role.",
        "Document workflow ownership after a positive screen.",
        "Add evaluation measures and results only when approved.",
      ],
      lastVerifiedAt: updatedAt,
      seo: {
        title: "Diabetic-Retinopathy Screening Work | Tama Thé",
        description:
          "Clinical-AI work on earlier retinal-disease detection, practical handoffs, and patient follow-through.",
        canonicalPath: "/work/diabetic-retinopathy/",
        updatedAt,
        image: "/og.png",
        type: "article",
      },
    },
    {
      id: "clinical-reasoning-ai",
      slug: "clinical-reasoning-ai",
      title: "Clinical reasoning AI",
      shortTitle: "Clinical reasoning",
      summary:
        "Grant-supported work exploring generative AI as a reference for diagnostic reasoning and decision-making in complex patient care.",
      problem:
        "Language models can sound clinically fluent without being clinically dependable. Evaluation must separate style, reasoning process, factual grounding, and the safety of a proposed next step.",
      approach:
        "The public scope is intentionally narrow: study generative AI as a reference for reasoning and assessment, with human judgment remaining responsible for interpretation and care.",
      role: "Tama’s approved biography includes grant-supported clinical-reasoning work. Funder, study design, collaborators, and outputs still need publication clearance.",
      status: "needs-verification",
      publication: "approved",
      evidence: [
        {
          id: "reasoning-approved-copy",
          label: "Approved project copy",
          claim: "Grant-supported clinical-reasoning AI work is underway.",
          state: "needs-citation",
          evidenceType: "approved-biographical-copy",
          verifiedAt: approvedCopyVerifiedAt,
        },
      ],
      storyIds: ["better-physician", "human-connection"],
      talkIds: ["dawn-of-ai", "assessment-evaluation"],
      noteIds: ["ai-literacy-clinical-infrastructure"],
      openQuestions: [
        "Add the public funder, research question, study design, and project dates.",
        "Confirm Tama’s role and approved collaborator attribution.",
        "Link abstracts, papers, or results when available.",
      ],
      lastVerifiedAt: updatedAt,
      seo: {
        title: "Clinical Reasoning and AI | Tama Thé",
        description:
          "Work on evaluating generative AI as a reference for diagnostic reasoning, assessment, and complex care decisions.",
        canonicalPath: "/work/clinical-reasoning-ai/",
        updatedAt,
        image: "/og.png",
        type: "article",
      },
    },
    {
      id: "ai-literacy-at-scale",
      slug: "ai-literacy-at-scale",
      title: "AI literacy at scale",
      shortTitle: "AI literacy",
      summary:
        "University-wide curriculum and faculty development helping clinicians, educators, staff, and students use AI with better judgment.",
      problem:
        "Access to AI tools is moving faster than shared language for evaluating them. People need practice recognizing useful work, failure modes, ethical boundaries, and when not to automate.",
      approach:
        "Courses, faculty and staff training, and the AI Incubator create several entry points: foundational judgment, hands-on building, and cross-disciplinary collaboration.",
      role: "Institutional sources identify Tama as a co-creator and leader of AI-literacy curriculum and as founder of the College of Medicine AI Incubator.",
      status: "active",
      publication: "approved",
      evidence: [
        {
          id: "literacy-tek100",
          label: "Course announcement",
          claim:
            "UK identifies Tama Thé and Katherine Thompson as co-creators and leaders of TEK 100, a foundational AI-literacy course.",
          state: "externally-verified",
          evidenceType: "institutional-page",
          sourceUrl: "https://uknow.uky.edu/node/258346",
          sourceLabel: "UKNow: New UK course builds AI skills across every major",
          verifiedAt: updatedAt,
        },
        {
          id: "literacy-alt-hub",
          label: "Faculty and staff curriculum",
          claim:
            "The ALT Hub launched an online AI-literacy course for faculty and staff in 2026.",
          state: "externally-verified",
          evidenceType: "institutional-page",
          sourceUrl:
            "https://uknow.uky.edu/campus-news/uk-alt-hub-launches-new-ai-literacy-course-faculty-staff",
          sourceLabel: "UKNow: ALT Hub AI literacy course",
          verifiedAt: updatedAt,
        },
        {
          id: "literacy-microsoft",
          label: "AI in action",
          claim:
            "UK describes a campuswide AI-building community and its collaboration with Microsoft.",
          state: "externally-verified",
          evidenceType: "institutional-page",
          sourceUrl:
            "https://uknow.uky.edu/campus-news/microsoft-spotlights-uk-s-campuswide-approach-ai",
          sourceLabel: "UKNow: Microsoft spotlights UK’s campuswide AI approach",
          verifiedAt: updatedAt,
        },
      ],
      storyIds: ["incubator-in-action", "better-physician"],
      talkIds: ["dawn-of-ai", "personalizing-learning", "assessment-evaluation"],
      noteIds: ["ai-literacy-clinical-infrastructure"],
      openQuestions: [
        "Add approved participation and evaluation measures when available.",
        "Confirm public attribution for every co-creator and contributor named on this site.",
        "Link any reusable curriculum materials that are cleared for public access.",
      ],
      lastVerifiedAt: updatedAt,
      seo: {
        title: "AI Literacy at Scale | Tama Thé",
        description:
          "University-wide AI literacy, faculty development, and hands-on learning grounded in judgment and responsible practice.",
        canonicalPath: "/work/ai-literacy-at-scale/",
        updatedAt,
        image: "/og.png",
        type: "article",
      },
    },
    {
      id: "rural-access",
      slug: "rural-access",
      title: "Rural access and statewide infrastructure",
      shortTitle: "Rural access",
      summary:
        "A cross-project lens for designing healthcare AI around distance, workforce constraints, language, handoffs, and public infrastructure.",
      problem:
        "A technically capable tool can still fail when specialists, broadband, transportation, local workflow, or follow-up capacity are scarce.",
      approach:
        "This page connects verified themes across the cancer-screening, health-literacy, and implementation work. It is not represented as a separate funded project.",
      role: "Tama’s public talks consistently frame statewide reach and human expertise as implementation constraints. A separate project record has not yet been verified.",
      status: "thematic",
      publication: "editorial-review",
      evidence: [
        {
          id: "rural-context",
          label: "Institutional context",
          claim:
            "UK HealthCare describes rural geography and specialist shortages as central constraints on Kentucky cancer care.",
          state: "externally-verified",
          evidenceType: "institutional-page",
          sourceUrl: "https://ukhealthcare.uky.edu/wellness-community/blog/data-diagnosis",
          sourceLabel: "UK HealthCare: From Data to Diagnosis",
          verifiedAt: updatedAt,
        },
      ],
      storyIds: ["cancer-screening", "human-connection"],
      talkIds: ["dreams-of-data", "precision-medicine-2"],
      noteIds: ["what-cancer-screening-asks-of-ai", "quiet-work-healthcare-ai"],
      openQuestions: [
        "Confirm whether this should become a distinct project or remain a cross-project theme.",
        "Add a public source for any infrastructure initiative named here.",
      ],
      lastVerifiedAt: updatedAt,
      seo: {
        title: "Rural Access and Healthcare AI | Tama Thé",
        description:
          "An editorial field note connecting rural access, workforce constraints, public infrastructure, and healthcare AI implementation.",
        canonicalPath: "/work/rural-access/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
  ],
  mediaStories: [
    {
      id: "cancer-screening",
      slug: "closing-kentucky-cancer-screening-gaps",
      title: "Closing Kentucky’s cancer-screening gaps",
      summary:
        "A practical story about geography, linked data, overdue screening, and the step after identification.",
      context: "Excerpt selected from Precision Medicine 2.0.",
      sourceClip: "C0029",
      sourceRange: "00:21:27–00:22:06",
      durationSeconds: 39,
      transcript: [
        "When you look at the state of Kentucky, depending on where you live—depending on your ZIP code—there might be a ten-year difference in your life expectancy.",
        "We have a state-university partnership between UK and the Cabinet for Health and Family Services, and ten years of data to identify patients who are due for cancer screening but have not received it yet.",
        "We are going to create geospatial modeling so the Cabinet can intervene and try to close some of those screening gaps.",
      ],
      transcriptReview: "machine-draft",
      rights: "unverified",
      publication: "editorial-review",
      relatedSignal: "cancer-screening",
      relatedProjectIds: ["ahead-cancer-screening", "rural-access"],
      accent: "chartreuse",
      assets: { state: "source-offline" },
      seo: {
        title: "Closing Kentucky’s Cancer-Screening Gaps | Tama Thé",
        description:
          "A transcript-first preview about using linked data and accountable outreach to close cancer-screening gaps.",
        canonicalPath: "/stories/closing-kentucky-cancer-screening-gaps/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
    {
      id: "diabetic-retinopathy",
      slug: "diabetic-retinopathy-in-primary-care",
      title: "Diabetic-retinopathy screening in primary care",
      summary:
        "Move capable screening closer to patients without losing the handoff after detection.",
      context: "Excerpt selected from Precision Medicine 2.0.",
      sourceClip: "C0029",
      sourceRange: "00:37:18–00:37:37",
      durationSeconds: 19,
      transcript: [
        "Now you can explain that to diabetic retinopathy.",
        "We are working on getting these cameras into primary-care physicians’ offices because there are already deep-learning models that are very good at detecting the microvascular changes that come with diabetic retinopathy.",
      ],
      transcriptReview: "machine-draft",
      rights: "unverified",
      publication: "editorial-review",
      relatedSignal: "retinopathy",
      relatedProjectIds: ["diabetic-retinopathy"],
      accent: "cyan",
      assets: { state: "source-offline" },
      seo: {
        title: "Diabetic-Retinopathy Screening in Primary Care | Tama Thé",
        description:
          "A transcript-first preview about AI-assisted retinal screening closer to primary care.",
        canonicalPath: "/stories/diabetic-retinopathy-in-primary-care/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
    {
      id: "human-connection",
      slug: "human-connection-in-ai-enabled-care",
      title: "Human connection in AI-enabled care",
      summary:
        "Precision and efficiency matter because they can protect the time people spend with one another.",
      context: "Excerpt selected from Precision Medicine 2.0.",
      sourceClip: "C0029",
      sourceRange: "00:55:36–00:56:04",
      durationSeconds: 28,
      transcript: [
        "I think there is an insatiable thirst for human connection in healthcare.",
        "I do not think any of us are going to be out of a job. I think we are going to be a little more precise and a little more impactful with the time that we spend.",
      ],
      transcriptReview: "machine-draft",
      rights: "unverified",
      publication: "editorial-review",
      relatedSignal: "rural-access",
      relatedProjectIds: ["rural-access", "ahead-cancer-screening"],
      accent: "orange",
      assets: { state: "source-offline" },
      seo: {
        title: "Human Connection in AI-Enabled Care | Tama Thé",
        description:
          "A transcript-first preview about using AI to make clinical time more precise and more human.",
        canonicalPath: "/stories/human-connection-in-ai-enabled-care/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
    {
      id: "incubator-in-action",
      slug: "ai-incubator-in-action",
      title: "The AI Incubator in action",
      summary:
        "Students and faculty from across campus learn by building, testing, and sharing work in public.",
      context: "Excerpt selected from the AI in Action showcase.",
      sourceClip: "C0040",
      sourceRange: "00:03:15–00:03:37",
      durationSeconds: 22,
      transcript: [
        "Everyone wearing these blue name tags is part of the AI Incubator.",
        "They are a group of students and faculty from across campus who think AI is going to change the world, and we are trying to lean into it.",
      ],
      transcriptReview: "machine-draft",
      rights: "unverified",
      publication: "editorial-review",
      relatedSignal: "ai-literacy",
      relatedProjectIds: ["ai-literacy-at-scale"],
      accent: "chartreuse",
      assets: { state: "source-offline" },
      seo: {
        title: "The AI Incubator in Action | Tama Thé",
        description:
          "A transcript-first preview of a cross-campus community learning AI by building together.",
        canonicalPath: "/stories/ai-incubator-in-action/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
    {
      id: "better-physician",
      slug: "learning-ai-to-become-a-better-physician",
      title: "Learning AI to become a better physician",
      summary:
        "A medical student describes learning the tool early enough to use it with judgment later.",
      context: "Excerpt selected from the AI in Action showcase.",
      sourceClip: "C0047",
      sourceRange: "00:01:46–00:02:14",
      durationSeconds: 28,
      transcript: [
        "We are going through medical school at a pivotal time. We have been given this incredible new tool of AI, and there are many directions for how we could use it.",
        "I wanted to learn more because I think it could make me a better physician—to have this tool in my back pocket—and it is something I am going to need to understand.",
      ],
      transcriptReview: "machine-draft",
      rights: "unverified",
      publication: "editorial-review",
      relatedSignal: "clinical-reasoning",
      relatedProjectIds: ["clinical-reasoning-ai", "ai-literacy-at-scale"],
      accent: "white",
      assets: { state: "source-offline" },
      seo: {
        title: "Learning AI to Become a Better Physician | Tama Thé",
        description:
          "A transcript-first student perspective on understanding AI during medical training.",
        canonicalPath: "/stories/learning-ai-to-become-a-better-physician/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
  ],
  talks: [
    {
      id: "dreams-of-data",
      title: "Dreams of Data: The Promise of AI for Kentucky Healthcare",
      audience: "Kentucky REC Annual Conference",
      summary:
        "Data-driven precision medicine, screening, and practical implementation across Kentucky healthcare.",
      href: "https://www.kentuckyrec.com/2025-annual-conference/",
      publication: "approved",
    },
    {
      id: "precision-medicine-2",
      title: "Precision Medicine 2.0: Logistical Precision with AI",
      audience: "Markey Cancer Center",
      summary:
        "A healthcare implementation talk on making precision medicine more operational, reachable, and useful.",
      href: "https://cme.cecentral.com/node/3673/bio/11990/view",
      publication: "approved",
    },
    {
      id: "dawn-of-ai",
      title: "The Dawn of AI in Medical Education",
      audience: "SAEM webinar",
      summary:
        "Large language models, clinical-reasoning assessment, and the future of medical education.",
      href: "https://www.saem.org/detail-pages/media/the-dawn-of-ai-in-medical-education",
      publication: "approved",
    },
    {
      id: "personalizing-learning",
      title: "Personalizing Learning with AI",
      audience: "Cassyni",
      summary:
        "AI as an invisible layer over professional life, learning, and the systems clinicians work inside.",
      href: "https://cassyni.com/events/HVY1tsKLvcDMQrSyQAqNds",
      note: "Session begins at 29:00.",
      publication: "approved",
    },
    {
      id: "assessment-evaluation",
      title: "AI for Assessment and Evaluation in Medical Education",
      audience: "Cassyni",
      summary:
        "Why educators need to build, test, and understand AI-powered tools for assessment and feedback.",
      href: "https://cassyni.com/events/R2RUrHw6cqfDzUzGihxfkq",
      note: "Session begins at 19:00.",
      publication: "approved",
    },
    {
      id: "blueprint-for-care",
      title: "Blueprint for Care",
      audience: "Louisville AI Week",
      summary:
        "How the University of Kentucky is moving healthcare AI from concepts to enterprise-scale experiences.",
      publication: "editorial-review",
    },
  ],
  notes: [
    {
      id: "what-cancer-screening-asks-of-ai",
      slug: "what-cancer-screening-asks-of-ai",
      type: "Field note",
      title: "What cancer screening asks of AI",
      summary:
        "Useful AI has to connect risk, outreach, patient understanding, scheduling, and the next accountable step.",
      sections: [
        {
          heading: "Prediction is the beginning",
          paragraphs: [
            "Finding a gap in a dataset is valuable, but it is not the same thing as closing that gap. Screening work immediately crosses organizational boundaries: eligibility rules, records, outreach, explanation, scheduling, transportation, and follow-up all become part of the system.",
            "That changes the design question. Instead of asking whether a model can identify someone who is overdue, ask whether the whole service can help that person understand what is due and reach a trustworthy next step.",
          ],
        },
        {
          heading: "The handoff is part of the model",
          paragraphs: [
            "A ranked list with no accountable owner can create a new queue without creating care. The useful unit is a closed loop: identify, communicate, schedule, navigate, document, and learn where the loop fails.",
            "Human review belongs inside that loop. It is how local context, uncertainty, changing guidelines, and patient preference remain visible rather than being compressed into a score.",
          ],
        },
        {
          heading: "Measure the service, not the demo",
          paragraphs: [
            "The most persuasive outcome will not be how quickly the system produced a prediction. It will be whether more eligible people completed appropriate screening, whether disparities narrowed, and whether the workflow was sustainable for the teams responsible for follow-through.",
          ],
        },
      ],
      citations: [
        {
          label: "UK HealthCare: From Data to Diagnosis",
          href: "https://ukhealthcare.uky.edu/wellness-community/blog/data-diagnosis",
        },
      ],
      topics: ["cancer screening", "implementation", "public health"],
      relatedProjectIds: ["ahead-cancer-screening", "rural-access"],
      publication: "editorial-review",
      updatedAt,
      seo: {
        title: "What Cancer Screening Asks of AI | Tama Thé",
        description:
          "A field note on why useful screening AI must connect identification to outreach, navigation, and accountable follow-through.",
        canonicalPath: "/notes/what-cancer-screening-asks-of-ai/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
    {
      id: "quiet-work-healthcare-ai",
      slug: "the-quiet-work-of-healthcare-ai",
      type: "Project note",
      title: "The quiet work of healthcare AI",
      summary:
        "The hard part is not the model demo. It is the handoff, the explanation, the accountability, and the follow-through.",
      sections: [
        {
          heading: "The visible layer is rarely the whole product",
          paragraphs: [
            "A polished demonstration concentrates attention on the moment a model produces an answer. In care delivery, that moment is surrounded by less visible work: permissions, data quality, workflow mapping, escalation rules, documentation, training, and maintenance.",
            "Those details can feel operational rather than innovative. They are also where trust is earned or lost.",
          ],
        },
        {
          heading: "Accountability needs a name",
          paragraphs: [
            "Every alert, recommendation, or generated message should make the next responsible actor clear. If nobody owns the handoff, automation can make uncertainty travel faster without making the system safer.",
            "A useful implementation makes failure legible: what happened, who can intervene, what the person affected can do, and how the team will learn from it.",
          ],
        },
        {
          heading: "Quiet work compounds",
          paragraphs: [
            "The durable advantage is not a single model. It is the organizational ability to test tools, involve the people who use them, measure real outcomes, and retire what does not help.",
          ],
        },
      ],
      citations: [],
      topics: ["implementation", "accountability", "clinical workflow"],
      relatedProjectIds: ["ahead-cancer-screening", "diabetic-retinopathy"],
      publication: "editorial-review",
      updatedAt,
      seo: {
        title: "The Quiet Work of Healthcare AI | Tama Thé",
        description:
          "A project note on handoffs, accountability, maintenance, and the operational work behind clinical-AI demonstrations.",
        canonicalPath: "/notes/the-quiet-work-of-healthcare-ai/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
    {
      id: "ai-literacy-clinical-infrastructure",
      slug: "ai-literacy-is-clinical-infrastructure",
      type: "Essay",
      title: "AI literacy is clinical infrastructure",
      summary:
        "Clinicians and educators need better ways to decide when a tool is useful, risky, or beside the point.",
      sections: [
        {
          heading: "Literacy is a practice",
          paragraphs: [
            "AI literacy is not a list of product features and it does not end with prompt technique. It is the practiced ability to frame a task, examine evidence, test an output, recognize uncertainty, and choose when a different tool—or no tool—is better.",
            "That practice matters in every profession. In healthcare and education, the cost of skipping it is especially visible because decisions affect people who may not see the system producing them.",
          ],
        },
        {
          heading: "Shared language makes governance possible",
          paragraphs: [
            "Policies are difficult to apply when teams lack a shared vocabulary for data sensitivity, model limits, human review, and acceptable use. Foundational learning gives people a way to raise concerns early and compare tools on more than novelty.",
          ],
        },
        {
          heading: "Infrastructure should improve judgment",
          paragraphs: [
            "The goal is not universal enthusiasm. It is better judgment distributed across the institution: more people able to identify a worthwhile use, design a responsible test, explain a limitation, and stop an implementation that does not help.",
          ],
        },
      ],
      citations: [
        {
          label: "UKNow: New UK course builds AI skills across every major",
          href: "https://uknow.uky.edu/node/258346",
        },
        {
          label: "UKNow: ALT Hub launches AI literacy course",
          href: "https://uknow.uky.edu/campus-news/uk-alt-hub-launches-new-ai-literacy-course-faculty-staff",
        },
      ],
      topics: ["AI literacy", "education", "governance"],
      relatedProjectIds: ["ai-literacy-at-scale", "clinical-reasoning-ai"],
      publication: "editorial-review",
      updatedAt,
      seo: {
        title: "AI Literacy Is Clinical Infrastructure | Tama Thé",
        description:
          "An essay on shared judgment, responsible testing, and why AI literacy is part of institutional infrastructure.",
        canonicalPath: "/notes/ai-literacy-is-clinical-infrastructure/",
        updatedAt,
        image: "/og.png",
        noindex: true,
        type: "article",
      },
    },
  ],
  profile: {
    title: "Physician, educator, AI implementer.",
    summary:
      "Tama Thé is a pediatric emergency physician whose work sits where clinical care, medical education, assessment, and public-health implementation meet. He completed an AI Research Fellowship with the National Board of Medical Examiners in June 2026.",
    details: [
      "Co-created University of Kentucky AI-literacy curricula for students, faculty, and staff.",
      "Founded the AI Incubator at the University of Kentucky College of Medicine.",
      "Leads healthcare-AI work within the University of Kentucky–Microsoft collaboration.",
      "Principal investigator for state-funded cancer-screening-gap work with Kentucky CHFS.",
    ],
  },
  credentials: [
    {
      label: "Clinical practice",
      detail: "Pediatric emergency physician with frontline academic-medicine experience.",
    },
    {
      label: "State-funded work",
      detail:
        "Principal investigator for an AI and public-health-data project focused on cancer-screening gaps in Kentucky.",
    },
    {
      label: "National fellowship",
      detail:
        "Completed an AI Research Fellowship with the National Board of Medical Examiners in June 2026.",
    },
    {
      label: "Institutional AI",
      detail:
        "Co-created UK AI-literacy training, founded the AI Incubator, and leads healthcare-AI collaboration work.",
    },
  ],
  organizer: {
    intro:
      "Sessions are built for healthcare, education, public-sector, and cross-disciplinary audiences that need practical language for AI—not a product pitch.",
    topics: [
      {
        id: "useful-healthcare-ai",
        title: "Making AI useful in healthcare",
        abstract:
          "A grounded framework for moving from model excitement to services that improve access, judgment, and follow-through.",
        audiences: ["Health-system leaders", "Clinicians", "Public-sector teams"],
        takeaways: [
          "Define the service boundary beyond the model.",
          "Identify the human handoffs that determine impact.",
          "Separate measurable outcomes from a compelling demonstration.",
        ],
        formats: ["Keynote", "Grand rounds", "Leadership retreat", "Panel"],
        sampleTalkId: "dreams-of-data",
        publication: "approved",
      },
      {
        id: "ai-literacy",
        title: "AI literacy as institutional infrastructure",
        abstract:
          "How universities and clinical organizations can build shared judgment about useful, risky, and inappropriate AI use.",
        audiences: ["Faculty", "Educators", "Students", "Professional staff"],
        takeaways: [
          "Teach evaluation rather than product memorization.",
          "Create shared language for governance and experimentation.",
          "Design learning that ends in responsible practice.",
        ],
        formats: ["Keynote", "Workshop", "Faculty retreat", "Interactive seminar"],
        sampleTalkId: "dawn-of-ai",
        publication: "approved",
      },
      {
        id: "assessment-reasoning",
        title: "AI, assessment, and clinical reasoning",
        abstract:
          "What generative systems reveal—and conceal—when they are used to support reasoning, feedback, and evaluation.",
        audiences: ["Medical educators", "Assessment leaders", "Clinical faculty"],
        takeaways: [
          "Distinguish fluent output from reliable reasoning.",
          "Design human review around consequential decisions.",
          "Use evaluation to learn where a tool should not be used.",
        ],
        formats: ["Technical session", "Workshop", "Webinar", "Panel"],
        sampleTalkId: "assessment-evaluation",
        publication: "approved",
      },
      {
        id: "implementation",
        title: "The quiet work of implementation",
        abstract:
          "A practical session about data, workflow, ownership, patient communication, maintenance, and the work between a prototype and care.",
        audiences: ["Implementation teams", "Innovation leaders", "Public-sector partners"],
        takeaways: [
          "Map the complete handoff before automating it.",
          "Name accountability for alerts and follow-up.",
          "Measure the service rather than the model alone.",
        ],
        formats: ["Workshop", "Case discussion", "Leadership retreat"],
        sampleTalkId: "precision-medicine-2",
        publication: "approved",
      },
    ],
    resources: [
      {
        id: "short-bio",
        label: "Short bio",
        description: "A concise organizer-ready biography for programs and introductions.",
        publication: "editorial-review",
      },
      {
        id: "long-bio",
        label: "Extended bio",
        description:
          "A longer professional biography with clinical and institutional context.",
        publication: "editorial-review",
      },
      {
        id: "one-sheet",
        label: "Printable one-sheet",
        description:
          "A print-ready view of topics, formats, selected talks, and contact details.",
        href: "/speaking/?print=1",
        fileType: "html",
        publication: "approved",
      },
      {
        id: "av-notes",
        label: "AV and accessibility notes",
        description: "Baseline room, display, sound, and accommodation planning notes.",
        publication: "editorial-review",
      },
      {
        id: "headshot",
        label: "Approved headshot",
        description: "Awaiting a cleared source file and photographer credit.",
        publication: "draft",
      },
    ],
    faq: [
      {
        question: "Can a session be adapted for a specific audience?",
        answer:
          "Yes. The strongest programs begin with the audience’s decisions, constraints, and existing level of AI experience.",
      },
      {
        question: "Are workshops available?",
        answer:
          "Yes. Workshop formats can combine a short conceptual frame with case analysis, evaluation practice, or implementation planning.",
      },
      {
        question: "Can sessions be recorded?",
        answer:
          "Recording and reuse should be agreed in advance, including audience visibility, clip use, captions, and the intended distribution period.",
      },
      {
        question: "Are accessibility accommodations supported?",
        answer:
          "Yes. Share captioning, interpretation, sensory, mobility, or format requirements during planning so materials and delivery can be adapted.",
      },
    ],
    contactHref: "mailto:tsthe2@uky.edu?subject=Speaking%20Invitation",
    seo: {
      title: "Speaking and Collaboration | Tama Thé, MD",
      description:
        "Speaking topics, formats, selected sessions, organizer resources, and contact information for Tama Thé, MD.",
      canonicalPath: "/speaking/",
      updatedAt,
      image: "/og.png",
      type: "website",
    },
  },
  invite: {
    title: "For invitations and collaborations",
    summary:
      "For healthcare-AI projects, lectures, workshops, faculty retreats, panels, public-sector collaborations, and implementation conversations.",
    email: "mailto:tsthe2@uky.edu?subject=Speaking%20Invitation",
  },
} as const satisfies SiteContent;
