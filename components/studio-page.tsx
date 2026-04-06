"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { ProductPreview } from "@/components/product-preview";
import { HydrationPanel } from "@/components/route-state";
import { WorkspaceStage } from "@/components/workspace-stage";
import { getProductsByCategory, PRODUCT_CATALOG, PRODUCTS_BY_ID } from "@/lib/catalog";
import {
  formatCyclePrice,
  getBasketTotals,
  getProductPrice,
  getSelectionCountMap,
  type PricingCycle,
} from "@/lib/pricing";
import { AUTOFILL_PRESETS, getAutofillRecommendation } from "@/lib/recommendation";
import { useWorkspace } from "@/lib/store";
import type { CategorySlug, ProductItem, WorkspaceSelection } from "@/lib/types";
import { cn } from "@/lib/utils";

const QUICK_AUTOFILLS = AUTOFILL_PRESETS.map((preset) => {
  const recommendation = getAutofillRecommendation(preset.intent, preset.answers);

  return {
    ...preset,
    recommendation,
  };
});

function productLabel(product?: ProductItem) {
  if (!product) {
    return "";
  }

  return product.variantLabel ? `${product.name} - ${product.variantLabel}` : product.name;
}

function getCategorySelectionIds(category: CategorySlug, selection: WorkspaceSelection) {
  if (category === "desks") return selection.deskId ? [selection.deskId] : [];
  if (category === "chairs") return selection.chairId ? [selection.chairId] : [];
  if (category === "lighting") return selection.lightingIds;
  if (category === "monitors") return selection.monitorIds;
  if (category === "productivity") return selection.productivityIds;
  return selection.premiumIds;
}

function getProductActionLabel(
  product: ProductItem,
  category: CategorySlug,
  selected: boolean,
  selectedCount = 0,
) {
  const label = productLabel(product);

  if (category === "productivity" || category === "premium-extras") {
    return `${selected ? "Remove" : "Add"} ${label}`;
  }

  if (category === "monitors" || category === "lighting") {
    return `${selectedCount ? "Remove" : "Add"} ${label}`;
  }

  return `Select ${label}`;
}

function normalizeSearchValue(value: string) {
  return value.trim().toLowerCase();
}

