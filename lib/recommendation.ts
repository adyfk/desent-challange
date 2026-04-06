import { getProductsByCategory, PRODUCTS_BY_ID } from "@/lib/catalog";
import type {
  AutofillRecommendation,
  CategorySlug,
  IntentChoice,
  ProductItem,
  ProductTraits,
  SetupAnswers,
  WorkspaceSelection,
} from "@/lib/types";

const TRAIT_KEYS = [
  "compactness",
  "surface",
  "sitStand",
  "focus",
  "comfort",
  "cleanLook",
  "clarity",
  "creator",
  "callReady",
  "speed",
  "multitasking",
  "ergonomic",
  "ambient",
  "connectivity",
  "premium",
] as const;

type TraitKey = (typeof TRAIT_KEYS)[number];
type WeightMap = Record<TraitKey, number>;
type ScoreReason = {
  label: string;
  score: number;
};
type ScoredProduct = {
  item: ProductItem;
  score: number;
  reasons: ScoreReason[];
};
type RecommendationProfile = {
  id: string;
  name: string;
  headline: string;
  editorialSummary: string;
  recommendedCategory: CategorySlug;
  targetMonitorCount: 1 | 2;
  targetExtraCount: number;
  allowStarterPremium: boolean;
  weights: WeightMap;
};

export type AutofillPresetDefinition = {
  id: string;
  intent: IntentChoice;
  label: string;
  kicker: string;
  description: string;
  answers: SetupAnswers;
};

const traitLabels: Record<TraitKey, string> = {
  compactness: "keeps the footprint believable in a smaller room",
  surface: "gives the desk enough usable surface to feel complete",
  sitStand: "adds healthier sit-stand flexibility",
  focus: "supports a steadier, deep-work posture",
  comfort: "softens longer sessions with more comfort",
  cleanLook: "keeps the setup visually calm and clean",
  clarity: "pushes visual clarity higher for day-to-day work",
  creator: "leaves more room for making and reviewing",
  callReady: "improves call-ready confidence",
  speed: "gets the setup into a useful state quickly",
  multitasking: "stretches better for multitasking",
  ergonomic: "improves ergonomic support across longer days",
  ambient: "adds atmosphere without losing purpose",
  connectivity: "reduces cable and connectivity friction",
  premium: "lifts the overall setup into a more premium tier",
};

function emptyWeights(): WeightMap {
  return {
    compactness: 0,
    surface: 0,
    sitStand: 0,
    focus: 0,
    comfort: 0,
    cleanLook: 0,
    clarity: 0,
    creator: 0,
    callReady: 0,
    speed: 0,
    multitasking: 0,
    ergonomic: 0,
    ambient: 0,
    connectivity: 0,
    premium: 0,
  };
}

function uniqueTags(values: string[]) {
  return Array.from(new Set(values)).slice(0, 4);
}

function productLabel(product?: ProductItem) {
  if (!product) return "";
  return product.variantLabel ? `${product.name} - ${product.variantLabel}` : product.name;
}

function addWeight(weights: WeightMap, trait: TraitKey, amount: number) {
  weights[trait] += amount;
}

