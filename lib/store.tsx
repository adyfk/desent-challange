"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";

import { LOCAL_STORAGE_KEY } from "@/lib/catalog";
import { createEmptySelection } from "@/lib/recommendation";
import type {
  AutofillRecommendation,
  BasketQuantities,
  CategorySlug,
  IntentChoice,
  SetupAnswers,
  SetupAnswersDraft,
  WorkspaceAppState,
  WorkspaceSelection,
} from "@/lib/types";

type WorkspaceAction =
  | { type: "hydrate"; payload: WorkspaceAppState }
  | { type: "set-intent"; payload: IntentChoice }
  | {
      type: "set-answer";
      payload: { key: keyof SetupAnswers; value: SetupAnswers[keyof SetupAnswers] };
    }
  | {
      type: "apply-setup";
      payload: { answers: SetupAnswers; recommendation: AutofillRecommendation };
    }
  | { type: "clear-canvas" }
  | { type: "set-active-category"; payload: CategorySlug }
  | { type: "set-basket-quantity"; payload: { productId: string; quantity: number } }
  | { type: "select-desk"; payload: string | null }
  | { type: "select-chair"; payload: string | null }
  | { type: "add-lighting"; payload: string }
  | { type: "remove-lighting"; payload: string }
  | { type: "clear-lighting" }
  | { type: "add-monitor"; payload: string }
  | { type: "remove-monitor"; payload: string }
  | { type: "clear-monitors" }
  | { type: "toggle-productivity"; payload: string }
  | { type: "toggle-premium"; payload: string }
  | { type: "start-over"; payload?: IntentChoice | null };

type WorkspaceContextValue = {
  state: WorkspaceAppState;
  hydrated: boolean;
  setIntent(intent: IntentChoice): void;
  setAnswer<K extends keyof SetupAnswers>(key: K, value: SetupAnswers[K]): void;
  applySetup(answers: SetupAnswers, recommendation: AutofillRecommendation): void;
  clearCanvas(): void;
  setActiveCategory(category: CategorySlug): void;
  setBasketQuantity(productId: string, quantity: number): void;
  selectDesk(productId: string | null): void;
  selectChair(productId: string | null): void;
  addLighting(productId: string): void;
  removeLighting(productId: string): void;
  clearLighting(): void;
  addMonitor(productId: string): void;
  removeMonitor(productId: string): void;
  clearMonitors(): void;
  toggleProductivity(productId: string): void;
  togglePremium(productId: string): void;
  startOver(nextIntent?: IntentChoice | null): void;
};

export function createInitialAppState(overrides?: Partial<WorkspaceAppState>): WorkspaceAppState {
  return {
    intent: null,
    answers: {},
    selection: createEmptySelection(),
    basketQuantities: {},
    activeCategory: "desks",
    recommendation: null,
    ...overrides,
  };
}

function toggleItem(list: string[], productId: string) {
  return list.includes(productId)
    ? list.filter((item) => item !== productId)
    : [...list, productId];
}

function appendUnique(list: string[], productId: string) {
  return list.includes(productId) ? list : [...list, productId];
}

function removeOne(list: string[], productId: string) {
  const index = list.indexOf(productId);

  if (index === -1) {
    return list;
  }

  return [...list.slice(0, index), ...list.slice(index + 1)];
}

function ensureSelection(
  value?: Partial<WorkspaceSelection> & {
    primaryMonitorId?: string;
    secondaryMonitorId?: string;
    lightingId?: string;
  },
): WorkspaceSelection {
  const legacyMonitorIds = [value?.primaryMonitorId, value?.secondaryMonitorId].filter(
    Boolean,
  ) as string[];
  const legacyLightingIds = value?.lightingId ? [value.lightingId] : [];

  return {
    deskId: value?.deskId ?? null,
    chairId: value?.chairId ?? null,
    monitorIds: value?.monitorIds?.filter(Boolean) ?? legacyMonitorIds,
    lightingIds: value?.lightingIds?.filter(Boolean) ?? legacyLightingIds,
    productivityIds: value?.productivityIds ?? [],
    premiumIds: value?.premiumIds ?? [],
  };
}

function ensureBasketQuantities(value?: BasketQuantities) {
  return Object.fromEntries(
    Object.entries(value ?? {}).filter(([, quantity]) => Number.isFinite(quantity) && quantity > 0),
  );
}

function normalizeState(value: Partial<WorkspaceAppState>): WorkspaceAppState {
  return createInitialAppState({
    intent: value.intent ?? null,
    answers: value.answers ?? {},
    selection: ensureSelection(value.selection),
    basketQuantities: ensureBasketQuantities(value.basketQuantities),
    activeCategory: value.activeCategory ?? "desks",
    recommendation: value.recommendation ?? null,
  });
}