function matchesCatalogSearch(product: ProductItem, query: string) {
  if (!query) {
    return true;
  }

  const haystack = [
    product.name,
    product.variantLabel,
    product.sourceName,
    product.copy,
    ...product.tags,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

function getCatalogSearchPlaceholder(category: CategorySlug) {
  if (category === "desks") return "Search desk size, type, or tag";
  if (category === "chairs") return "Search chair mode, comfort, or tag";
  if (category === "lighting") return "Search lighting type, style, or tag";
  if (category === "monitors") return "Search displays by size, clarity, or tag";
  if (category === "productivity") return "Search accessories by name or tag";
  return "Search premium extras by name or tag";
}

function getCatalogSearchLabel(category: CategorySlug) {
  if (category === "desks") return "Search desk";
  if (category === "chairs") return "Search chair";
  if (category === "lighting") return "Search lighting";
  if (category === "monitors") return "Search displays";
  if (category === "productivity") return "Search accessories";
  return "Search premium extras";
}

function getSummaryHref(cycle: PricingCycle) {
  return `/summary?cycle=${cycle}`;
}

type EditorTarget = {
  category: CategorySlug;
};

function getPartLabel(category: CategorySlug) {
  if (category === "desks") return "Desk";
  if (category === "chairs") return "Chair";
  if (category === "lighting") return "Lighting";
  if (category === "monitors") return "Displays";
  if (category === "productivity") return "Desk helpers";
  return "Connectivity";
}

function getCategoryIcon(category: CategorySlug) {
  if (category === "desks") {
    return (
      <path
        d="M4 9.5h16M7 9.5v6.5m10-6.5v6.5M5.5 16h13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  if (category === "chairs") {
    return (
      <>
        <path d="M8 6.5h8v4H8z" strokeLinejoin="round" />
        <path d="M8 10.5v3m8-3v3m-6 3h4m-2-3v3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }

  if (category === "lighting") {
    return (
      <>
        <path
          d="M12 4.5v7m0 0 3.5 2.5M12 11.5 8.5 14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M9 18h6" strokeLinecap="round" />
      </>
    );
  }

  if (category === "monitors") {
    return (
      <>
        <rect x="5" y="5.5" width="14" height="9" rx="1.8" />
        <path d="M10 18h4m-2-3.5V18" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }

  if (category === "productivity") {
    return (
      <>
        <rect x="4.5" y="7" width="8.5" height="6.5" rx="1.4" />
        <path d="M16 8.5h3m-3 3h3m-3 3h3" strokeLinecap="round" />
      </>
    );
  }

  return (
    <>
      <path d="M6.5 12h11" strokeLinecap="round" />
      <path d="M8.5 8.5h7M8.5 15.5h7" strokeLinecap="round" />
    </>
  );
}

function getOptionMediaLayout(category: CategorySlug, compact: boolean) {
  if (category === "desks") {
    return {
      grid: compact ? "sm:grid-cols-[144px,1fr]" : "sm:grid-cols-[160px,1fr]",
      media: "aspect-[5/3]",
      mediaPadding: compact ? "0.8rem" : "0.95rem",
      size: compact ? "144px" : "160px",
    };
  }

  if (category === "monitors") {
    return {
      grid: compact ? "sm:grid-cols-[132px,1fr]" : "sm:grid-cols-[148px,1fr]",
      media: "aspect-[16/10]",
      mediaPadding: compact ? "0.7rem" : "0.8rem",
      size: compact ? "132px" : "148px",
    };
  }

  if (category === "lighting") {
    return {
      grid: compact ? "sm:grid-cols-[116px,1fr]" : "sm:grid-cols-[124px,1fr]",
      media: "aspect-[5/4]",
      mediaPadding: compact ? "0.75rem" : "0.95rem",
      size: compact ? "116px" : "124px",
    };
  }

  return {
    grid: compact ? "sm:grid-cols-[92px,1fr]" : "sm:grid-cols-[104px,1fr]",
    media: "aspect-square",
    mediaPadding: compact ? "0.65rem" : "0.8rem",
    size: compact ? "92px" : "104px",
  };
}

function getEditorTargetSelectionIds(target: EditorTarget | null, selection: WorkspaceSelection) {
  if (!target) {
    return [];
  }

  return getCategorySelectionIds(target.category, selection);
}

export function StudioPage() {
  const {
    hydrated,
    state,
    setIntent,
    applySetup,
    clearCanvas,
    setActiveCategory,
    setBasketQuantity,
    selectDesk,
    selectChair,
    addLighting,
    removeLighting,
    clearLighting,
    addMonitor,
    removeMonitor,
    clearMonitors,
    toggleProductivity,
    togglePremium,
  } = useWorkspace();
  const [editorTarget, setEditorTarget] = useState<EditorTarget | null>(null);
  const [billingCycle, setBillingCycle] = useState<PricingCycle>("monthly");
  const [mobileSheet, setMobileSheet] = useState<"catalog" | "checkout" | null>(null);
  const [focusedProductId, setFocusedProductId] = useState<string | null>(null);
  const [futureNotice, setFutureNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!editorTarget) {
      return;
    }

    const nextOptions = getProductsByCategory(editorTarget.category);
    const selectionIds = getEditorTargetSelectionIds(editorTarget, state.selection);

    if (focusedProductId && nextOptions.some((product) => product.id === focusedProductId)) {
      return;
    }

    setFocusedProductId(selectionIds[0] ?? nextOptions[0]?.id ?? null);
  }, [editorTarget, focusedProductId, state.selection]);

  useEffect(() => {
    if (!futureNotice) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setFutureNotice(null);
    }, 2600);

    return () => window.clearTimeout(timeoutId);
  }, [futureNotice]);

  if (!hydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[1500px] items-center px-4 py-6 sm:px-6 lg:px-8">
        <HydrationPanel />
      </main>
    );
  }

  const activeCategory = editorTarget?.category ?? state.activeCategory;
  const options = getProductsByCategory(activeCategory);
  const selectionIds = getEditorTargetSelectionIds(
    editorTarget ?? { category: activeCategory },
    state.selection,
  );
  const sceneQuantities = getSelectionCountMap(state.selection);
  const totals = getBasketTotals(state.selection, state.basketQuantities);
  const hasSelection = totals.count > 0;
  const boardItemCount = Object.values(sceneQuantities).reduce((sum, count) => sum + count, 0);
  const activePartLabel = editorTarget ? getPartLabel(activeCategory) : "Blank canvas";
  const editorIsOpen = Boolean(editorTarget);
  const headerStatus = editorIsOpen
    ? `Editing ${activePartLabel}`
    : hasSelection
      ? "Workspace setup in progress"
      : "Blank workspace";
  const mobileHeaderDetail = editorIsOpen
    ? "Editing the live board"
    : boardItemCount
      ? `${boardItemCount} ${boardItemCount === 1 ? "item" : "items"} on board`
      : "Start blank or use a quick autofill";

  function applyQuickAutofill(presetId: string) {
    const autofill = QUICK_AUTOFILLS.find((item) => item.id === presetId);

    if (!autofill) {
      return;
    }

    setIntent(autofill.intent);
    applySetup(autofill.answers, autofill.recommendation);
    setEditorTarget(null);
    setFocusedProductId(null);
    setMobileSheet(null);
  }

  function resetToBlankCanvas() {
    clearCanvas();
    setEditorTarget(null);
    setFocusedProductId(null);
    setMobileSheet(null);
  }

  function closeEditor() {
    setEditorTarget(null);
    setFocusedProductId(null);
  }

  function setStandaloneQuantity(productId: string, quantity: number) {
    setBasketQuantity(productId, quantity);
  }

  function setLineItemQuantity(productId: string, totalQuantity: number) {
    const sceneQuantity = sceneQuantities[productId] ?? 0;
    setBasketQuantity(productId, Math.max(0, totalQuantity - sceneQuantity));
  }

  function openCategory(category: CategorySlug) {
    if (category !== state.activeCategory) {
      setActiveCategory(category);
    }

    setEditorTarget({ category });

    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setMobileSheet("catalog");
    }
  }

  function focusCatalogProduct(productId: string) {
    const product = PRODUCTS_BY_ID[productId];

    if (!product) {
      return;
    }

    setFocusedProductId(productId);
    openCategory(product.category);
  }

  function focusSelectionItem(productId: string) {
    focusCatalogProduct(productId);
  }

  function handleProductSelection(product: ProductItem) {
    const currentCategory = editorTarget?.category ?? state.activeCategory;
    const selectedIds = getCategorySelectionIds(currentCategory, state.selection);
    const alreadySelected = selectedIds.includes(product.id);

    setFocusedProductId(product.id);

    if (currentCategory === "desks") {
      selectDesk(product.id);
      return;
    }

    if (currentCategory === "chairs") {
      selectChair(product.id);
      return;
    }

    if (currentCategory === "lighting") {
      if (alreadySelected) {
        removeLighting(product.id);
      } else {
        addLighting(product.id);
      }
      return;
    }

    if (currentCategory === "monitors") {
      if (alreadySelected) {
        removeMonitor(product.id);
      } else {
        addMonitor(product.id);
      }
      return;
    }

    if (currentCategory === "productivity") {
      toggleProductivity(product.id);
      return;
    }

    togglePremium(product.id);
  }

  function clearSelectionForCategory(category: CategorySlug) {
    if (category !== state.activeCategory) {
      setActiveCategory(category);
    }

    if (category === "desks") {
      selectDesk(null);
      return;
    }

    if (category === "chairs") {
      selectChair(null);
      return;
    }

    if (category === "lighting") {
      clearLighting();
      return;
    }

    if (category === "monitors") {
      clearMonitors();
      return;
    }

    if (category === "productivity") {
      state.selection.productivityIds.forEach((productId) => {
        toggleProductivity(productId);
      });
      return;
    }

    state.selection.premiumIds.forEach((productId) => {
      togglePremium(productId);
    });
  }

  function clearCategorySelection() {
    if (!editorTarget) {
      return;
    }

    clearSelectionForCategory(editorTarget.category);
  }

  function removeEditorSelectionItem(productId: string) {
    const product = PRODUCTS_BY_ID[productId];

    if (!product) {
      return;
    }

    if (product.category === "desks") {
      selectDesk(null);
      return;
    }

    if (product.category === "chairs") {
      selectChair(null);
      return;
    }

    if (product.category === "monitors") {
      removeMonitor(productId);
      return;
    }

    if (product.category === "lighting") {
      removeLighting(productId);
      return;
    }

    if (product.category === "productivity") {
      toggleProductivity(productId);
      return;
    }

    if (product.category === "premium-extras") {
      togglePremium(productId);
    }
  }

  function removeSelectionItem(productId: string) {
    const product = PRODUCTS_BY_ID[productId];

    if (!product) {
      return;
    }

    setFocusedProductId(productId);

    setEditorTarget({ category: product.category });
    setActiveCategory(product.category);

    if (product.category === "desks") {
      selectDesk(null);
      return;
    }

    if (product.category === "chairs") {
      selectChair(null);
      return;
    }

    if (product.category === "lighting") {
      removeLighting(productId);
      return;
    }

    if (product.category === "monitors") {
      removeMonitor(productId);
      return;
    }

    if (product.category === "productivity") {
      toggleProductivity(productId);
      return;
    }

    togglePremium(productId);
  }

  function noteFutureFeature(featureLabel: string) {
    setFutureNotice(`${featureLabel} is under development.`);
  }

  return (
    <main className="min-h-screen w-full bg-shell pb-20 xl:flex xl:h-screen xl:flex-col xl:overflow-hidden xl:pb-0">
      <div className="sticky top-0 z-40 border-b border-night/8 bg-white/90 backdrop-blur-2xl xl:relative xl:top-auto xl:h-[76px] xl:shrink-0">
        <div className="px-4 py-3 sm:px-5 xl:hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.28em] text-slate">Monis</p>
              <h1 className="mt-1 truncate text-base font-semibold tracking-[-0.02em] text-night">
                Workspace Builder
              </h1>
            </div>
            <PriceCycleToggle value={billingCycle} onChange={setBillingCycle} compact />
          </div>

          <div className="mt-3 rounded-[1.2rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.95))] px-3.5 py-3 shadow-[0_12px_24px_rgba(29,29,31,0.05)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.24em] text-slate">
                  Current surface
                </p>
                <p className="mt-1.5 text-sm font-semibold tracking-[-0.015em] text-night">
                  {headerStatus}
                </p>
              </div>
              <span className="max-w-[48%] rounded-[0.95rem] border border-night/8 bg-white/92 px-2.5 py-1.5 text-right text-[10px] font-semibold leading-4 tracking-[-0.01em] text-slate shadow-[inset_0_1px_0_rgba(255,255,255,0.74)]">
                {mobileHeaderDetail}
              </span>
            </div>
          </div>

          <div className="mt-3 no-scrollbar overflow-x-auto">
            <div className="inline-flex min-w-max items-center gap-2 rounded-full border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] p-1.5 shadow-[0_10px_24px_rgba(29,29,31,0.05)]">
              {QUICK_AUTOFILLS.map((autofill) => (
                <button
                  key={autofill.id}
                  type="button"
                  onClick={() => applyQuickAutofill(autofill.id)}
                  className="focus-ring shrink-0 rounded-full px-3.5 py-2.5 text-[12px] font-medium tracking-[-0.01em] text-night transition hover:bg-white"
                >
                  {autofill.label}
                </button>
              ))}
              <button
                type="button"
                onClick={resetToBlankCanvas}
                className="focus-ring shrink-0 rounded-full border border-night/10 bg-white px-3.5 py-2.5 text-[12px] font-medium tracking-[-0.01em] text-night transition hover:border-night/18"
              >
                Blank
              </button>
            </div>
          </div>
        </div>

        <div className="hidden h-full items-center gap-3.5 px-6 xl:flex">
          <div className="min-w-0 shrink-0 xl:w-[230px]">
            <p className="text-[10px] uppercase tracking-[0.28em] text-slate">Monis</p>
            <h1 className="mt-1 truncate text-sm font-semibold text-night sm:text-base">
              Workspace Builder
            </h1>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto">
              <div className="inline-flex min-w-max items-center gap-1.5 rounded-full border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] p-1.5 shadow-[0_10px_24px_rgba(29,29,31,0.05)]">
                {QUICK_AUTOFILLS.map((autofill) => (
                  <button
                    key={autofill.id}
                    type="button"
                    onClick={() => applyQuickAutofill(autofill.id)}
                    className="focus-ring shrink-0 rounded-full px-3.5 py-2 text-xs font-medium tracking-[-0.01em] text-night transition hover:bg-white"
                  >
                    {autofill.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetToBlankCanvas}
                  className="focus-ring shrink-0 rounded-full border border-night/10 bg-white px-3.5 py-2 text-xs font-medium tracking-[-0.01em] text-night transition hover:border-night/18"
                >
                  Blank
                </button>
              </div>
            </div>
          </div>

          <div className="hidden shrink-0 xl:block">
            <span className="rounded-full border border-night/8 bg-white/86 px-3 py-2 text-xs font-medium text-slate">
              {headerStatus}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <PriceCycleToggle value={billingCycle} onChange={setBillingCycle} />
          </div>
        </div>
      </div>

      <div className="border-b border-night/8 bg-white/78 backdrop-blur-xl xl:shrink-0">
        <div className="px-4 py-3 sm:px-5 xl:px-6">
          <BuilderFutureStrip onRequestFeature={noteFutureFeature} />
        </div>
      </div>

      <div className="grid gap-0 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_320px] xl:overflow-hidden">
        <section className="relative min-w-0 px-0 py-0 xl:h-full xl:min-h-0 xl:overflow-hidden">
          <WorkspaceStage
            selection={state.selection}
            editorOpen={editorIsOpen}
            highlightCategory={editorTarget?.category}
            onHotspotSelect={openCategory}
          />

          {editorIsOpen ? (
            <div className="pointer-events-none absolute inset-0 z-50 hidden xl:block">
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(29,29,31,0)_0%,rgba(29,29,31,0.04)_52%,rgba(29,29,31,0.14)_100%)]" />
              <div className="editor-surface-enter pointer-events-auto absolute right-5 top-5 bottom-5 z-10 w-[392px] max-w-[calc(100%-2.5rem)] overflow-hidden rounded-[1.6rem] border border-white/95 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(246,247,250,0.98))] shadow-[0_28px_72px_rgba(29,29,31,0.18)] backdrop-blur-xl">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.08),transparent_70%)]" />
                <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,0.95),rgba(255,255,255,0))]" />
                <div className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]" />
                <div className="h-full overflow-y-auto p-4">
                  <CatalogPanel
                    key={activeCategory}
                    activeCategory={activeCategory}
                    activeCategoryMetaLabel={activePartLabel}
                    billingCycle={billingCycle}
                    closeEditor={closeEditor}
                    clearCategorySelection={clearCategorySelection}
                    removeSelectedProduct={removeEditorSelectionItem}
                    handleProductSelection={handleProductSelection}
                    options={options}
                    focusedProductId={focusedProductId}
                    selectionIds={selectionIds}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </section>

        <aside
          aria-label="Basket rail"
          className="hidden border-l border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.86),rgba(246,247,250,0.94))] xl:flex xl:h-full xl:min-h-0 xl:flex-col xl:overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto overscroll-contain p-3.5">
            <CheckoutCard
              billingCycle={billingCycle}
              hasSelection={hasSelection}
              onFocusItem={focusSelectionItem}
              onRemoveItem={removeSelectionItem}
              onSetQuantity={setLineItemQuantity}
              onAddStandalone={setStandaloneQuantity}
              summaryHref={getSummaryHref(billingCycle)}
              totals={totals}
              compact
            />
          </div>
        </aside>
      </div>

      {mobileSheet ? (
        <MobileSheet
          title={mobileSheet === "catalog" ? activePartLabel : "Basket"}
          onClose={() => setMobileSheet(null)}
        >
          {mobileSheet === "catalog" ? (
            <CatalogPanel
              key={activeCategory}
              activeCategory={activeCategory}
              activeCategoryMetaLabel={activePartLabel}
              billingCycle={billingCycle}
              compact
              closeEditor={closeEditor}
              clearCategorySelection={clearCategorySelection}
              removeSelectedProduct={removeEditorSelectionItem}
              handleProductSelection={(product) => {
                handleProductSelection(product);
                setMobileSheet(null);
              }}
              options={options}
              focusedProductId={focusedProductId}
              selectionIds={selectionIds}
            />
          ) : (
            <CheckoutCard
              billingCycle={billingCycle}
              hasSelection={hasSelection}
              onFocusItem={focusSelectionItem}
              onRemoveItem={removeSelectionItem}
              onSetQuantity={setLineItemQuantity}
              onAddStandalone={setStandaloneQuantity}
              summaryHref={getSummaryHref(billingCycle)}
              totals={totals}
              compact
            />
          )}
        </MobileSheet>
      ) : null}

      <MobileBottomBar
        billingCycle={billingCycle}
        hasSelection={hasSelection}
        onOpenCheckout={() => setMobileSheet("checkout")}
        summaryHref={getSummaryHref(billingCycle)}
        total={billingCycle === "monthly" ? totals.monthly : totals.weekly}
      />

      {futureNotice ? <FutureFeatureToast message={futureNotice} /> : null}
    </main>
  );
}

