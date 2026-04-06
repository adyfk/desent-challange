import Image from "next/image";

import type { ProductItem } from "@/lib/types";
import { cn } from "@/lib/utils";

type PreviewVariant =
  | "board-wide"
  | "board-card"
  | "collection-tile"
  | "basket-card"
  | "basket-mini"
  | "option-card"
  | "thumb";

type PreviewProfile = {
  scale?: number;
  x?: string;
  y?: string;
  shadowX?: string;
  shadowY?: string;
  shadowWidth?: string;
  shadowHeight?: string;
};

type PreviewVariantProfile = Partial<Record<PreviewVariant, PreviewProfile>>;

const CATEGORY_PROFILE: Record<ProductItem["category"], PreviewProfile> = {
  desks: {
    scale: 0.98,
    y: "4%",
    shadowWidth: "52%",
    shadowHeight: "12%",
    shadowY: "86%",
  },
  chairs: {
    scale: 1.08,
    y: "3%",
    shadowWidth: "36%",
    shadowHeight: "16%",
    shadowY: "84%",
  },
  monitors: {
    scale: 1.08,
    y: "1%",
    shadowWidth: "42%",
    shadowHeight: "12%",
    shadowY: "83%",
  },
  lighting: {
    scale: 1.2,
    y: "4%",
    shadowWidth: "24%",
    shadowHeight: "14%",
    shadowY: "86%",
  },
  productivity: {
    scale: 1.22,
    y: "2%",
    shadowWidth: "34%",
    shadowHeight: "14%",
    shadowY: "84%",
  },
  "premium-extras": {
    scale: 1.12,
    y: "2%",
    shadowWidth: "38%",
    shadowHeight: "14%",
    shadowY: "84%",
  },
};

const PRODUCT_PROFILE: Record<string, PreviewProfile> = {
  monitor_34_4k: {
    scale: 1.14,
    y: "2%",
    shadowWidth: "50%",
  },
  monitor_apple_studio: {
    scale: 1.05,
    y: "0%",
  },
  lamp_hue_signe: {
    scale: 1.34,
    y: "8%",
    shadowWidth: "18%",
    shadowHeight: "18%",
  },
  keyboard_mx: {
    scale: 1.12,
    y: "0%",
    shadowWidth: "44%",
  },
  mouse_mx_master: {
    scale: 1.36,
    y: "4%",
    shadowWidth: "28%",
  },
  hub_6in1: {
    scale: 1.34,
    y: "3%",
    shadowWidth: "28%",
  },
  webcam_4k: {
    scale: 1.2,
    y: "2%",
  },
  laptop_stand: {
    scale: 1.24,
    y: "6%",
  },
  monitor_stand: {
    scale: 1.24,
    y: "5%",
  },
  docking_station: {
    scale: 1.34,
    y: "3%",
    shadowWidth: "30%",
  },
  power_strip: {
    scale: 1.32,
    y: "4%",
    shadowWidth: "30%",
  },
  starlink: {
    scale: 1.12,
    y: "2%",
  },
};

const PRODUCT_VARIANT_PROFILE: Record<string, PreviewVariantProfile> = {
  desk_electrical_140x70: {
    "option-card": { scale: 1.28, y: "7%" },
  },
  desk_mechanical_120x70: {
    "option-card": { scale: 1.2, y: "7%" },
  },
  desk_mechanical_160x80: {
    "option-card": { scale: 1.22, y: "7%" },
    "board-wide": { scale: 1.04, y: "5%", shadowWidth: "56%" },
  },
  chair_upright_work_mode: {
    "option-card": { scale: 1.34, y: "8%" },
    "basket-mini": { scale: 1.28, y: "8%" },
    thumb: { scale: 1.26, y: "8%" },
  },
  chair_recline_comfort_mode: {
    "option-card": { scale: 1.34, y: "8%" },
    "basket-mini": { scale: 1.28, y: "8%" },
    thumb: { scale: 1.26, y: "8%" },
  },
  monitor_a24i_2026: {
    "option-card": { scale: 1.18, y: "2%" },
    "collection-tile": { scale: 1.18, y: "2%" },
    "basket-mini": { scale: 1.14, y: "2%" },
  },
  monitor_a27i: {
    "option-card": { scale: 1.16, y: "2%" },
    "collection-tile": { scale: 1.16, y: "2%" },
    "basket-mini": { scale: 1.13, y: "2%" },
  },
  monitor_27_4k: {
    "option-card": { scale: 1.13, y: "2%" },
    "collection-tile": { scale: 1.11, y: "2%" },
  },
  monitor_34_4k: {
    "option-card": { scale: 1.2, y: "3%" },
    "collection-tile": { scale: 1.2, y: "3%" },
  },
  monitor_apple_studio: {
    "option-card": { scale: 1.14, y: "2%" },
    "collection-tile": { scale: 1.14, y: "2%" },
    "basket-mini": { scale: 1.1, y: "2%" },
  },
  lamp_1s_white: {
    "option-card": { scale: 1.58, y: "9%", shadowWidth: "20%" },
    "collection-tile": { scale: 1.46, y: "9%", shadowWidth: "20%" },
    "basket-mini": { scale: 1.46, y: "9%", shadowWidth: "20%" },
    thumb: { scale: 1.7, y: "11%", shadowWidth: "18%" },
  },
  lamp_1s_black: {
    "option-card": { scale: 1.58, y: "9%", shadowWidth: "20%" },
    "collection-tile": { scale: 1.46, y: "9%", shadowWidth: "20%" },
    "basket-mini": { scale: 1.46, y: "9%", shadowWidth: "20%" },
    thumb: { scale: 1.7, y: "11%", shadowWidth: "18%" },
  },
  lamp_hue_signe: {
    "basket-mini": { scale: 1.48, y: "9%" },
    thumb: { scale: 1.54, y: "10%" },
  },
  keyboard_mx: {
    "option-card": { scale: 1.26, y: "0%" },
    "basket-mini": { scale: 1.2, y: "0%" },
    thumb: { scale: 1.18, y: "0%" },
  },
  hub_6in1: {
    "option-card": { scale: 1.56, y: "4%" },
    "basket-mini": { scale: 1.42, y: "4%" },
    thumb: { scale: 1.34, y: "4%" },
  },
  webcam_4k: {
    "option-card": { scale: 1.34, y: "4%" },
    "basket-mini": { scale: 1.26, y: "4%" },
  },
  laptop_stand: {
    "option-card": { scale: 1.42, y: "8%" },
    "basket-mini": { scale: 1.32, y: "8%" },
  },
  monitor_stand: {
    "option-card": { scale: 1.42, y: "8%" },
    "basket-mini": { scale: 1.32, y: "8%" },
  },
  docking_station: {
    "option-card": { scale: 1.46, y: "4%" },
    "basket-mini": { scale: 1.34, y: "4%" },
  },
  power_strip: {
    "option-card": { scale: 1.56, y: "5%" },
    "basket-mini": { scale: 1.42, y: "5%" },
    thumb: { scale: 1.34, y: "5%" },
  },
};