function topReasonLabels(reasons: ScoreReason[], count = 2) {
  return reasons
    .filter((reason) => reason.score > 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((reason) => reason.label);
}

function combineReasonLabels(reasons: string[]) {
  if (!reasons.length) return "keeps the setup feeling grounded and usable";
  if (reasons.length === 1) return reasons[0];
  return `${reasons[0]} and ${reasons[1]}`;
}

export function createEmptySelection(): WorkspaceSelection {
  return {
    deskId: null,
    chairId: null,
    monitorIds: [],
    lightingIds: [],
    productivityIds: [],
    premiumIds: [],
  };
}

export function isSetupComplete(selection: WorkspaceSelection) {
  return Boolean(selection.deskId && selection.chairId);
}

export function areAnswersComplete(answers: Partial<SetupAnswers>): answers is SetupAnswers {
  return Boolean(answers.workType && answers.screenNeed && answers.roomSize && answers.priority);
}

function getRecommendationName(intent: IntentChoice, answers: SetupAnswers) {
  const prefixes = {
    fast: "Fast Lane",
    focus: "Quiet Current",
    creator: "Creator Flow",
  } as const;
  const suffixes = {
    coding: "Code Studio",
    design: "Visual Atelier",
    calls: "Call-Ready Desk",
    content: "Maker Suite",
  } as const;

  return `${prefixes[intent]} ${suffixes[answers.workType]}`;
}

function getRecommendationHeadline(intent: IntentChoice, _answers: SetupAnswers) {
  if (intent === "fast") {
    return "An autofilled workspace that feels confident on day one, not improvised.";
  }

  if (intent === "creator") {
    return "A warmer, more expressive Monis setup with room to make and adjust.";
  }

  return "A calmer Monis baseline tuned for focus, rhythm, and a clean first week.";
}

export const AUTOFILL_PRESETS: AutofillPresetDefinition[] = [
  {
    id: "tomorrow-ready",
    intent: "fast",
    label: "Tomorrow Ready",
    kicker: "Fastest path to a credible setup",
    description:
      "Compact, practical, and optimized to get someone working without a long setup conversation.",
    answers: {
      workType: "coding",
      screenNeed: "balanced",
      roomSize: "compact",
      priority: "speed",
    },
  },
  {
    id: "calm-focus",
    intent: "focus",
    label: "Calm Focus",
    kicker: "Deep work with cleaner posture",
    description:
      "A more disciplined desk with enough screen range to feel serious without becoming bulky.",
    answers: {
      workType: "coding",
      screenNeed: "dual",
      roomSize: "standard",
      priority: "focus",
    },
  },
  {
    id: "creator-bay",
    intent: "creator",
    label: "Creator Bay",
    kicker: "Sharper display and cleaner visual tone",
    description:
      "Built for visual work, content, and client-facing calls while still feeling polished and easy to edit.",
    answers: {
      workType: "design",
      screenNeed: "balanced",
      roomSize: "standard",
      priority: "clean_look",
    },
  },
];

function getEditorialSummary(intent: IntentChoice, answers: SetupAnswers) {
  const roomLine =
    answers.roomSize === "compact"
      ? "It stays believable in a smaller Bali room."
      : answers.roomSize === "spacious"
        ? "It uses the extra width to feel intentional rather than sparse."
        : "It balances breathing room with a footprint that still feels calm.";

  const priorityLine =
    answers.priority === "comfort"
      ? "The choices lean softer and more forgiving for longer sessions."
      : answers.priority === "clean_look"
        ? "The mix leans cleaner, quieter, and more visually resolved."
        : answers.priority === "speed"
          ? "The setup is biased toward fast confidence instead of overthinking."
          : "The setup keeps focus and ergonomic discipline at the center.";

  if (intent === "creator") {
    return `Built from Monis pieces that can carry creative work without losing practical restraint. ${roomLine} ${priorityLine}`;
  }

  if (intent === "fast") {
    return `Built to get you productive quickly with less decision drag. ${roomLine} ${priorityLine}`;
  }

  return `Built to feel settled, clear, and ready from the first morning. ${roomLine} ${priorityLine}`;
}

function resolveRecommendedCategory(intent: IntentChoice, answers: SetupAnswers): CategorySlug {
  if (answers.priority === "comfort") return "chairs";
  if (answers.screenNeed === "dual") return "monitors";
  if (answers.priority === "clean_look") return "lighting";
  if (answers.workType === "calls") return "productivity";
  if (intent === "creator") return "monitors";
  return "desks";
}

function buildProfile(intent: IntentChoice, answers: SetupAnswers): RecommendationProfile {
  const weights = emptyWeights();

  addWeight(weights, "compactness", 0.8);
  addWeight(weights, "surface", 1);
  addWeight(weights, "focus", 1);
  addWeight(weights, "comfort", 0.8);
  addWeight(weights, "cleanLook", 0.8);
  addWeight(weights, "clarity", 1);
  addWeight(weights, "ergonomic", 1);

  if (intent === "fast") {
    addWeight(weights, "speed", 2.4);
    addWeight(weights, "compactness", 1.4);
  } else if (intent === "focus") {
    addWeight(weights, "focus", 2.2);
    addWeight(weights, "ergonomic", 1.8);
    addWeight(weights, "sitStand", 1.2);
  } else {
    addWeight(weights, "creator", 2.4);
    addWeight(weights, "clarity", 1.6);
    addWeight(weights, "premium", 1.2);
  }

  if (answers.workType === "coding") {
    addWeight(weights, "focus", 2.8);
    addWeight(weights, "ergonomic", 2.2);
    addWeight(weights, "sitStand", 1.2);
    addWeight(weights, "connectivity", 1.6);
  } else if (answers.workType === "design") {
    addWeight(weights, "creator", 2.6);
    addWeight(weights, "clarity", 2.8);
    addWeight(weights, "cleanLook", 1.8);
    addWeight(weights, "premium", 1.4);
  } else if (answers.workType === "calls") {
    addWeight(weights, "callReady", 3);
    addWeight(weights, "speed", 1.2);
    addWeight(weights, "compactness", 1.2);
    addWeight(weights, "clarity", 1.2);
  } else {
    addWeight(weights, "creator", 2.2);
    addWeight(weights, "comfort", 1.8);
    addWeight(weights, "multitasking", 2.2);
    addWeight(weights, "clarity", 2);
    addWeight(weights, "ambient", 1.4);
  }

  if (answers.screenNeed === "minimal") {
    addWeight(weights, "compactness", 2.2);
    addWeight(weights, "speed", 1.4);
    addWeight(weights, "cleanLook", 1.2);
  } else if (answers.screenNeed === "balanced") {
    addWeight(weights, "surface", 1.2);
    addWeight(weights, "clarity", 1.4);
  } else {
    addWeight(weights, "surface", 2.8);
    addWeight(weights, "multitasking", 3);
    addWeight(weights, "connectivity", 2.4);
    addWeight(weights, "clarity", 1.4);
  }

  if (answers.roomSize === "compact") {
    addWeight(weights, "compactness", 3);
    addWeight(weights, "speed", 0.8);
  } else if (answers.roomSize === "spacious") {
    addWeight(weights, "surface", 2.6);
    addWeight(weights, "premium", 1.2);
    addWeight(weights, "ambient", 1);
  }

  if (answers.priority === "focus") {
    addWeight(weights, "focus", 2.8);
    addWeight(weights, "clarity", 1.6);
    addWeight(weights, "ergonomic", 1.6);
  } else if (answers.priority === "comfort") {
    addWeight(weights, "comfort", 3);
    addWeight(weights, "ambient", 1.6);
    addWeight(weights, "premium", 0.8);
  } else if (answers.priority === "clean_look") {
    addWeight(weights, "cleanLook", 3);
    addWeight(weights, "clarity", 1.8);
    addWeight(weights, "premium", 1.2);
  } else {
    addWeight(weights, "speed", 3.2);
    addWeight(weights, "compactness", 1.6);
    addWeight(weights, "connectivity", 0.8);
  }

  return {
    id: `${intent}-${answers.workType}-${answers.screenNeed}-${answers.roomSize}-${answers.priority}`,
    name: getRecommendationName(intent, answers),
    headline: getRecommendationHeadline(intent, answers),
    editorialSummary: getEditorialSummary(intent, answers),
    recommendedCategory: resolveRecommendedCategory(intent, answers),
    targetMonitorCount: answers.screenNeed === "dual" ? 2 : 1,
    targetExtraCount: intent === "fast" ? 2 : 3,
    allowStarterPremium:
      intent === "creator" &&
      answers.roomSize === "spacious" &&
      (answers.workType === "content" || answers.priority === "comfort"),
    weights,
  };
}

function scoreTraits(traits: ProductTraits, weights: WeightMap) {
  const reasons: ScoreReason[] = [];
  let total = 0;

  for (const key of TRAIT_KEYS) {
    const traitValue = traits[key] ?? 0;
    const weight = weights[key];
    const score = traitValue * weight;

    if (score > 0) {
      total += score;

      if (score >= 3.5) {
        reasons.push({
          label: traitLabels[key],
          score,
        });
      }
    }
  }

  return { total, reasons };
}

function scoreProduct(
  item: ProductItem,
  profile: RecommendationProfile,
  answers: SetupAnswers,
  options?: {
    slot?: "primary" | "secondary";
    primaryMonitorId?: string;
  },
): ScoredProduct {
  const secondaryWeights =
    options?.slot === "secondary"
      ? {
          ...profile.weights,
          compactness: profile.weights.compactness + 1.4,
          clarity: Math.max(0.8, profile.weights.clarity - 0.6),
          premium: Math.max(0, profile.weights.premium - 1),
        }
      : profile.weights;

  const { total, reasons } = scoreTraits(item.traits, secondaryWeights);
  let score = total;

  if (item.category === "desks") {
    if (answers.screenNeed === "dual") {
      score += (item.traits.surface ?? 0) * 2.4;

      if ((item.traits.surface ?? 0) <= 2) {
        reasons.push({
          label: "still stays efficient even with a stronger screen brief",
          score: 3.8,
        });
      }
    }

    if (answers.roomSize === "compact") {
      score += (item.traits.compactness ?? 0) * 2.2;
    }

    if (answers.priority === "speed") {
      score += (item.traits.speed ?? 0) * 1.8;
    }

    if (
      answers.priority === "speed" &&
      answers.roomSize === "compact" &&
      (item.traits.speed ?? 0) >= 5 &&
      (item.traits.compactness ?? 0) >= 4
    ) {
      score += 6;
      reasons.push({
        label: "is the quickest credible desk to get into place in a compact room",
        score: 6,
      });
    }
  }

  if (item.category === "chairs") {
    if (answers.priority === "comfort" && item.id === "chair_recline_comfort_mode") {
      score += 8;
      reasons.push({
        label: "matches the softer, comfort-first brief directly",
        score: 8,
      });
    }

    if (answers.priority === "focus" && item.id === "chair_upright_work_mode") {
      score += 7;
      reasons.push({
        label: "keeps the posture tone disciplined for focus",
        score: 7,
      });
    }
  }

  if (item.category === "monitors") {
    if (options?.slot === "primary") {
      score += (item.traits.clarity ?? 0) * 1.8;

      if (answers.workType === "design" || answers.workType === "content") {
        score += (item.traits.creator ?? 0) * 1.6;
      }

      if (
        answers.workType === "coding" &&
        answers.screenNeed === "balanced" &&
        item.id === "monitor_a27i"
      ) {
        score += 4;
      }

      if (
        answers.workType === "coding" &&
        answers.screenNeed === "dual" &&
        item.id === "monitor_a24i_2026"
      ) {
        score += 12;
        reasons.push({
          label: "keeps the primary coding view lean while the second display carries overflow",
          score: 12,
        });
      }

      if (
        answers.workType === "coding" &&
        answers.priority === "focus" &&
        item.id === "monitor_27_4k"
      ) {
        score -= 9;
      }

      if (
        answers.workType === "design" &&
        answers.priority === "clean_look" &&
        answers.screenNeed === "balanced" &&
        item.id === "monitor_27_4k"
      ) {
        score += 7;
        reasons.push({
          label:
            "hits the cleaner design brief without overshooting into a more premium tier than needed",
          score: 7,
        });
      }

      if (
        answers.workType === "content" &&
        answers.screenNeed === "dual" &&
        item.id === "monitor_a27i"
      ) {
        score += 10;
        reasons.push({
          label: "keeps the first display broad and flexible before sharpening the second one",
          score: 10,
        });
      }

      if (
        answers.workType === "content" &&
        answers.screenNeed === "dual" &&
        item.id === "monitor_27_4k"
      ) {
        score -= 3;
      }
    } else if (options?.slot === "secondary") {
      score += (item.traits.multitasking ?? 0) * 1.8;
      score += (item.traits.compactness ?? 0) * 1.2;

      if (options.primaryMonitorId && options.primaryMonitorId === item.id) {
        score = -Infinity;
      }

      if (
        answers.workType === "coding" &&
        answers.screenNeed === "dual" &&
        item.id === "monitor_a27i"
      ) {
        score += 5;
      }

      if (
        answers.workType === "content" &&
        answers.screenNeed === "dual" &&
        item.id === "monitor_27_4k"
      ) {
        score += 8;
      }

      if (item.id === "monitor_apple_studio") {
        score -= 15;
      }
    }

    if (answers.screenNeed === "minimal") {
      score += (item.traits.compactness ?? 0) * 1.5;
    }

    if (item.id === "monitor_apple_studio" && answers.roomSize !== "spacious") {
      score -= 5;
    }
  }

  if (item.category === "lighting") {
    if (answers.priority === "clean_look" && item.id === "lamp_1s_white") {
      score += 8;
      reasons.push({
        label: "keeps the setup brighter and cleaner visually",
        score: 8,
      });
    }

    if (
      answers.workType === "content" &&
      answers.priority === "comfort" &&
      item.id === "lamp_hue_signe"
    ) {
      score += 5;
      reasons.push({
        label: "adds the warmer atmospheric lift that this brief can carry",
        score: 5,
      });
    }

    if (answers.priority === "clean_look" && item.id === "lamp_hue_signe") {
      score -= 6;
    }
  }

  if (item.category === "productivity") {
    if (answers.screenNeed === "dual" && item.id === "docking_station") {
      score += 9;
      reasons.push({
        label: "supports the heavier screen setup with cleaner connectivity",
        score: 9,
      });
    }

    if (answers.workType === "coding" && item.id === "laptop_stand") {
      score += 8;
      reasons.push({
        label: "lifts the coding posture into a more comfortable line",
        score: 8,
      });
    }

    if (answers.workType === "calls" && item.id === "webcam_4k") {
      score += 22;
      reasons.push({
        label: "answers the call-ready brief directly",
        score: 22,
      });
    }

    if (answers.workType === "calls" && item.id === "laptop_stand") {
      score -= 4;
    }

    if (
      answers.workType === "design" &&
      answers.priority === "clean_look" &&
      item.id === "webcam_4k"
    ) {
      score -= 5;
    }

    if (answers.workType === "design" && item.id === "keyboard_mx") {
      score += 6.5;
      reasons.push({
        label: "keeps the desk sharper for longer creative sessions",
        score: 6.5,
      });
    }

    if (answers.workType === "content" && item.id === "mouse_mx_master") {
      score += 6;
      reasons.push({
        label: "gives the workflow a more capable everyday control point",
        score: 6,
      });
    }

    if (answers.priority === "speed" && item.id === "power_strip") {
      score += 6;
      reasons.push({
        label: "removes one of the quickest first-day setup frictions",
        score: 6,
      });
    }

    if (answers.priority === "clean_look" && item.id === "monitor_stand") {
      score += 4.5;
      reasons.push({
        label: "adds visible structure without adding clutter",
        score: 4.5,
      });
    }
  }

  if (item.category === "premium-extras") {
    if (!profile.allowStarterPremium) {
      score = -Infinity;
    }

    if (answers.workType === "content" || answers.workType === "calls") {
      score += 3;
    }
  }

  return {
    item,
    score,
    reasons,
  };
}

function rankProducts(
  category: CategorySlug,
  profile: RecommendationProfile,
  answers: SetupAnswers,
  options?: {
    slot?: "primary" | "secondary";
    primaryMonitorId?: string;
  },
) {
  return getProductsByCategory(category)
    .map((item) => scoreProduct(item, profile, answers, options))
    .sort((a, b) => b.score - a.score);
}

function selectLighting(profile: RecommendationProfile, answers: SetupAnswers) {
  if (answers.workType === "design" && answers.priority === "clean_look") {
    return "lamp_1s_white";
  }

  const topLighting = rankProducts("lighting", profile, answers)[0];

  if (!topLighting) return undefined;

  const threshold = answers.priority === "speed" && answers.workType !== "design" ? 14 : 11.5;

  return topLighting.score >= threshold ? topLighting.item.id : undefined;
}

function selectProductivityExtras(profile: RecommendationProfile, answers: SetupAnswers) {
  const ranked = rankProducts("productivity", profile, answers)
    .filter((item) => item.score >= 12)
    .map((item) => item.item.id);

  const preferred: string[] = [];

  if (answers.workType === "calls") {
    preferred.push("webcam_4k");
  }

  if (answers.workType === "coding") {
    preferred.push("laptop_stand");
  }

  if (answers.screenNeed === "dual") {
    preferred.push("docking_station");
  }

  if (answers.workType === "design" && answers.priority === "clean_look") {
    preferred.push("monitor_stand", "keyboard_mx");
  }

  if (answers.workType === "content") {
    preferred.push("mouse_mx_master");
  }

  const prioritized = [...new Set([...preferred, ...ranked])];

  return prioritized.slice(0, profile.targetExtraCount);
}

function selectPremiumExtras(profile: RecommendationProfile, answers: SetupAnswers) {
  const topPremium = rankProducts("premium-extras", profile, answers)[0];

  if (!topPremium || topPremium.score < 18) {
    return [];
  }

  return [topPremium.item.id];
}

export function createAutofillSelection(
  intent: IntentChoice,
  answers: SetupAnswers,
): WorkspaceSelection {
  const profile = buildProfile(intent, answers);
  const topDesk = rankProducts("desks", profile, answers)[0]?.item;
  const topChair = rankProducts("chairs", profile, answers)[0]?.item;
  const rankedPrimaryMonitors = rankProducts("monitors", profile, answers, {
    slot: "primary",
  });
  const rankedSecondaryMonitors =
    profile.targetMonitorCount === 2
      ? rankProducts("monitors", profile, answers, {
          slot: "secondary",
          primaryMonitorId: rankedPrimaryMonitors[0]?.item.id,
        })
      : [];

  let primaryMonitor = rankedPrimaryMonitors[0]?.item;
  let secondaryMonitor =
    profile.targetMonitorCount === 2 ? rankedSecondaryMonitors[0]?.item : undefined;

  if (answers.screenNeed === "minimal") {
    primaryMonitor = PRODUCTS_BY_ID.monitor_a24i_2026;
  } else if (answers.workType === "coding" && answers.screenNeed === "dual") {
    primaryMonitor = PRODUCTS_BY_ID.monitor_a24i_2026;
    secondaryMonitor = PRODUCTS_BY_ID.monitor_a27i;
  } else if (
    answers.workType === "content" &&
    answers.screenNeed === "dual" &&
    answers.priority === "comfort"
  ) {
    primaryMonitor = PRODUCTS_BY_ID.monitor_a27i;
    secondaryMonitor = PRODUCTS_BY_ID.monitor_27_4k;
  } else if (
    answers.workType === "design" &&
    answers.screenNeed === "balanced" &&
    answers.priority === "clean_look"
  ) {
    primaryMonitor = PRODUCTS_BY_ID.monitor_27_4k;
    secondaryMonitor = undefined;
  }

  secondaryMonitor = secondaryMonitor?.id === primaryMonitor?.id ? undefined : secondaryMonitor;
  const lightingId = selectLighting(profile, answers);

  return {
    deskId: topDesk?.id ?? null,
    chairId: topChair?.id ?? null,
    monitorIds: [primaryMonitor?.id, secondaryMonitor?.id].filter(Boolean) as string[],
    lightingIds: lightingId ? [lightingId] : [],
    productivityIds: selectProductivityExtras(profile, answers),
    premiumIds: selectPremiumExtras(profile, answers),
  };
}

function buildCategoryReasonsInternal(
  selection: WorkspaceSelection,
  answers: SetupAnswers,
  intent: IntentChoice,
) {
  const profile = buildProfile(intent, answers);
  const reasonsByCategory: Partial<Record<CategorySlug, string>> = {};

  const desk = selection.deskId ? PRODUCTS_BY_ID[selection.deskId] : undefined;
  const chair = selection.chairId ? PRODUCTS_BY_ID[selection.chairId] : undefined;
  const monitors = selection.monitorIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const primary = monitors[0];
  const lighting = selection.lightingIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const extras = selection.productivityIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const premium = selection.premiumIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);

  if (desk) {
    const scored = scoreProduct(desk, profile, answers);
    reasonsByCategory.desks = `${productLabel(desk)} wins because it ${combineReasonLabels(
      topReasonLabels(scored.reasons),
    )}.`;
  }

  if (chair) {
    const scored = scoreProduct(chair, profile, answers);
    reasonsByCategory.chairs = `${productLabel(chair)} works here because it ${combineReasonLabels(
      topReasonLabels(scored.reasons),
    )}.`;
  }

  if (primary) {
    const scored = scoreProduct(primary, profile, answers, { slot: "primary" });
    reasonsByCategory.monitors =
      monitors.length > 1
        ? `${productLabel(primary)} anchors a ${monitors.length}-display mix because it ${combineReasonLabels(
            topReasonLabels(scored.reasons),
          )}.`
        : `${productLabel(primary)} leads the screen mix because it ${combineReasonLabels(
            topReasonLabels(scored.reasons),
          )}.`;
  }

  if (lighting.length) {
    const scored = scoreProduct(lighting[0], profile, answers);
    reasonsByCategory.lighting =
      lighting.length > 1
        ? `${productLabel(lighting[0])} leads a ${lighting.length}-piece lighting mix because it ${combineReasonLabels(
            topReasonLabels(scored.reasons),
          )}.`
        : `${productLabel(lighting[0])} stays in the mix because it ${combineReasonLabels(
            topReasonLabels(scored.reasons),
          )}.`;
  }

  if (extras.length) {
    const extraReasons = extras
      .slice(0, 2)
      .map((extra) => {
        const scored = scoreProduct(extra, profile, answers);
        return `${productLabel(extra)} ${combineReasonLabels(topReasonLabels(scored.reasons, 1))}`;
      })
      .join(". ");

    reasonsByCategory.productivity = `${extraReasons}.`;
  }

  if (premium.length) {
    reasonsByCategory["premium-extras"] =
      `${productLabel(premium[0])} adds remote-work confidence when the setup needs a stronger backstop.`;
  }

  return reasonsByCategory;
}