type PriceCycleToggleProps = {
  value: PricingCycle;
  onChange(value: PricingCycle): void;
  compact?: boolean;
};

function PriceCycleToggle({ value, onChange, compact = false }: PriceCycleToggleProps) {
  return (
    <div
      className={cn(
        "rounded-full border border-night/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] text-xs text-night shadow-[0_10px_24px_rgba(29,29,31,0.05)]",
        compact ? "p-1" : "p-1.5",
      )}
    >
      {(["monthly", "weekly"] as const).map((cycle) => (
        <button
          key={cycle}
          type="button"
          onClick={() => onChange(cycle)}
          className={cn(
            "focus-ring rounded-full font-medium tracking-[-0.01em] transition",
            compact ? "px-3 py-1.5 text-[11px]" : "px-3.5 py-2",
            value === cycle ? "bg-night text-white" : "text-slate",
          )}
        >
          {cycle === "monthly" ? "Monthly" : "Weekly"}
        </button>
      ))}
    </div>
  );
}

type CheckoutCardProps = {
  totals: ReturnType<typeof getBasketTotals>;
  billingCycle: PricingCycle;
  hasSelection: boolean;
  summaryHref: string;
  onFocusItem(productId: string): void;
  onRemoveItem(productId: string): void;
  onSetQuantity(productId: string, totalQuantity: number): void;
  onAddStandalone(productId: string, quantity: number): void;
  compact?: boolean;
};

