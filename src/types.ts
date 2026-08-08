export type Accent = "chartreuse" | "cyan" | "orange" | "white";

export type PublicationState = "draft" | "editorial-review" | "approved" | "archived";

export type ClaimState =
  | "approved-copy"
  | "needs-citation"
  | "externally-verified"
  | "confidential"
  | "aspirational";

export type RightsState =
  | "unverified"
  | "permission-requested"
  | "approved"
  | "restricted"
  | "rejected"
  | "expired";

export type ReviewState = "machine-draft" | "editorial-review" | "approved";
export type MediaAssetState = "ready" | "source-offline" | "pending-rights";

export type ProjectId =
  | "ahead-cancer-screening"
  | "diabetic-retinopathy"
  | "clinical-reasoning-ai"
  | "ai-literacy-at-scale"
  | "rural-access";

export type SignalId =
  | "cancer-screening"
  | "retinopathy"
  | "rural-access"
  | "ai-literacy"
  | "clinical-reasoning";

export type RoutePath =
  | "/"
  | "/notes/"
  | "/speaking/"
  | `/work/${string}/`
  | `/notes/${string}/`
  | `/stories/${string}/`;

export interface SeoMetadata {
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: RoutePath;
  readonly updatedAt: string;
  readonly image?: string;
  readonly noindex?: boolean;
  readonly type?: "website" | "article" | "profile";
}

export interface LinkAction {
  readonly label: string;
  readonly href: string;
}

export interface HeroContent {
  readonly name: string;
  readonly statement: string;
  readonly descriptor: string;
  readonly summary: string;
  readonly primaryAction: LinkAction;
  readonly secondaryAction: LinkAction;
}

export type MediaAsset =
  | {
      readonly state: "ready";
      readonly videoSrc: string;
      readonly posterSrc: string;
      readonly captionsSrc: string;
      readonly transcriptSrc: string;
    }
  | {
      readonly state: Exclude<MediaAssetState, "ready">;
      readonly videoSrc?: never;
      readonly posterSrc?: never;
      readonly captionsSrc?: never;
      readonly transcriptSrc?: never;
    };

export type HeroMediaContent =
  | {
      readonly state: "ready";
      readonly videoSrc: string;
      readonly posterSrc: string;
      readonly captionsSrc?: never;
      readonly transcriptSrc?: never;
      readonly label: string;
      readonly fallback: string;
    }
  | {
      readonly state: Exclude<MediaAssetState, "ready">;
      readonly videoSrc?: never;
      readonly posterSrc?: never;
      readonly captionsSrc?: never;
      readonly transcriptSrc?: never;
      readonly label: string;
      readonly fallback: string;
    };

export interface EvidenceItem {
  readonly id: string;
  readonly label: string;
  readonly claim: string;
  readonly state: ClaimState;
  readonly evidenceType:
    | "institutional-page"
    | "grant-record"
    | "publication"
    | "event-page"
    | "media"
    | "approved-biographical-copy";
  readonly sourceUrl?: string;
  readonly sourceLabel?: string;
  readonly verifiedAt?: string;
}

export interface Project {
  readonly id: ProjectId;
  readonly slug: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly summary: string;
  readonly problem: string;
  readonly approach: string;
  readonly role: string;
  readonly status: "active" | "completed" | "thematic" | "needs-verification";
  readonly publication: PublicationState;
  readonly evidence: readonly EvidenceItem[];
  readonly storyIds: readonly string[];
  readonly talkIds: readonly string[];
  readonly noteIds: readonly string[];
  readonly openQuestions: readonly string[];
  readonly lastVerifiedAt: string;
  readonly seo: SeoMetadata;
}

export interface SignalNode {
  readonly id: SignalId;
  readonly projectId: ProjectId;
  readonly label: string;
  readonly shortLabel: string;
  readonly summary: string;
  readonly evidence: string;
  readonly relatedTalk: string;
  readonly mediaStoryId: string;
  readonly accent: Accent;
}

export interface MediaStory {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly context: string;
  readonly sourceClip: string;
  readonly sourceRange: string;
  readonly durationSeconds: number;
  readonly transcript: readonly string[];
  readonly transcriptReview: ReviewState;
  readonly rights: RightsState;
  readonly publication: PublicationState;
  readonly relatedSignal: SignalId;
  readonly relatedProjectIds: readonly ProjectId[];
  readonly accent: Accent;
  readonly assets: MediaAsset;
  readonly seo: SeoMetadata;
}

export interface TalkItem {
  readonly id: string;
  readonly title: string;
  readonly audience: string;
  readonly summary: string;
  readonly href?: string;
  readonly note?: string;
  readonly publication: PublicationState;
}

export interface NoteSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export interface NoteItem {
  readonly id: string;
  readonly slug: string;
  readonly type: string;
  readonly title: string;
  readonly summary: string;
  readonly sections: readonly NoteSection[];
  readonly citations: readonly LinkAction[];
  readonly topics: readonly string[];
  readonly relatedProjectIds: readonly ProjectId[];
  readonly publication: PublicationState;
  readonly publishedAt?: string;
  readonly updatedAt: string;
  readonly seo: SeoMetadata;
}

export interface CredentialItem {
  readonly label: string;
  readonly detail: string;
}

export interface ProfileContent {
  readonly title: string;
  readonly summary: string;
  readonly details: readonly string[];
}

export interface OrganizerTopic {
  readonly id: string;
  readonly title: string;
  readonly abstract: string;
  readonly audiences: readonly string[];
  readonly takeaways: readonly string[];
  readonly formats: readonly string[];
  readonly sampleTalkId?: string;
  readonly publication: PublicationState;
}

export interface OrganizerResource {
  readonly id: "short-bio" | "long-bio" | "headshot" | "one-sheet" | "av-notes";
  readonly label: string;
  readonly description: string;
  readonly href?: string;
  readonly fileType?: "txt" | "html" | "jpg" | "png" | "pdf";
  readonly publication: PublicationState;
}

export interface OrganizerFaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface OrganizerKit {
  readonly intro: string;
  readonly topics: readonly OrganizerTopic[];
  readonly resources: readonly OrganizerResource[];
  readonly faq: readonly OrganizerFaqItem[];
  readonly contactHref: `mailto:${string}`;
  readonly seo: SeoMetadata;
}

export interface InviteContent {
  readonly title: string;
  readonly summary: string;
  readonly email: `mailto:${string}`;
}

export interface SiteIdentity {
  readonly name: string;
  readonly shortName: string;
  readonly defaultOrigin: string;
  readonly profileUrl: string;
  readonly seo: SeoMetadata;
}

export interface SiteContent {
  readonly site: SiteIdentity;
  readonly hero: HeroContent;
  readonly heroMedia: HeroMediaContent;
  readonly signalNodes: readonly SignalNode[];
  readonly projects: readonly Project[];
  readonly mediaStories: readonly MediaStory[];
  readonly talks: readonly TalkItem[];
  readonly notes: readonly NoteItem[];
  readonly profile: ProfileContent;
  readonly credentials: readonly CredentialItem[];
  readonly organizer: OrganizerKit;
  readonly invite: InviteContent;
}