const VARIANT_STYLE: Record<
  PreviewVariant,
  {
    padding: string;
    innerClass: string;
    glowClass: string;
  }
> = {
  "board-wide": {
    padding: "1rem",
    innerClass: "mix-blend-multiply contrast-[1.05] saturate-[0.95]",
    glowClass: "bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.05),transparent_58%)]",
  },
  "board-card": {
    padding: "0.95rem",
    innerClass: "mix-blend-multiply contrast-[1.05] saturate-[0.95]",
    glowClass: "bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.06),transparent_60%)]",
  },
  "collection-tile": {
    padding: "0.85rem",
    innerClass: "mix-blend-multiply contrast-[1.05] saturate-[0.95]",
    glowClass: "bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.05),transparent_58%)]",
  },
  "basket-card": {
    padding: "0.8rem",
    innerClass: "mix-blend-multiply contrast-[1.05] saturate-[0.95]",
    glowClass: "bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.07),transparent_60%)]",
  },
  "basket-mini": {
    padding: "0.65rem",
    innerClass: "mix-blend-multiply contrast-[1.05] saturate-[0.95]",
    glowClass: "bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.06),transparent_60%)]",
  },
  "option-card": {
    padding: "0.85rem",
    innerClass: "mix-blend-multiply contrast-[1.05] saturate-[0.95]",
    glowClass: "bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.08),transparent_58%)]",
  },
  thumb: {
    padding: "0.45rem",
    innerClass: "mix-blend-multiply contrast-[1.04] saturate-[0.94]",
    glowClass: "bg-[radial-gradient(circle_at_top,rgba(0,113,227,0.05),transparent_58%)]",
  },
};

function getPreviewProfile(product: ProductItem, variant: PreviewVariant) {
  return {
    ...CATEGORY_PROFILE[product.category],
    ...PRODUCT_PROFILE[product.id],
    ...PRODUCT_VARIANT_PROFILE[product.id]?.[variant],
  };
}

export function ProductPreview({
  product,
  alt,
  sizes,
  variant,
  padding,
  className,
}: {
  product: ProductItem;
  alt: string;
  sizes: string;
  variant: PreviewVariant;
  padding?: string;
  className?: string;
}) {
  const variantStyle = VARIANT_STYLE[variant];
  const profile = getPreviewProfile(product, variant);
  const scale = profile.scale ?? 1;
  const x = profile.x ?? "0%";
  const y = profile.y ?? "0%";
  const shadowX = profile.shadowX ?? "50%";
  const shadowY = profile.shadowY ?? "84%";
  const shadowWidth = profile.shadowWidth ?? "36%";
  const shadowHeight = profile.shadowHeight ?? "12%";

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <div className={cn("pointer-events-none absolute inset-0", variantStyle.glowClass)} />
      <div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-night/10 blur-2xl"
        style={{
          left: shadowX,
          top: shadowY,
          width: shadowWidth,
          height: shadowHeight,
        }}
      />
      <div className="absolute inset-0" style={{ padding: padding ?? variantStyle.padding }}>
        <div className="relative h-full w-full">
          <Image
            src={product.imageUrl}
            alt={alt}
            fill
            sizes={sizes}
            className={cn("object-contain", variantStyle.innerClass)}
            style={{
              objectPosition: "center center",
              transform: `translate(${x}, ${y}) scale(${scale})`,
              transformOrigin: "center center",
            }}
          />
        </div>
      </div>
    </div>
  );
}
