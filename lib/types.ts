export type IntentChoice = "fast" | "focus" | "creator";
export type WorkType = "coding" | "design" | "calls" | "content";
export type ScreenNeed = "minimal" | "balanced" | "dual";
export type RoomSize = "compact" | "standard" | "spacious";
export type Priority = "focus" | "comfort" | "clean_look" | "speed";
export type CategorySlug =
  | "desks"
  | "chairs"
  | "monitors"
  | "lighting"
  | "productivity"
  | "premium-extras";

export type SetupAnswers = {
  workType: WorkType;
  screenNeed: ScreenNeed;
  roomSize: RoomSize;
  priority: Priority;
};

export type SetupAnswersDraft = Partial<SetupAnswers>;

export type ProductTraits = {
  compactness?: number;
  surface?: number;
  sitStand?: number;
  focus?: number;
  comfort?: number;
  cleanLook?: number;
  clarity?: number;
  creator?: number;
  callReady?: number;
  speed?: number;
  multitasking?: number;
  ergonomic?: number;
  ambient?: number;
  connectivity?: number;
  premium?: number;
};

export type ProductPricing = {
  currency: "USD";
  weekly: number;
  monthly: number;
};

export type ProductItem = {
  id: string;
  category: CategorySlug;
  name: string;
  imageUrl: string;
  sourceUrl: string;
  copy: string;
  tags: string[];
  sourceName: string;
  variantLabel?: string;
  traits: ProductTraits;
  pricing: ProductPricing;
};

export type WorkspaceSelection = {
  deskId: string | null;
  chairId: string | null;
  monitorIds: string[];
  lightingIds: string[];
  productivityIds: string[];
  premiumIds: string[];
};

export type BasketQuantities = Record<string, number>;

export type AutofillRecommendation = {
  profileId: string;
  name: string;
  headline: string;
  editorialSummary: string;
  selection: WorkspaceSelection;
  confidenceTags: string[];
  reasoning: string;
  reasonsByCategory: Partial<Record<CategorySlug, string>>;
  recommendedCategory: CategorySlug;
};

export type WorkspaceAppState = {
  intent: IntentChoice | null;
  answers: SetupAnswersDraft;
  selection: WorkspaceSelection;
  basketQuantities: BasketQuantities;
  activeCategory: CategorySlug;
  recommendation: AutofillRecommendation | null;
};