function buildConfidenceTagsInternal(
  selection: WorkspaceSelection,
  answers: SetupAnswers,
  intent: IntentChoice,
) {
  const desk = selection.deskId ? PRODUCTS_BY_ID[selection.deskId] : undefined;
  const chair = selection.chairId ? PRODUCTS_BY_ID[selection.chairId] : undefined;
  const primary = selection.monitorIds[0] ? PRODUCTS_BY_ID[selection.monitorIds[0]] : undefined;
  const tags: string[] = [];

  if (answers.workType === "coding" || (desk?.traits.focus ?? 0) >= 4) {
    tags.push("Built for deep work");
  }

  if (answers.screenNeed === "dual" || selection.monitorIds.length > 1) {
    tags.push("Dual-screen ready");
  }

  if (answers.roomSize === "compact" || (desk?.traits.compactness ?? 0) >= 4) {
    tags.push("Compact-room fit");
  }

  if (answers.priority === "comfort" || (chair?.traits.comfort ?? 0) >= 4) {
    tags.push("Long-session comfort");
  }

  if (answers.priority === "clean_look" || (primary?.traits.cleanLook ?? 0) >= 4) {
    tags.push("Cleaner workspace feel");
  }

  if (answers.workType === "calls" || selection.productivityIds.includes("webcam_4k")) {
    tags.push("Better for calls");
  }

  if ((primary?.traits.clarity ?? 0) >= 4) {
    tags.push("High-clarity display");
  }

  if (selection.premiumIds.length) {
    tags.push("Remote-work ready");
  }

  if (intent === "creator") {
    tags.push("Creator-ready");
  }

  return uniqueTags(tags.length ? tags : ["Balanced Monis setup", "Remote-work ready"]);
}

