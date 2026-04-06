import { ProductPreview } from "@/components/product-preview";
import { PRODUCTS_BY_ID } from "@/lib/catalog";
import type { CategorySlug, ProductItem, WorkspaceSelection } from "@/lib/types";
import { cn } from "@/lib/utils";

type WorkspaceStageProps = {
  selection: WorkspaceSelection;
  editorOpen?: boolean;
  highlightCategory?: CategorySlug;
  compact?: boolean;
  onHotspotSelect?(category: CategorySlug): void;
};

function productLabel(product?: ProductItem) {
  if (!product) {
    return "";
  }

  return product.variantLabel ? `${product.name} - ${product.variantLabel}` : product.name;
}

function stageSummary(product?: ProductItem) {
  if (!product) {
    return "";
  }

  return product.variantLabel ?? product.name;
}

function getActivePartLabel(highlightCategory?: CategorySlug) {
  if (!highlightCategory) {
    return "Board overview";
  }

  if (highlightCategory === "desks") return "Editing desk slot";
  if (highlightCategory === "chairs") return "Editing chair slot";
  if (highlightCategory === "lighting") return "Editing lighting cluster";
  if (highlightCategory === "productivity") return "Editing accessories tray";
  if (highlightCategory === "premium-extras") return "Editing premium tray";
  return "Editing display cluster";
}

function getCoreSelectionCount(selection: WorkspaceSelection) {
  return [
    selection.deskId,
    selection.chairId,
    selection.monitorIds.length ? "monitors" : null,
    selection.lightingIds.length ? "lighting" : null,
  ].filter(Boolean).length;
}

function getStageActionLabel(label: string) {
  return label === "Accessories" || label === "Premium" ? `Open ${label}` : `Swap ${label}`;
}

