import { PRODUCTS_BY_ID } from "@/lib/catalog";
import type { BasketQuantities, ProductItem, WorkspaceSelection } from "@/lib/types";

export type PricingCycle = "monthly" | "weekly";

export type SelectionLineItem = {
  id: string;
  category: ProductItem["category"];
  label: string;
  monthly: number;
  weekly: number;
  sourceUrl: string;
};

export type SelectionTotals = {
  currency: "USD";
  count: number;
  monthly: number;
  weekly: number;
  items: SelectionLineItem[];
};

export type BasketLineItem = SelectionLineItem & {
  quantity: number;
  sceneQuantity: number;
  extraQuantity: number;
  source: "canvas" | "standalone" | "canvas+standalone";
  unitMonthly: number;
  unitWeekly: number;
};

export type BasketTotals = {
  currency: "USD";
  count: number;
  lineCount: number;
  monthly: number;
  weekly: number;
  items: BasketLineItem[];
};

function productLabel(product: ProductItem) {
  return product.variantLabel ? `${product.name} - ${product.variantLabel}` : product.name;
}

export function getSelectionProductIds(selection: WorkspaceSelection) {
  return [
    selection.deskId,
    selection.chairId,
    ...selection.monitorIds,
    ...selection.lightingIds,
    ...selection.productivityIds,
    ...selection.premiumIds,
  ].filter(Boolean) as string[];
}

export function getSelectionLineItems(selection: WorkspaceSelection): SelectionLineItem[] {
  return getSelectionProductIds(selection)
    .map((id) => PRODUCTS_BY_ID[id])
    .filter(Boolean)
    .map((product) => ({
      id: product.id,
      category: product.category,
      label: productLabel(product),
      monthly: product.pricing.monthly,
      weekly: product.pricing.weekly,
      sourceUrl: product.sourceUrl,
    }));
}

export function getSelectionTotals(selection: WorkspaceSelection): SelectionTotals {
  const items = getSelectionLineItems(selection);

  return {
    currency: "USD",
    count: items.length,
    monthly: items.reduce((total, item) => total + item.monthly, 0),
    weekly: items.reduce((total, item) => total + item.weekly, 0),
    items,
  };
}

export function getSelectionCountMap(selection: WorkspaceSelection) {
  return getSelectionProductIds(selection).reduce<Record<string, number>>((acc, productId) => {
    acc[productId] = (acc[productId] ?? 0) + 1;
    return acc;
  }, {});
}

export function getBasketLineItems(
  selection: WorkspaceSelection,
  basketQuantities: BasketQuantities = {},
): BasketLineItem[] {
  const sceneQuantities = getSelectionCountMap(selection);
  const productIds = Array.from(
    new Set([...Object.keys(sceneQuantities), ...Object.keys(basketQuantities)]),
  );

  return productIds
    .map((id) => {
      const product = PRODUCTS_BY_ID[id];

      if (!product) {
        return null;
      }

      const sceneQuantity = sceneQuantities[id] ?? 0;
      const extraQuantity = Math.max(0, basketQuantities[id] ?? 0);
      const quantity = sceneQuantity + extraQuantity;

      if (!quantity) {
        return null;
      }

      const source =
        sceneQuantity && extraQuantity
          ? "canvas+standalone"
          : sceneQuantity
            ? "canvas"
            : "standalone";

      return {
        id: product.id,
        category: product.category,
        label: productLabel(product),
        quantity,
        sceneQuantity,
        extraQuantity,
        source,
        unitMonthly: product.pricing.monthly,
        unitWeekly: product.pricing.weekly,
        monthly: product.pricing.monthly * quantity,
        weekly: product.pricing.weekly * quantity,
        sourceUrl: product.sourceUrl,
      };
    })
    .filter((item): item is BasketLineItem => Boolean(item))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function getBasketTotals(
  selection: WorkspaceSelection,
  basketQuantities: BasketQuantities = {},
): BasketTotals {
  const items = getBasketLineItems(selection, basketQuantities);

  return {
    currency: "USD",
    count: items.reduce((total, item) => total + item.quantity, 0),
    lineCount: items.length,
    monthly: items.reduce((total, item) => total + item.monthly, 0),
    weekly: items.reduce((total, item) => total + item.weekly, 0),
    items,
  };
}

export function formatUsd(value: number) {
  const maximumFractionDigits = Number.isInteger(value)
    ? 0
    : value * 10 === Math.trunc(value * 10)
      ? 1
      : 2;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits,
  }).format(value);
}

export function formatCyclePrice(value: number, cycle: PricingCycle) {
  return `${formatUsd(value)}/${cycle === "monthly" ? "mo" : "wk"}`;
}

export function getProductPrice(product: ProductItem, cycle: PricingCycle) {
  return cycle === "monthly" ? product.pricing.monthly : product.pricing.weekly;
}