function buildReasoningInternal(
  selection: WorkspaceSelection,
  answers: SetupAnswers,
  _intent: IntentChoice,
) {
  const desk = selection.deskId ? PRODUCTS_BY_ID[selection.deskId] : undefined;
  const chair = selection.chairId ? PRODUCTS_BY_ID[selection.chairId] : undefined;
  const primary = selection.monitorIds[0] ? PRODUCTS_BY_ID[selection.monitorIds[0]] : undefined;
  const extras = selection.productivityIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);

  const workSentence =
    answers.workType === "coding"
      ? `Built around ${productLabel(primary) || "a focused screen mix"} so code, context, and long work blocks stay tighter.`
      : answers.workType === "design"
        ? `Built around ${productLabel(primary) || "a clearer display"} so the setup feels sharper for visual work.`
        : answers.workType === "calls"
          ? `Built around a lighter desk rhythm that keeps calls, coordination, and quick handoffs feeling easy.`
          : `Built around a more elastic workflow so making, reviewing, and publishing can live on the same desk.`;

  const spaceSentence =
    answers.roomSize === "compact"
      ? `The ${productLabel(desk) || "desk"} keeps the footprint believable in a smaller room without turning minimal into cramped.`
      : answers.roomSize === "spacious"
        ? `The ${productLabel(desk) || "desk"} uses the extra width well, giving the setup more surface to feel intentional.`
        : `The ${productLabel(desk) || "desk"} lands in a balanced middle ground, with enough surface to feel complete but not oversized.`;

  const workflowSentence =
    chair?.id === "chair_recline_comfort_mode"
      ? `The softer chair mode and ${extras[0] ? productLabel(extras[0]) : "the supporting extras"} keep the setup comfortable and less improvised over longer sessions.`
      : `The posture-first chair mode and ${extras[0] ? productLabel(extras[0]) : "the supporting extras"} keep the setup disciplined while smoothing out day-one friction.`;

  return `${workSentence} ${spaceSentence} ${workflowSentence}`;
}