function getBoardMetricIcon(kind: "core" | "displays" | "lighting" | "accessories" | "premium") {
  if (kind === "core") {
    return (
      <path
        d="M4.5 10h11m-7.5 4h4m-2-8v8m5.5-3.5V6.7c0-.7-.6-1.2-1.2-1.2H5.7c-.7 0-1.2.5-1.2 1.2v3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  if (kind === "displays") {
    return (
      <>
        <rect x="4.5" y="5.5" width="11" height="7.5" rx="1.5" />
        <path d="M8.5 16h3m-1.5-3v3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }

  if (kind === "lighting") {
    return (
      <>
        <path d="M10 4.5v6m0 0 3 2M10 10.5l-3 2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7.5 16h5" strokeLinecap="round" />
      </>
    );
  }

  if (kind === "accessories") {
    return (
      <>
        <rect x="4.5" y="7" width="6.5" height="5.5" rx="1.2" />
        <path d="M13.5 8.5H16m-2.5 3H16" strokeLinecap="round" />
      </>
    );
  }

  return (
    <>
      <path d="M6 10h8M6 6.5h8M6 13.5h8" strokeLinecap="round" />
      <circle cx="4.5" cy="10" r=".5" fill="currentColor" stroke="none" />
    </>
  );
}

export function WorkspaceStage({
  selection,
  editorOpen = false,
  highlightCategory,
  compact = false,
  onHotspotSelect,
}: WorkspaceStageProps) {
  const desk = selection.deskId ? PRODUCTS_BY_ID[selection.deskId] : undefined;
  const chair = selection.chairId ? PRODUCTS_BY_ID[selection.chairId] : undefined;
  const monitorItems = selection.monitorIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const lightingItems = selection.lightingIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const productivityItems = selection.productivityIds
    .map((id) => PRODUCTS_BY_ID[id])
    .filter(Boolean);
  const premiumItems = selection.premiumIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const coreSelectionCount = getCoreSelectionCount(selection);

  return (
    <section className="relative min-w-0 overflow-hidden xl:h-full">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_12%,rgba(0,113,227,0.08),transparent_22%),radial-gradient(circle_at_88%_14%,rgba(110,110,115,0.12),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(243,244,248,0.97))]" />
      <div className="pointer-events-none absolute inset-x-6 top-6 h-24 rounded-full bg-white/80 blur-3xl" />

      <div className="relative xl:h-full">
        <div
          className={cn(
            "relative isolate overflow-hidden border-white/75 bg-[linear-gradient(180deg,rgba(246,247,250,0.72),rgba(255,255,255,0.94))]",
            compact
              ? "rounded-[2rem] border"
              : "border-y sm:h-[80vh] xl:h-full xl:min-h-0 xl:rounded-none xl:border-x-0",
          )}
        >
          <div
            className={cn("flex h-full flex-col gap-4 p-4 sm:p-5 xl:p-6", compact && "gap-3 p-4")}
          >
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.94))] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-slate shadow-card">
                  Board
                </span>
                <span className="rounded-full border border-night/8 bg-white/88 px-3 py-1.5 text-[11px] font-medium text-slate shadow-[0_10px_24px_rgba(29,29,31,0.04)]">
                  {getActivePartLabel(highlightCategory)}
                </span>
              </div>

              <div
                className={cn(
                  "flex flex-wrap items-center gap-2",
                  editorOpen && !compact && "opacity-55",
                )}
              >
                <BoardMetric count={`${coreSelectionCount}/4`} label="Core" kind="core" />
                <BoardMetric count={selection.monitorIds.length} label="Displays" kind="displays" />
                <BoardMetric
                  count={selection.lightingIds.length}
                  label="Lighting"
                  kind="lighting"
                />
                <BoardMetric
                  count={selection.productivityIds.length}
                  label="Accessories"
                  kind="accessories"
                />
                <BoardMetric count={selection.premiumIds.length} label="Premium" kind="premium" />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-12 xl:gap-4">
                <CollectionSlotCard
                  active={highlightCategory === "monitors"}
                  actionLabel="Open Displays"
                  className="col-span-2 xl:col-span-9"
                  emptyLabel="Add one or more displays"
                  items={monitorItems}
                  label="Displays"
                  onClick={onHotspotSelect ? () => onHotspotSelect("monitors") : undefined}
                  summary="Single, dual, or multi-screen cluster"
                  tone="hero"
                />

                <CollectionSlotCard
                  active={highlightCategory === "lighting"}
                  actionLabel="Open Lighting"
                  className="col-span-2 xl:col-span-3"
                  emptyLabel="Add task or ambient lighting"
                  items={lightingItems}
                  label="Lighting"
                  onClick={onHotspotSelect ? () => onHotspotSelect("lighting") : undefined}
                  summary="Task light, ambient glow, or both"
                  tone="compact"
                />

                <BoardSlotCard
                  active={highlightCategory === "desks"}
                  actionLabel={getStageActionLabel("Desk")}
                  className="col-span-2 xl:col-span-12"
                  emptyLabel="Choose a desk"
                  label="Desk"
                  onClick={onHotspotSelect ? () => onHotspotSelect("desks") : undefined}
                  product={desk}
                  summary="Core footprint for the setup"
                  wide
                />

                <BoardSlotCard
                  active={highlightCategory === "chairs"}
                  actionLabel={getStageActionLabel("Chair")}
                  className="col-span-1 xl:col-span-4"
                  emptyLabel="Choose a chair"
                  label="Chair"
                  onClick={onHotspotSelect ? () => onHotspotSelect("chairs") : undefined}
                  product={chair}
                  summary="Core seating slot"
                />

                <CollectionSlotCard
                  active={highlightCategory === "productivity"}
                  actionLabel={getStageActionLabel("Accessories")}
                  className="col-span-2 xl:col-span-5"
                  emptyLabel="Add desk tools as needed"
                  items={productivityItems}
                  label="Accessories"
                  onClick={onHotspotSelect ? () => onHotspotSelect("productivity") : undefined}
                  summary="Desk tools with visible picks"
                  tone="standard"
                />

                <CollectionSlotCard
                  active={highlightCategory === "premium-extras"}
                  actionLabel={getStageActionLabel("Premium")}
                  className="col-span-2 xl:col-span-3"
                  emptyLabel="Add premium extras if needed"
                  items={premiumItems}
                  label="Premium"
                  onClick={onHotspotSelect ? () => onHotspotSelect("premium-extras") : undefined}
                  summary="Connectivity and add-ons"
                  tone="compact"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function BoardMetric({
  kind,
  label,
  count,
}: {
  kind: "core" | "displays" | "lighting" | "accessories" | "premium";
  label: string;
  count: string | number;
}) {
  return (
    <div
      role="img"
      title={`${label}: ${count}`}
      aria-label={`${label}: ${count}`}
      data-tooltip={`${label}: ${count}`}
      className="tooltip-anchor inline-flex items-center gap-2 rounded-full border border-night/8 bg-white/88 px-3 py-1.5 text-[11px] font-medium text-slate shadow-[0_10px_24px_rgba(29,29,31,0.04)]"
    >
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-night/6 text-night">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="h-4.5 w-4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          {getBoardMetricIcon(kind)}
        </svg>
      </span>
      <span className="tabular-nums text-[12px] font-semibold text-night">{count}</span>
    </div>
  );
}

