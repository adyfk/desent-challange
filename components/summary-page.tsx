"use client";

import Link from "next/link";

import { ProductPreview } from "@/components/product-preview";
import { HydrationPanel, StatePanel } from "@/components/route-state";
import { PRODUCTS_BY_ID } from "@/lib/catalog";
import {
  type BasketLineItem,
  formatCyclePrice,
  formatUsd,
  getBasketTotals,
  type PricingCycle,
} from "@/lib/pricing";
import { useWorkspace } from "@/lib/store";
import type { ProductItem, WorkspaceSelection } from "@/lib/types";
import { cn } from "@/lib/utils";

const FINAL_HANDOFF_URL = "https://my.monis.rent";

const CATEGORY_COPY: Record<ProductItem["category"], string> = {
  desks: "Desk",
  chairs: "Chair",
  monitors: "Display",
  lighting: "Lighting",
  productivity: "Accessory",
  "premium-extras": "Premium",
};

type SummaryPageProps = {
  initialCycle: PricingCycle;
};

function productLabel(product?: ProductItem) {
  if (!product) {
    return "";
  }

  return product.variantLabel ? `${product.name} - ${product.variantLabel}` : product.name;
}

function productShortLabel(product?: ProductItem) {
  if (!product) {
    return "";
  }

  return product.variantLabel ?? product.name;
}

function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function getCycleHref(cycle: PricingCycle) {
  return `/summary?cycle=${cycle}`;
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.1rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] px-4 py-3 shadow-[0_10px_24px_rgba(29,29,31,0.04)]">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate">{label}</p>
      <p className="mt-2 text-lg font-semibold tracking-[-0.025em] text-night">{value}</p>
    </div>
  );
}