export function buildCategoryReasons(
  selection: WorkspaceSelection,
  answers: SetupAnswers,
  intent: IntentChoice = "focus",
) {
  return buildCategoryReasonsInternal(selection, answers, intent);
}

export function buildConfidenceTags(
  selection: WorkspaceSelection,
  answers: SetupAnswers,
  intent: IntentChoice = "focus",
) {
  return buildConfidenceTagsInternal(selection, answers, intent);
}

export function buildReasoning(
  selection: WorkspaceSelection,
  answers: SetupAnswers,
  intent: IntentChoice = "focus",
) {
  return buildReasoningInternal(selection, answers, intent);
}

function buildRecommendationInsights(
  selection: WorkspaceSelection,
  answers: SetupAnswers,
  intent: IntentChoice,
) {
  const profile = buildProfile(intent, answers);

  return {
    profileId: profile.id,
    name: profile.name,
    headline: profile.headline,
    editorialSummary: profile.editorialSummary,
    confidenceTags: buildConfidenceTagsInternal(selection, answers, intent),
    reasoning: buildReasoningInternal(selection, answers, intent),
    reasonsByCategory: buildCategoryReasonsInternal(selection, answers, intent),
    recommendedCategory: profile.recommendedCategory,
  };
}

export function getAutofillRecommendation(
  intent: IntentChoice,
  answers: SetupAnswers,
): AutofillRecommendation {
  const selection = createAutofillSelection(intent, answers);

  return {
    ...buildRecommendationInsights(selection, answers, intent),
    selection,
  };
}