type BoardSlotCardProps = {
  label: string;
  summary: string;
  emptyLabel: string;
  actionLabel: string;
  className?: string;
  product?: ProductItem;
  active?: boolean;
  wide?: boolean;
  onClick?(): void;
};

function BoardSlotCard({
  label,
  emptyLabel,
  actionLabel,
  className,
  product,
  active = false,
  wide = false,
  onClick,
}: BoardSlotCardProps) {
  return (
    <button
      type="button"
      aria-label={actionLabel}
      onClick={onClick}
      className={cn(
        "focus-ring group rounded-[1.5rem] border text-left transition duration-200 hover:-translate-y-0.5",
        active
          ? "border-ember/25 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(241,247,255,0.98))] shadow-[0_22px_48px_rgba(29,29,31,0.09)]"
          : "border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.95))] shadow-[0_16px_34px_rgba(29,29,31,0.05)] hover:border-night/14",
        className,
      )}
    >
      <div className="flex h-full flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
              {label}
            </p>
            <p className="mt-2 truncate text-[14px] font-semibold tracking-[-0.015em] text-night">
              {product ? productLabel(product) : emptyLabel}
            </p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]",
              product ? "bg-ember/10 text-ember" : "bg-night/6 text-slate",
            )}
          >
            {product ? "Ready" : "Empty"}
          </span>
        </div>

        <div
          className={cn(
            "mt-4 overflow-hidden rounded-[1.25rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(245,246,250,0.92))]",
            wide
              ? "aspect-[5/2] min-h-[132px] sm:min-h-[156px]"
              : "aspect-[4/3] min-h-[138px] sm:min-h-[154px]",
          )}
        >
          {product ? (
            <div className="relative h-full w-full">
              <div className="pointer-events-none absolute inset-x-[15%] bottom-[10%] h-[12%] rounded-full bg-night/10 blur-2xl" />
              <ProductPreview
                product={product}
                alt={productLabel(product)}
                sizes={wide ? "(max-width: 1280px) 100vw, 58vw" : "(max-width: 1280px) 50vw, 24vw"}
                variant={wide ? "board-wide" : "board-card"}
              />
            </div>
          ) : (
            <EmptyPreview label={label} />
          )}
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[-0.01em] text-night/70 transition group-hover:text-night">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="M4.5 10h11" strokeLinecap="round" />
              <path d="m11 6.5 4 3.5-4 3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Open
          </span>
        </div>
      </div>
    </button>
  );
}

type CollectionSlotCardProps = {
  label: string;
  summary: string;
  emptyLabel: string;
  actionLabel: string;
  className?: string;
  items: ProductItem[];
  active?: boolean;
  tone?: "hero" | "standard" | "compact";
  onClick?(): void;
};