function SnapshotSlotCard({
  label,
  product,
  wide = false,
}: {
  label: string;
  product?: ProductItem;
  wide?: boolean;
}) {
  return (
    <article className="rounded-[1.5rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.95))] shadow-[0_16px_34px_rgba(29,29,31,0.05)]">
      <div className="flex h-full flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
              {label}
            </p>
            <p className="mt-2 truncate text-[14px] font-semibold tracking-[-0.015em] text-night">
              {product ? productLabel(product) : `No ${label.toLowerCase()} selected`}
            </p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]",
              product ? "bg-emerald-50 text-emerald-700" : "bg-night/6 text-slate",
            )}
          >
            {product ? "Included" : "Open"}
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
            <div className="flex h-full items-center justify-center px-5 text-center">
              <p className="text-[12px] leading-5 text-slate">
                Continue editing to place this on the setup.
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function SnapshotCollectionCard({
  label,
  emptyLabel,
  items,
  compact = false,
}: {
  label: string;
  emptyLabel: string;
  items: ProductItem[];
  compact?: boolean;
}) {
  const tileWidth = compact ? "min-w-[112px]" : "min-w-[126px]";
  const tileRatio = compact ? "aspect-[4/3]" : "aspect-[5/4]";
  const imageSizes = compact ? "112px" : "126px";

  return (
    <article className="rounded-[1.5rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.95))] shadow-[0_16px_34px_rgba(29,29,31,0.05)]">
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
              items.length ? "bg-emerald-50 text-emerald-700" : "bg-night/6 text-slate",
            )}
          >
            {items.length ? pluralize(items.length, "item") : "Optional"}
          </span>
        </div>

        <div
          className={cn(
            "mt-5 flex flex-1 flex-col justify-between rounded-[1.5rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(245,246,250,0.92))] p-4",
            compact ? "min-h-[128px]" : "min-h-[144px]",
          )}
        >
          {items.length ? (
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
                      />
                    </div>
                    <div className="border-t border-night/6 px-2.5 py-2">
                      <p className="line-clamp-1 text-[10px] font-medium leading-4 text-night">
                        {productShortLabel(item)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center rounded-[1.2rem] border border-dashed border-night/12 bg-white/70 px-4 text-center">
              <p className="text-[12px] leading-5 text-slate">{emptyLabel}</p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function WorkspaceSnapshot({ selection }: { selection: WorkspaceSelection }) {
  const desk = selection.deskId ? PRODUCTS_BY_ID[selection.deskId] : undefined;
  const chair = selection.chairId ? PRODUCTS_BY_ID[selection.chairId] : undefined;
  const monitorItems = selection.monitorIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const lightingItems = selection.lightingIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);
  const productivityItems = selection.productivityIds
    .map((id) => PRODUCTS_BY_ID[id])
    .filter(Boolean);
  const premiumItems = selection.premiumIds.map((id) => PRODUCTS_BY_ID[id]).filter(Boolean);

  return (
    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-12 xl:gap-4">
      <div className="col-span-2 xl:col-span-9">
        <SnapshotCollectionCard
          emptyLabel="Add one or more displays"
          items={monitorItems}
          label="Displays"
        />
      </div>
      <div className="col-span-2 xl:col-span-3">
        <SnapshotCollectionCard
          compact
          emptyLabel="Add task or ambient lighting"
          items={lightingItems}
          label="Lighting"
        />
      </div>
      <div className="col-span-2 xl:col-span-12">
        <SnapshotSlotCard label="Desk" product={desk} wide />
      </div>
      <div className="col-span-1 xl:col-span-4">
        <SnapshotSlotCard label="Chair" product={chair} />
      </div>
      <div className="col-span-2 xl:col-span-5">
        <SnapshotCollectionCard
          emptyLabel="Add desk tools as needed"
          items={productivityItems}
          label="Accessories"
        />
      </div>
      <div className="col-span-2 xl:col-span-3">
        <SnapshotCollectionCard
          compact
          emptyLabel="Add premium extras if needed"
          items={premiumItems}
          label="Premium"
        />
      </div>
    </div>
  );
}

function SummaryLineSection({
  title,
  body,
  cycle,
  items,
}: {
  title: string;
  body: string;
  cycle: PricingCycle;
  items: BasketLineItem[];
}) {
  return (
    <section className="section-card p-4 sm:p-5">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
            {title}
          </p>
          <p className="mt-1 text-sm leading-6 text-slate">{body}</p>
        </div>
        <span className="rounded-full border border-night/8 bg-white/88 px-3 py-1.5 text-xs font-medium text-slate">
          {pluralize(items.length, "line item")}
        </span>
      </div>

      <div className="mt-4 grid gap-3">
        {items.map((item) => {
          const product = PRODUCTS_BY_ID[item.id];

          if (!product) {
            return null;
          }

          return (
            <article
              key={`${title}-${item.id}`}
              className="rounded-[1.35rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,247,250,0.94))] p-3.5 shadow-[0_12px_28px_rgba(29,29,31,0.05)]"
            >
              <div className="grid gap-3 sm:grid-cols-[108px_minmax(0,1fr)_auto] sm:items-center">
                <div className="relative overflow-hidden rounded-[1rem] border border-white/90 bg-white shadow-[0_10px_24px_rgba(29,29,31,0.04)]">
                  <div className="relative aspect-[4/3]">
                    <ProductPreview
                      product={product}
                      alt={item.label}
                      sizes="108px"
                      variant="basket-card"
                    />
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-semibold tracking-[-0.015em] text-night">
                      {item.label}
                    </p>
                    <span className="rounded-full border border-night/8 bg-white/88 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate">
                      {CATEGORY_COPY[item.category]}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full border border-night/8 bg-white/88 px-2.5 py-1 text-[11px] font-medium text-night">
                      Qty {item.quantity}
                    </span>
                    {item.sceneQuantity ? (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                        Board {item.sceneQuantity}
                      </span>
                    ) : null}
                    {item.extraQuantity ? (
                      <span className="rounded-full border border-night/8 bg-night/4 px-2.5 py-1 text-[11px] font-medium text-slate">
                        Extra {item.extraQuantity}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px] text-slate">
                    <span>
                      Unit{" "}
                      {cycle === "monthly"
                        ? formatCyclePrice(item.unitMonthly, "monthly")
                        : formatCyclePrice(item.unitWeekly, "weekly")}
                    </span>
                    <a
                      href={product.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-night underline decoration-night/20 underline-offset-4 transition hover:decoration-night"
                    >
                      View product
                    </a>
                  </div>
                </div>

                <div className="sm:text-right">
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-slate">
                    Line total
                  </p>
                  <p className="mt-2 text-[18px] font-semibold tracking-[-0.03em] text-night">
                    {cycle === "monthly"
                      ? formatCyclePrice(item.monthly, "monthly")
                      : formatCyclePrice(item.weekly, "weekly")}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function NextStep({ title, body, icon }: { title: string; body: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-[1.2rem] border border-night/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] p-3.5 shadow-[0_10px_24px_rgba(29,29,31,0.04)]">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-night/8 bg-white text-night shadow-[0_8px_18px_rgba(29,29,31,0.04)]">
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
      <div>
        <p className="text-sm font-semibold tracking-[-0.015em] text-night">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate">{body}</p>
      </div>
    </div>
  );
}

export function SummaryPage({ initialCycle }: SummaryPageProps) {
  const { hydrated, state } = useWorkspace();

  if (!hydrated) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[1500px] items-center px-4 py-6 sm:px-6 lg:px-8">
        <HydrationPanel />
      </main>
    );
  }

  const cycle: PricingCycle = initialCycle === "weekly" ? "weekly" : "monthly";
  const totals = getBasketTotals(state.selection, state.basketQuantities);

  if (!totals.items.length) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[1500px] items-center px-4 py-6 sm:px-6 lg:px-8">
        <StatePanel
          title="Nothing to review yet"
          body="Add at least one Monis item on the board or into the basket before opening the rental review."
          href="/"
          cta="Back to builder"
        />
      </main>
    );
  }

  const currentTotal =
    cycle === "monthly"
      ? formatCyclePrice(totals.monthly, "monthly")
      : formatCyclePrice(totals.weekly, "weekly");
  const alternateTotal =
    cycle === "monthly"
      ? formatCyclePrice(totals.weekly, "weekly")
      : formatCyclePrice(totals.monthly, "monthly");
  const sceneItems = totals.items.filter((item) => item.sceneQuantity > 0);
  const extraItems = totals.items.filter((item) => item.extraQuantity > 0);
  const boardCount = sceneItems.reduce((sum, item) => sum + item.sceneQuantity, 0);
  const extraCount = extraItems.reduce((sum, item) => sum + item.extraQuantity, 0);
  const recommendationLabel = state.recommendation?.name ?? "Custom workspace";
  const recommendationBody = state.recommendation
    ? state.recommendation.editorialSummary
    : "A modular Monis setup assembled directly in the builder, ready for final rental review.";

  return (
    <main className="min-h-screen bg-shell px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 pb-8 sm:pb-10">
        <header className="section-card p-5 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <span className="soft-pill">Checkout review</span>
              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-night sm:text-[2.6rem]">
                Review your Monis setup before rent.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate sm:text-[15px]">
                {recommendationBody}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-night/8 bg-white/92 px-3 py-1.5 text-xs font-medium text-slate">
                  {pluralize(totals.lineCount, "line item")}
                </span>
                <span className="rounded-full border border-night/8 bg-white/92 px-3 py-1.5 text-xs font-medium text-slate">
                  {pluralize(boardCount, "board item")}
                </span>
                {extraCount ? (
                  <span className="rounded-full border border-night/8 bg-white/92 px-3 py-1.5 text-xs font-medium text-slate">
                    {pluralize(extraCount, "extra unit")}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="rounded-full border border-night/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(245,246,250,0.94))] p-1.5 text-xs text-night shadow-[0_10px_24px_rgba(29,29,31,0.05)]">
                {(["monthly", "weekly"] as const).map((option) => (
                  <Link
                    key={option}
                    href={getCycleHref(option)}
                    className={cn(
                      "focus-ring inline-flex rounded-full px-3.5 py-2 font-medium tracking-[-0.01em] transition",
                      cycle === option ? "bg-night text-white" : "text-slate",
                    )}
                  >
                    {option === "monthly" ? "Monthly" : "Weekly"}
                  </Link>
                ))}
              </div>
              <Link href="/" className="ghost-button">
                Continue editing
              </Link>
              <a href={FINAL_HANDOFF_URL} target="_blank" rel="noreferrer" className="ink-button">
                Rent on Monis
              </a>
            </div>
          </div>
        </header>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="space-y-5">
            <section className="section-card p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
                    Workspace snapshot
                  </p>
                  <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-night">
                    {recommendationLabel}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-slate">
                    A static rental snapshot of what is currently placed on the builder board.
                  </p>
                </div>
                <Link href="/" className="ghost-button">
                  Edit the board
                </Link>
              </div>
              <div className="mt-4">
                <WorkspaceSnapshot selection={state.selection} />
              </div>
            </section>

            {sceneItems.length ? (
              <SummaryLineSection
                title="On the workspace"
                body="These pieces are currently placed on the live builder board."
                cycle={cycle}
                items={sceneItems}
              />
            ) : null}

            {extraItems.length ? (
              <SummaryLineSection
                title="Extra quantities"
                body="These units were added for checkout beyond what appears on the board."
                cycle={cycle}
                items={extraItems}
              />
            ) : null}
          </section>

          <aside className="space-y-5">
            <section className="section-card p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
                Rental quote
              </p>
              <p className="mt-3 text-[2.4rem] font-semibold leading-none tracking-[-0.05em] text-night">
                {currentTotal}
              </p>
              <p className="mt-2 text-sm text-slate">
                Alternate view: <span className="font-medium text-night">{alternateTotal}</span>
              </p>

              <div className="mt-5 grid gap-2.5">
                <SummaryStat label="Items" value={pluralize(totals.count, "unit")} />
                <SummaryStat label="Lines" value={pluralize(totals.lineCount, "product")} />
                <SummaryStat
                  label="Total value"
                  value={formatUsd(cycle === "monthly" ? totals.monthly : totals.weekly)}
                />
              </div>

              <div className="mt-5 grid gap-2.5">
                <a
                  href={FINAL_HANDOFF_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="ink-button w-full"
                >
                  Continue to Monis
                </a>
                <Link href="/" className="ghost-button w-full">
                  Back to builder
                </Link>
              </div>

              <p className="mt-4 text-[12px] leading-6 text-slate">
                The final Monis handoff is where account details, rental terms, and delivery timing
                are confirmed.
              </p>
            </section>

            <section className="section-card p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
                Final handoff
              </p>
              <div className="mt-4 space-y-3">
                <NextStep
                  title="Confirm the rental setup"
                  body="Use this page to sanity-check the exact desk, chair, displays, and add-ons before leaving the builder."
                  icon={
                    <path d="M5 10.5 8.3 14 15 7.3" strokeLinecap="round" strokeLinejoin="round" />
                  }
                />
                <NextStep
                  title="Continue on Monis"
                  body="The rent flow continues on Monis for account details, delivery coordination, and final checkout."
                  icon={
                    <>
                      <path d="M4.5 10h11" strokeLinecap="round" />
                      <path d="m11 6.5 4 3.5-4 3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </>
                  }
                />
                <NextStep
                  title="Keep editing if needed"
                  body="Nothing is locked here. If anything feels off, jump back to the builder and adjust the setup live."
                  icon={
                    <>
                      <path d="M6 14.5V17h2.5L15.7 9.8l-2.5-2.5L6 14.5Z" strokeLinejoin="round" />
                      <path d="m11.8 6 2.3 2.3" strokeLinecap="round" />
                    </>
                  }
                />
              </div>
            </section>

            {state.recommendation ? (
              <section className="section-card p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate">
                  Autofill origin
                </p>
                <h2 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-night">
                  {state.recommendation.name}
                </h2>
                <p className="mt-2 text-sm font-medium text-night">
                  {state.recommendation.headline}
                </p>
                <p className="mt-3 text-sm leading-7 text-slate">
                  {state.recommendation.editorialSummary}
                </p>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
    </main>
  );
}