export function workspaceReducer(
  state: WorkspaceAppState,
  action: WorkspaceAction,
): WorkspaceAppState {
  switch (action.type) {
    case "hydrate":
      return normalizeState(action.payload);
    case "set-intent":
      return {
        ...state,
        intent: action.payload,
      };
    case "set-answer":
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.payload.key]: action.payload.value,
        } as SetupAnswersDraft,
      };
    case "apply-setup":
      return {
        ...state,
        answers: action.payload.answers,
        selection: action.payload.recommendation.selection,
        basketQuantities: {},
        recommendation: action.payload.recommendation,
        activeCategory: action.payload.recommendation.recommendedCategory,
      };
    case "clear-canvas":
      return {
        ...state,
        intent: null,
        answers: {},
        selection: createEmptySelection(),
        activeCategory: "desks",
        recommendation: null,
      };
    case "set-active-category":
      return {
        ...state,
        activeCategory: action.payload,
      };
    case "set-basket-quantity": {
      const nextQuantities = { ...state.basketQuantities };
      const quantity = Math.max(0, Math.trunc(action.payload.quantity));

      if (quantity <= 0) {
        delete nextQuantities[action.payload.productId];
      } else {
        nextQuantities[action.payload.productId] = quantity;
      }

      return {
        ...state,
        basketQuantities: nextQuantities,
      };
    }
    case "select-desk":
      return {
        ...state,
        selection: {
          ...state.selection,
          deskId: action.payload,
        },
      };
    case "select-chair":
      return {
        ...state,
        selection: {
          ...state.selection,
          chairId: action.payload,
        },
      };
    case "add-lighting":
      return {
        ...state,
        selection: {
          ...state.selection,
          lightingIds: appendUnique(state.selection.lightingIds, action.payload),
        },
      };
    case "remove-lighting":
      return {
        ...state,
        selection: {
          ...state.selection,
          lightingIds: removeOne(state.selection.lightingIds, action.payload),
        },
      };
    case "clear-lighting":
      return {
        ...state,
        selection: {
          ...state.selection,
          lightingIds: [],
        },
      };
    case "add-monitor":
      return {
        ...state,
        selection: {
          ...state.selection,
          monitorIds: appendUnique(state.selection.monitorIds, action.payload),
        },
      };
    case "remove-monitor":
      return {
        ...state,
        selection: {
          ...state.selection,
          monitorIds: removeOne(state.selection.monitorIds, action.payload),
        },
      };
    case "clear-monitors":
      return {
        ...state,
        selection: {
          ...state.selection,
          monitorIds: [],
        },
      };
    case "toggle-productivity":
      return {
        ...state,
        selection: {
          ...state.selection,
          productivityIds: toggleItem(state.selection.productivityIds, action.payload),
        },
      };
    case "toggle-premium":
      return {
        ...state,
        selection: {
          ...state.selection,
          premiumIds: toggleItem(state.selection.premiumIds, action.payload),
        },
      };
    case "start-over":
      return createInitialAppState({
        intent: action.payload ?? state.intent,
      });
    default:
      return state;
  }
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

type WorkspaceProviderProps = {
  children: React.ReactNode;
  initialState?: WorkspaceAppState;
};

export function WorkspaceProvider({ children, initialState }: WorkspaceProviderProps) {
  const [state, dispatch] = useReducer(
    workspaceReducer,
    initialState ? normalizeState(initialState) : createInitialAppState(),
  );
  const [hydrated, setHydrated] = useState(Boolean(initialState));

  useEffect(() => {
    if (initialState) {
      return;
    }

    try {
      const stored = window.localStorage.getItem(LOCAL_STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored) as Partial<WorkspaceAppState>;
        dispatch({ type: "hydrate", payload: normalizeState(parsed) });
      }
    } catch (error) {
      console.warn("Could not restore Monis Move-In Studio state.", error);
    } finally {
      setHydrated(true);
    }
  }, [initialState]);

  useEffect(() => {
    if (!hydrated || initialState) {
      return;
    }

    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [hydrated, initialState, state]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      state,
      hydrated,
      setIntent(intent) {
        dispatch({ type: "set-intent", payload: intent });
      },
      setAnswer(key, value) {
        dispatch({ type: "set-answer", payload: { key, value } });
      },
      applySetup(answers, recommendation) {
        dispatch({ type: "apply-setup", payload: { answers, recommendation } });
      },
      clearCanvas() {
        dispatch({ type: "clear-canvas" });
      },
      setActiveCategory(category) {
        dispatch({ type: "set-active-category", payload: category });
      },
      setBasketQuantity(productId, quantity) {
        dispatch({ type: "set-basket-quantity", payload: { productId, quantity } });
      },
      selectDesk(productId) {
        dispatch({ type: "select-desk", payload: productId });
      },
      selectChair(productId) {
        dispatch({ type: "select-chair", payload: productId });
      },
      addLighting(productId) {
        dispatch({ type: "add-lighting", payload: productId });
      },
      removeLighting(productId) {
        dispatch({ type: "remove-lighting", payload: productId });
      },
      clearLighting() {
        dispatch({ type: "clear-lighting" });
      },
      addMonitor(productId) {
        dispatch({ type: "add-monitor", payload: productId });
      },
      removeMonitor(productId) {
        dispatch({ type: "remove-monitor", payload: productId });
      },
      clearMonitors() {
        dispatch({ type: "clear-monitors" });
      },
      toggleProductivity(productId) {
        dispatch({ type: "toggle-productivity", payload: productId });
      },
      togglePremium(productId) {
        dispatch({ type: "toggle-premium", payload: productId });
      },
      startOver(nextIntent) {
        dispatch({ type: "start-over", payload: nextIntent });
      },
    }),
    [hydrated, state],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspace must be used within WorkspaceProvider.");
  }

  return context;
}