function CollectionSlotCard({
  label,
  emptyLabel,
  actionLabel,
  className,
  items,
  active = false,
  tone = "standard",
  onClick,
}: CollectionSlotCardProps) {
  return (
    <button
      type="button"
      aria-label={actionLabel}
      onClick={onClick}
      className={cn(
        "focus-ring group rounded-[1.5rem] border text-left transition duration-200 hover:-translate-y-0.5",
        active
          ? "border-ember/25 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(241,247,255,0.98))] shadow-[0_22px_48px_rgba(29,29,31,0.09)]"
          : "border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.95))] shadow-[0_16px_34px_rgba(29,29,31,0.05)] hover:border-night/14",
        className,
      )}
    >
      <div className="flex h-full flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
              {label}
            </p>
            <p className="mt-2 truncate text-[14px] font-semibold tracking-[-0.015em] text-night">
              {items.length ? `${items.length} selected` : emptyLabel}
            </p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]",
              items.length ? "bg-ember/10 text-ember" : "bg-night/6 text-slate",
            )}
          >
            {items.length ? `${items.length} item${items.length === 1 ? "" : "s"}` : "Optional"}
          </span>
        </div>

        <div
          className={cn(
            "mt-5 flex flex-1 flex-col justify-between rounded-[1.5rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(245,246,250,0.92))] p-4",
            tone === "hero"
              ? "min-h-[168px]"
              : tone === "compact"
                ? "min-h-[128px]"
                : "min-h-[144px]",
          )}
        >
          {items.length ? (
            <CollectionPreviewRail items={items} tone={tone} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-night/12 bg-white/70 px-4 text-center">
              <div className="rounded-full border border-night/10 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate">
                Ready
              </div>
              <p className="mt-3.5 text-[13px] leading-6 text-slate">{emptyLabel}</p>
            </div>
          )}
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[-0.01em] text-night/70 transition group-hover:text-night">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="M4.5 10h11" strokeLinecap="round" />
              <path d="m11 6.5 4 3.5-4 3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Open
          </span>
        </div>
      </div>
    </button>
  );
}

function CollectionPreviewRail({
  items,
  tone,
}: {
  items: ProductItem[];
  tone: "hero" | "standard" | "compact";
}) {
  const tileWidth =
    tone === "hero" ? "min-w-[160px]" : tone === "compact" ? "min-w-[112px]" : "min-w-[126px]";
  const tileRatio =
    tone === "hero" ? "aspect-[16/10]" : tone === "compact" ? "aspect-[4/3]" : "aspect-[5/4]";
  const imageSizes =
    tone === "hero" ? "(max-width: 1280px) 44vw, 160px" : tone === "compact" ? "112px" : "126px";

  return (
    <div className="-mx-1">
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-1">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "snap-start overflow-hidden rounded-[1.1rem] border border-white/90 bg-white shadow-[0_10px_20px_rgba(29,29,31,0.04)]",
              tileWidth,
            )}
          >
            <div className={cn("relative", tileRatio)}>
              <ProductPreview
                product={item}
                alt={productLabel(item)}
                sizes={imageSizes}
                variant="collection-tile"
                className={cn(tone === "hero" ? "bg-white" : undefined)}
              />
            </div>
            <div className="border-t border-night/6 px-2.5 py-2">
              <p className="line-clamp-1 text-[10px] font-medium leading-4 text-night">
                {stageSummary(item)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyPreview({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 text-center">
      <div className="flex items-center justify-center rounded-[1.25rem] border border-dashed border-night/14 bg-white/80 px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-6 w-6 text-slate"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <rect x="4.5" y="6.5" width="15" height="11" rx="2" />
          <path d="M9 19h6" strokeLinecap="round" />
        </svg>
      </div>
      <p className="mt-3 text-[12px] font-medium uppercase tracking-[0.2em] text-slate">{label}</p>
      <p className="mt-2 text-[12px] leading-5 text-slate">Select a product to fill this slot.</p>
    </div>
  );
}