function CheckoutCard({
  totals,
  billingCycle,
  hasSelection,
  summaryHref,
  onFocusItem,
  onRemoveItem,
  onSetQuantity,
  onAddStandalone,
  compact = false,
}: CheckoutCardProps) {
  const [libraryOpen, setLibraryOpen] = useState(() => !hasSelection);
  const [librarySearch, setLibrarySearch] = useState("");
  const deferredLibrarySearch = useDeferredValue(librarySearch);
  const normalizedLibraryQuery = normalizeSearchValue(deferredLibrarySearch);
  const existingProductIds = new Set(totals.items.map((item) => item.id));
  const totalPrice =
    billingCycle === "monthly"
      ? formatCyclePrice(totals.monthly, "monthly")
      : formatCyclePrice(totals.weekly, "weekly");
  const visibleLibraryProducts = PRODUCT_CATALOG.filter(
    (product) =>
      !existingProductIds.has(product.id) && matchesCatalogSearch(product, normalizedLibraryQuery),
  );

  useEffect(() => {
    if (!hasSelection) {
      setLibraryOpen(true);
    }
  }, [hasSelection]);

  return (
    <div className={cn("space-y-5", compact && "space-y-4")}>
      <section
        className={cn(
          "rounded-[1.35rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(245,246,250,0.96))] shadow-[0_18px_42px_rgba(29,29,31,0.06)]",
          compact ? "p-3.5" : "p-4.5",
        )}
      >
        <div className="space-y-3.5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
              Basket
            </p>
            <p
              className={cn(
                "mt-2 font-semibold leading-none tracking-[-0.04em] text-night",
                compact ? "text-[1.6rem]" : "text-[1.9rem]",
              )}
            >
              {totalPrice}
            </p>
            <p
              className={cn(
                "mt-1.5 text-slate",
                compact ? "text-[12px] leading-5" : "text-sm leading-5",
              )}
            >
              {hasSelection
                ? `${totals.count} units • ${totals.lineCount} ${totals.lineCount === 1 ? "item" : "items"}`
                : "Nothing added yet"}
            </p>
          </div>

          <div className="grid gap-2.5">
            <Link
              href={summaryHref}
              aria-disabled={!hasSelection}
              className={cn(
                "w-full",
                hasSelection
                  ? "ink-button"
                  : "ink-button pointer-events-none bg-night/30 shadow-none",
              )}
            >
              Checkout
            </Link>
          </div>
        </div>
      </section>

      {totals.items.length ? (
        <section
          className={cn(
            "rounded-[1.35rem] border border-night/8 bg-white/92 shadow-[0_18px_42px_rgba(29,29,31,0.04)]",
            compact ? "p-3.5" : "p-4.5",
          )}
        >
          <div className="space-y-2.5">
            {totals.items.map((item) => {
              const product = PRODUCTS_BY_ID[item.id];

              return (
                <div
                  key={item.id}
                  className={cn(
                    "rounded-[1.2rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.94))] shadow-[0_12px_30px_rgba(29,29,31,0.05)]",
                    compact ? "p-3" : "p-3.5",
                  )}
                >
                  <div className="grid grid-cols-[88px_minmax(0,1fr)_40px] gap-3">
                    <button
                      type="button"
                      onClick={() => onFocusItem(item.id)}
                      aria-label={`Preview ${item.label}`}
                      className="focus-ring group relative overflow-hidden rounded-[0.95rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.92))] shadow-[0_10px_24px_rgba(29,29,31,0.04)]"
                    >
                      {product ? (
                        <div className="relative aspect-[4/3] h-full w-full">
                          <ProductPreview
                            product={product}
                            alt={item.label}
                            sizes="88px"
                            variant="basket-card"
                          />
                          <span className="pointer-events-none absolute left-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/92 text-slate shadow-[0_6px_16px_rgba(29,29,31,0.08)] transition group-hover:text-night">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 20 20"
                              className="h-3.5 w-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                            >
                              <path d="M4.5 10h11" strokeLinecap="round" />
                              <path
                                d="m11 6.5 4 3.5-4 3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                          <span className="pointer-events-none absolute right-2 top-2 rounded-full border border-white/90 bg-white/94 px-2 py-1 text-[10px] font-semibold tracking-[-0.01em] text-night shadow-[0_6px_16px_rgba(29,29,31,0.08)]">
                            {billingCycle === "monthly"
                              ? formatCyclePrice(item.monthly, "monthly")
                              : formatCyclePrice(item.weekly, "weekly")}
                          </span>
                        </div>
                      ) : null}
                    </button>

                    <div className="min-w-0 space-y-3 py-0.5">
                      <button
                        type="button"
                        onClick={() => onFocusItem(item.id)}
                        className="focus-ring min-w-0 cursor-pointer text-left"
                      >
                        <p className="line-clamp-2 text-[13px] font-semibold leading-5 tracking-[-0.015em] text-night">
                          {item.label}
                        </p>
                      </button>

                      <div className="flex items-center justify-start">
                        <QuantityStepper
                          compact
                          decrementAriaLabel={`Reduce quantity for ${item.label}`}
                          incrementAriaLabel={`Increase quantity for ${item.label}`}
                          onDecrement={() => onSetQuantity(item.id, item.quantity - 1)}
                          onIncrement={() => onSetQuantity(item.id, item.quantity + 1)}
                          valueLabel={item.quantity.toString()}
                          disableDecrement={item.quantity <= item.sceneQuantity}
                        />
                      </div>
                    </div>

                    <div className="pointer-events-none flex flex-col items-end justify-between">
                      <IconActionButton
                        label={
                          item.sceneQuantity
                            ? `Remove ${item.label} from canvas`
                            : `Remove ${item.label} from basket`
                        }
                        onClick={() =>
                          item.sceneQuantity ? onRemoveItem(item.id) : onSetQuantity(item.id, 0)
                        }
                        tone="danger"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 20 20"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        >
                          <path d="M6.5 7.5v7m3.5-7v7m3.5-7v7" strokeLinecap="round" />
                          <path d="M4.5 5.5h11" strokeLinecap="round" />
                          <path
                            d="M8 5.5V4.4c0-.5.4-.9.9-.9h2.2c.5 0 .9.4.9.9v1.1"
                            strokeLinecap="round"
                          />
                        </svg>
                      </IconActionButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <section
        className={cn(
          "rounded-[1.35rem] border border-night/8 bg-white/92 shadow-[0_18px_42px_rgba(29,29,31,0.04)]",
          compact ? "p-3.5" : "p-4.5",
        )}
      >
        <button
          type="button"
          onClick={() => setLibraryOpen((value) => !value)}
          aria-expanded={libraryOpen}
          className="focus-ring flex w-full items-center justify-between gap-4 text-left"
        >
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-night">Library</p>
            <p className="mt-1 text-[11px] leading-5 text-slate">
              {normalizedLibraryQuery
                ? `${visibleLibraryProducts.length} ${visibleLibraryProducts.length === 1 ? "match" : "matches"}`
                : "Search and add"}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-night/10 bg-white/92 text-slate transition",
              libraryOpen && "rotate-180 text-night",
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>

        {libraryOpen ? (
          <div className="mt-4 space-y-3.5">
            <div className="flex items-center gap-2.5 rounded-full border border-night/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] px-3 py-2.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="h-4 w-4 shrink-0 text-slate"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="9" cy="9" r="5.5" />
                <path d="M13.5 13.5 17 17" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={librarySearch}
                onChange={(event) => setLibrarySearch(event.target.value)}
                placeholder="Search any product"
                aria-label="Search product library"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-sm text-night placeholder:text-slate/80 focus:outline-none"
              />
              {librarySearch ? (
                <button
                  type="button"
                  onClick={() => setLibrarySearch("")}
                  className="focus-ring shrink-0 rounded-full px-2.5 py-1.5 text-xs font-medium tracking-[-0.01em] text-slate transition hover:bg-white hover:text-night"
                >
                  Clear
                </button>
              ) : null}
            </div>

            {visibleLibraryProducts.length ? (
              <div className={cn("grid", compact ? "gap-3" : "gap-3")}>
                {visibleLibraryProducts.map((product) => {
                  return (
                    <div
                      key={product.id}
                      className={cn(
                        "rounded-[1.15rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.95))] shadow-[0_10px_24px_rgba(29,29,31,0.05)]",
                        compact ? "p-3" : "p-3.5",
                      )}
                    >
                      <div className="grid grid-cols-[76px_minmax(0,1fr)_auto] items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onFocusItem(product.id)}
                          aria-label={`Preview ${productLabel(product)}`}
                          className="focus-ring group relative overflow-hidden rounded-[0.95rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.92))] shadow-[0_10px_24px_rgba(29,29,31,0.04)]"
                        >
                          <div className="relative aspect-[4/3] h-full w-full">
                            <ProductPreview
                              product={product}
                              alt={productLabel(product)}
                              sizes="76px"
                              variant="basket-card"
                            />
                            <span className="pointer-events-none absolute left-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/92 text-slate shadow-[0_6px_16px_rgba(29,29,31,0.08)] transition group-hover:text-night">
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                className="h-3 w-3"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                              >
                                <path d="M4.5 10h11" strokeLinecap="round" />
                                <path
                                  d="m11 6.5 4 3.5-4 3.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                          </div>
                        </button>

                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onFocusItem(product.id)}
                            className="focus-ring min-w-0 cursor-pointer text-left"
                          >
                            <p className="line-clamp-2 text-[13px] font-semibold leading-5 tracking-[-0.015em] text-night">
                              {productLabel(product)}
                            </p>
                          </button>
                          <p className="mt-1 inline-flex rounded-full border border-night/8 bg-white/88 px-2.5 py-1 text-[10px] font-semibold tracking-[-0.01em] text-night shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
                            {billingCycle === "monthly"
                              ? formatCyclePrice(product.pricing.monthly, "monthly")
                              : formatCyclePrice(product.pricing.weekly, "weekly")}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={`Add ${productLabel(product)} to basket`}
                          onClick={() => onAddStandalone(product.id, 1)}
                          className="focus-ring inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-night/10 bg-white px-3.5 text-[12px] font-semibold tracking-[-0.01em] text-night shadow-[0_10px_22px_rgba(29,29,31,0.04),inset_0_1px_0_rgba(255,255,255,0.75)] transition hover:border-night/18 hover:bg-shell"
                        >
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-night text-white">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 20 20"
                              className="h-3 w-3"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M10 5v10M5 10h10" strokeLinecap="round" />
                            </svg>
                          </span>
                          <span>{compact ? "Add" : "Add to basket"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[1.25rem] border border-dashed border-night/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,247,250,0.94))] px-5 py-8 text-center shadow-[0_14px_30px_rgba(29,29,31,0.04)]">
                <p className="text-sm font-semibold text-night">
                  {normalizedLibraryQuery
                    ? "No matching products"
                    : "Everything available is already in your basket"}
                </p>
                <p className="mt-2 text-sm text-slate">
                  {normalizedLibraryQuery
                    ? "Try a product name, size, or visible tag."
                    : "Manage quantities in the basket or remove an item to browse alternatives here."}
                </p>
                {normalizedLibraryQuery ? (
                  <button
                    type="button"
                    onClick={() => setLibrarySearch("")}
                    className="ghost-button mt-4"
                  >
                    Clear search
                  </button>
                ) : null}
              </div>
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}

function BuilderFutureStrip({
  onRequestFeature,
}: {
  onRequestFeature(featureLabel: string): void;
}) {
  return (
    <section className="rounded-[1rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,247,250,0.94))] px-3 py-2.5 shadow-[0_10px_22px_rgba(29,29,31,0.04)]">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.24em] text-slate">Preview</p>
          <p className="mt-0.5 text-[12px] font-semibold tracking-[-0.015em] text-night">
            See the workspace in context.
          </p>
        </div>

        <div className="no-scrollbar -mx-1 overflow-x-auto">
          <div className="flex min-w-max gap-1.5 px-1">
            <FutureFeatureCard
              title="Preview in room"
              description="Stage the setup in a sample room."
              onClick={() => onRequestFeature("Preview in room")}
              compact
              icon={
                <>
                  <path
                    d="M4.5 15.5V7.8c0-.8.7-1.5 1.5-1.5h8c.8 0 1.5.7 1.5 1.5v7.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path d="M7.5 15.5V11h5v4.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M3.5 15.5h13" strokeLinecap="round" />
                </>
              }
            />
            <FutureFeatureCard
              title="AR visualization"
              description="Place the setup in your own room."
              onClick={() => onRequestFeature("AR visualization")}
              compact
              icon={
                <>
                  <path
                    d="m10 4.8 4.8 2.7v5.2L10 15.4 5.2 12.7V7.5L10 4.8Z"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10 9.8 5.2 7.5M10 9.8l4.8-2.3M10 9.8v5.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}

type FutureFeatureCardProps = {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick(): void;
  compact?: boolean;
};

function FutureFeatureCard({
  title,
  description,
  icon,
  onClick,
  compact = false,
}: FutureFeatureCardProps) {
  return (
    <button
      type="button"
      aria-label={title}
      onClick={onClick}
      className={cn(
        "focus-ring group border border-night/8 bg-white/92 text-left transition duration-200 hover:-translate-y-0.5 hover:border-night/14",
        compact
          ? "min-w-[188px] rounded-full px-2.5 py-2 shadow-[0_8px_18px_rgba(29,29,31,0.04)]"
          : "rounded-[1.2rem] p-3.5 shadow-[0_12px_28px_rgba(29,29,31,0.04)]",
      )}
    >
      {compact ? (
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.92))] text-night shadow-[0_6px_14px_rgba(29,29,31,0.04)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              {icon}
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold tracking-[-0.015em] text-night">
              {title}
            </p>
            <p className="truncate text-[11px] leading-4 text-slate">{description}</p>
          </div>
          <span
            aria-hidden="true"
            className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-night/8 bg-white px-2 text-[10px] font-semibold tracking-[0.04em] text-slate"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Soon
          </span>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[1rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.92))] text-night shadow-[0_8px_18px_rgba(29,29,31,0.04)]">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="h-4.5 w-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                {icon}
              </svg>
            </span>
            <span
              aria-hidden="true"
              className="rounded-full border border-night/8 bg-white px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-slate"
            >
              Under development
            </span>
          </div>
          <p className="mt-3 text-[13px] font-semibold tracking-[-0.015em] text-night">{title}</p>
          <p className="mt-1 text-[12px] leading-5 text-slate">{description}</p>
        </>
      )}
    </button>
  );
}

type QuantityStepperProps = {
  valueLabel: string;
  incrementAriaLabel: string;
  decrementAriaLabel: string;
  onIncrement(): void;
  onDecrement(): void;
  disableDecrement?: boolean;
  compact?: boolean;
};

function QuantityStepper({
  valueLabel,
  incrementAriaLabel,
  decrementAriaLabel,
  onIncrement,
  onDecrement,
  disableDecrement = false,
  compact = false,
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        "rounded-full border border-night/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] shadow-[inset_0_1px_0_rgba(255,255,255,0.78),0_10px_22px_rgba(29,29,31,0.04)]",
        compact ? "p-0.5" : "p-1.5",
      )}
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onDecrement}
          disabled={disableDecrement}
          aria-label={decrementAriaLabel}
          className={cn(
            "focus-ring inline-flex items-center justify-center rounded-full bg-white text-sm font-semibold text-night shadow-[0_4px_12px_rgba(29,29,31,0.06)] transition hover:bg-shell disabled:cursor-not-allowed disabled:opacity-40",
            compact ? "h-8 w-8" : "h-10 w-10",
          )}
        >
          -
        </button>
        <span
          className={cn(
            "min-w-[2.5rem] text-center text-sm font-semibold tabular-nums tracking-[-0.01em] text-night",
            compact ? "px-1" : "px-2.5",
          )}
        >
          {valueLabel}
        </span>
        <button
          type="button"
          onClick={onIncrement}
          aria-label={incrementAriaLabel}
          className={cn(
            "focus-ring inline-flex items-center justify-center rounded-full bg-white text-sm font-semibold text-night shadow-[0_4px_12px_rgba(29,29,31,0.06)] transition hover:bg-shell",
            compact ? "h-8 w-8" : "h-10 w-10",
          )}
        >
          +
        </button>
      </div>
    </div>
  );
}

type IconActionButtonProps = {
  label: string;
  onClick(): void;
  tone?: "default" | "danger";
  children: React.ReactNode;
};

function IconActionButton({ label, onClick, tone = "default", children }: IconActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "focus-ring pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white/92 transition duration-200",
        tone === "danger"
          ? "border-rose-200 text-rose-500 hover:border-rose-300 hover:bg-rose-50"
          : "border-night/10 text-slate hover:border-night/18 hover:bg-white hover:text-night",
      )}
    >
      {children}
    </button>
  );
}

type CatalogPanelProps = {
  activeCategory: CategorySlug;
  activeCategoryMetaLabel: string;
  billingCycle: PricingCycle;
  compact?: boolean;
  focusedProductId: string | null;
  options: ProductItem[];
  selectionIds: string[];
  closeEditor(): void;
  handleProductSelection(product: ProductItem): void;
  clearCategorySelection(): void;
  removeSelectedProduct(productId: string): void;
};

function getSelectionCountByProduct(selectionIds: string[]) {
  return selectionIds.reduce<Record<string, number>>((acc, productId) => {
    acc[productId] = (acc[productId] ?? 0) + 1;
    return acc;
  }, {});
}

type SelectedThumbStripProps = {
  selectionCountByProduct: Record<string, number>;
  onRemove(productId: string): void;
};

function SelectedThumbStrip({ selectionCountByProduct, onRemove }: SelectedThumbStripProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(selectionCountByProduct).map(([productId, count]) => {
        const product = PRODUCTS_BY_ID[productId];

        if (!product) {
          return null;
        }

        return (
          <button
            key={productId}
            type="button"
            onClick={() => onRemove(productId)}
            aria-label={`Remove ${productLabel(product)}`}
            className="focus-ring group relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[0.95rem] border border-night/10 bg-white shadow-[0_8px_18px_rgba(29,29,31,0.05)] transition hover:border-night/18"
          >
            <ProductPreview
              product={product}
              alt={productLabel(product)}
              sizes="44px"
              variant="thumb"
            />
            <span className="pointer-events-none absolute left-1 top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/94 text-slate shadow-[0_2px_8px_rgba(29,29,31,0.08)]">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="h-2.5 w-2.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <path d="M6 6 14 14M14 6l-8 8" strokeLinecap="round" />
              </svg>
            </span>
            <span className="pointer-events-none absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-night px-1 text-[9px] font-semibold leading-none text-white">
              {count}
            </span>
            <span className="pointer-events-none absolute inset-0 bg-night/0 transition group-hover:bg-night/5" />
          </button>
        );
      })}
    </div>
  );
}

function CatalogPanel({
  activeCategory,
  activeCategoryMetaLabel,
  billingCycle,
  compact = false,
  focusedProductId,
  options,
  selectionIds,
  closeEditor,
  handleProductSelection,
  clearCategorySelection,
  removeSelectedProduct,
}: CatalogPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const selectionCountByProduct = getSelectionCountByProduct(selectionIds);
  const selectedProducts = selectionIds
    .map((id) => PRODUCTS_BY_ID[id])
    .filter(Boolean) as ProductItem[];
  const hasSelection = selectedProducts.length > 0;
  const editorTitle = activeCategoryMetaLabel;
  const normalizedQuery = normalizeSearchValue(deferredSearchQuery);

  const visibleOptions = options
    .map((product) => {
      return {
        product,
        selectedCount: selectionCountByProduct[product.id] ?? 0,
        spotlighted: focusedProductId === product.id,
      };
    })
    .filter(({ product }) => matchesCatalogSearch(product, normalizedQuery))
    .sort((left, right) => {
      if (left.spotlighted !== right.spotlighted) {
        return left.spotlighted ? -1 : 1;
      }

      if (Boolean(left.selectedCount) !== Boolean(right.selectedCount)) {
        return left.selectedCount ? -1 : 1;
      }

      return 0;
    });

  return (
    <div className="flex min-h-0 flex-col">
      {compact ? (
        <div className="space-y-3 rounded-[1.35rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.95))] p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.28em] text-slate">
                {activeCategoryMetaLabel}
              </p>
              <h2 className="mt-1.5 text-base font-semibold leading-tight text-night">
                {editorTitle}
              </h2>
            </div>
            {hasSelection ? (
              <IconActionButton
                label={`Clear ${editorTitle}`}
                onClick={clearCategorySelection}
                tone="danger"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M6.5 7.5v7m3.5-7v7m3.5-7v7" strokeLinecap="round" />
                  <path d="M4.5 5.5h11" strokeLinecap="round" />
                  <path d="M8 5.5V4.4c0-.5.4-.9.9-.9h2.2c.5 0 .9.4.9.9v1.1" strokeLinecap="round" />
                </svg>
              </IconActionButton>
            ) : null}
          </div>

          {hasSelection ? (
            <div className="rounded-[1.05rem] border border-white/90 bg-white/90 px-3 py-3">
              <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-slate">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-night/6 text-night">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    {getCategoryIcon(activeCategory)}
                  </svg>
                </span>
                <span>{selectionIds.length} selected</span>
              </div>
              <SelectedThumbStrip
                selectionCountByProduct={selectionCountByProduct}
                onRemove={removeSelectedProduct}
              />
            </div>
          ) : null}
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-[1.35rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.96))] p-4">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.08),transparent_72%)]" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.28em] text-slate">
                {activeCategoryMetaLabel}
              </p>
              <h2 className="mt-2 text-[1.25rem] font-semibold leading-[1] tracking-[-0.03em] text-night">
                {editorTitle}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {hasSelection ? (
                <IconActionButton
                  label={`Clear ${editorTitle}`}
                  onClick={clearCategorySelection}
                  tone="danger"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M6.5 7.5v7m3.5-7v7m3.5-7v7" strokeLinecap="round" />
                    <path d="M4.5 5.5h11" strokeLinecap="round" />
                    <path
                      d="M8 5.5V4.4c0-.5.4-.9.9-.9h2.2c.5 0 .9.4.9.9v1.1"
                      strokeLinecap="round"
                    />
                  </svg>
                </IconActionButton>
              ) : null}
              <button
                type="button"
                onClick={closeEditor}
                className="ink-button min-h-9 px-3.5 text-[12px]"
              >
                Done
              </button>
            </div>
          </div>

          {hasSelection ? (
            <div className="mt-4 rounded-[1.05rem] border border-night/8 bg-white/88 p-3">
              <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-slate">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-night/6 text-night">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    {getCategoryIcon(activeCategory)}
                  </svg>
                </span>
                <span>{selectionIds.length} selected</span>
              </div>
              <SelectedThumbStrip
                selectionCountByProduct={selectionCountByProduct}
                onRemove={removeSelectedProduct}
              />
            </div>
          ) : null}
        </div>
      )}

      <div className="mt-3 rounded-[1.15rem] border border-night/8 bg-white/90 p-3 shadow-[0_12px_28px_rgba(29,29,31,0.04)]">
        <div className="flex items-center gap-2.5 rounded-full border border-night/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] px-3 py-2.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-4 w-4 shrink-0 text-slate"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="9" cy="9" r="5.5" />
            <path d="M13.5 13.5 17 17" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={getCatalogSearchPlaceholder(activeCategory)}
            aria-label={getCatalogSearchLabel(activeCategory)}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-sm text-night placeholder:text-slate/80 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="focus-ring shrink-0 rounded-full px-2.5 py-1.5 text-xs font-medium tracking-[-0.01em] text-slate transition hover:bg-white hover:text-night"
            >
              Clear
            </button>
          ) : null}
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate">
            {normalizedQuery
              ? `${visibleOptions.length} ${visibleOptions.length === 1 ? "match" : "matches"}`
              : `${options.length} ${options.length === 1 ? "option" : "options"}`}
          </p>
        </div>
      </div>

      <div className={cn("mt-3 grid pr-1", compact ? "gap-2.5" : "gap-3")}>
        {visibleOptions.length ? (
          visibleOptions.map(({ product, selectedCount, spotlighted }) => (
            <ProductOptionCard
              key={product.id}
              activeCategory={activeCategory}
              billingCycle={billingCycle}
              compact={compact}
              spotlighted={spotlighted}
              product={product}
              selected={selectedCount > 0}
              selectedCount={selectedCount}
              onClick={() => handleProductSelection(product)}
            />
          ))
        ) : (
          <div className="rounded-[1.6rem] border border-dashed border-night/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,247,250,0.92))] px-5 py-8 text-center shadow-[0_14px_30px_rgba(29,29,31,0.04)]">
            <p className="text-sm font-semibold text-night">No matching products</p>
            <p className="mt-2 text-sm text-slate">
              Try a product name, size, or one of the visible tags instead.
            </p>
            <button type="button" onClick={() => setSearchQuery("")} className="ghost-button mt-4">
              Clear search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

type ProductOptionCardProps = {
  product: ProductItem;
  activeCategory: CategorySlug;
  billingCycle: PricingCycle;
  compact?: boolean;
  spotlighted?: boolean;
  selected: boolean;
  selectedCount?: number;
  onClick(): void;
};

function ProductOptionCard({
  product,
  activeCategory,
  billingCycle,
  compact = false,
  spotlighted = false,
  selected,
  selectedCount = 0,
  onClick,
}: ProductOptionCardProps) {
  const mediaLayout = getOptionMediaLayout(activeCategory, compact);
  const selectionBadge =
    activeCategory === "productivity" || activeCategory === "premium-extras"
      ? selected
        ? "On board"
        : null
      : activeCategory === "monitors" || activeCategory === "lighting"
        ? selectedCount
          ? "On board"
          : null
        : selected
          ? "On board"
          : null;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={getProductActionLabel(product, activeCategory, selected, selectedCount)}
      className={cn(
        "focus-ring rounded-[1.25rem] border text-left transition duration-300",
        compact ? "p-3.5" : "p-4",
        "cursor-pointer hover:-translate-y-0.5",
        spotlighted && !selected && "ring-2 ring-night/10",
        selected
          ? "border-ember/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(242,247,255,0.98))] shadow-[0_16px_34px_rgba(29,29,31,0.08)]"
          : "border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,247,250,0.94))] hover:border-night/16 hover:bg-white/92",
      )}
    >
      <div className={cn("grid gap-3.5", mediaLayout.grid)}>
        <div
          className={cn(
            "relative overflow-hidden rounded-[1rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.92))]",
            mediaLayout.media,
          )}
        >
          <ProductPreview
            product={product}
            alt={productLabel(product)}
            sizes={mediaLayout.size}
            variant="option-card"
            padding={mediaLayout.mediaPadding}
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-night/8 bg-white/88 text-slate">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  {getCategoryIcon(activeCategory)}
                </svg>
              </div>
              <p
                className={cn(
                  "font-semibold leading-tight tracking-[-0.02em] text-night",
                  compact ? "text-[14px]" : "text-[15px]",
                )}
              >
                {product.name}
              </p>
              {product.variantLabel ? (
                <p className="mt-1 truncate text-[11px] leading-5 text-slate">
                  {product.variantLabel}
                </p>
              ) : null}
            </div>
            <div className="shrink-0 text-right">
              {selectionBadge ? (
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-ember/10 px-1.5 text-ember">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="m5 10 3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              ) : null}
              <p
                className={cn(
                  "text-[12px] font-semibold tracking-[-0.01em] text-night",
                  selectionBadge ? "mt-2" : "mt-1",
                )}
              >
                {formatCyclePrice(getProductPrice(product, billingCycle), billingCycle)}
              </p>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {product.tags.slice(0, 1).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-night/10 bg-white/88 px-2 py-1 text-[10px] text-slate"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}

type MobileBottomBarProps = {
  total: number;
  billingCycle: PricingCycle;
  hasSelection: boolean;
  summaryHref: string;
  onOpenCheckout(): void;
};

function MobileBottomBar({
  total,
  billingCycle,
  hasSelection,
  summaryHref,
  onOpenCheckout,
}: MobileBottomBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-night/10 bg-white/96 px-4 py-3.5 shadow-[0_-16px_42px_rgba(19,33,44,0.12)] backdrop-blur-xl xl:hidden">
      <div className="mx-auto flex max-w-[1500px] items-center gap-3">
        <button
          type="button"
          onClick={onOpenCheckout}
          className="focus-ring flex min-w-0 flex-1 flex-col rounded-[1.35rem] border border-night/10 bg-pearl/90 px-4 py-3.5 text-left"
        >
          <span className="text-[10px] uppercase tracking-[0.28em] text-slate">Basket</span>
          <span className="mt-1 truncate text-lg font-semibold text-night">
            {billingCycle === "monthly"
              ? formatCyclePrice(total, "monthly")
              : formatCyclePrice(total, "weekly")}
          </span>
        </button>
        <Link
          href={summaryHref}
          aria-disabled={!hasSelection}
          className={cn(
            hasSelection
              ? "ink-button shrink-0"
              : "ink-button pointer-events-none shrink-0 bg-night/30 shadow-none",
          )}
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}

function FutureFeatureToast({ message }: { message: string }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[5.6rem] z-[60] flex justify-center xl:inset-x-auto xl:right-6 xl:bottom-6"
    >
      <div
        role="status"
        className="max-w-[min(92vw,380px)] rounded-full border border-night/10 bg-[rgba(29,29,31,0.94)] px-4 py-2.5 text-[12px] font-medium tracking-[-0.01em] text-white shadow-[0_18px_34px_rgba(29,29,31,0.24)] backdrop-blur-xl"
      >
        {message}
      </div>
    </div>
  );
}

type MobileSheetProps = {
  title: string;
  children: React.ReactNode;
  onClose(): void;
};

function MobileSheet({ title, children, onClose }: MobileSheetProps) {
  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-50 xl:hidden">
      <button
        type="button"
        aria-label="Close overlay"
        onClick={onClose}
        className="absolute inset-0 z-0 bg-night/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-x-0 bottom-0 z-10 flex h-[88vh] flex-col rounded-t-[2rem] border border-white/70 bg-shell px-4 pb-7 pt-4 shadow-panel"
      >
        <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-night/15" />
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="display-font text-3xl font-semibold text-night">{title}</h2>
          <button type="button" onClick={onClose} className="ghost-button px-4">
            Close
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
