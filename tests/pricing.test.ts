import { getBasketTotals, getSelectionLineItems, getSelectionTotals } from "@/lib/pricing";
import type { WorkspaceSelection } from "@/lib/types";

describe("pricing helpers", () => {
  it("calculates live totals from the current workspace selection", () => {
    const selection: WorkspaceSelection = {
      deskId: "desk_mechanical_120x70",
      chairId: "chair_upright_work_mode",
      monitorIds: ["monitor_a24i_2026"],
      lightingIds: ["lamp_1s_white"],
      productivityIds: ["power_strip", "laptop_stand"],
      premiumIds: [],
    };

    const totals = getSelectionTotals(selection);

    expect(totals.monthly).toBe(104);
    expect(totals.weekly).toBe(41.5);
    expect(totals.count).toBe(6);
  });

  it("preserves each selected product as a line item for the live estimate panel", () => {
    const selection: WorkspaceSelection = {
      deskId: "desk_electrical_140x70",
      chairId: "chair_upright_work_mode",
      monitorIds: ["monitor_27_4k"],
      lightingIds: [],
      productivityIds: ["keyboard_mx"],
      premiumIds: ["starlink"],
    };

    const items = getSelectionLineItems(selection);

    expect(items.map((item) => item.id)).toEqual([
      "desk_electrical_140x70",
      "chair_upright_work_mode",
      "monitor_27_4k",
      "keyboard_mx",
      "starlink",
    ]);
    expect(items.find((item) => item.id === "starlink")?.monthly).toBe(236);
  });

  it("builds a basket that can exceed what is visible on the canvas", () => {
    const selection: WorkspaceSelection = {
      deskId: null,
      chairId: "chair_upright_work_mode",
      monitorIds: [],
      lightingIds: [],
      productivityIds: [],
      premiumIds: [],
    };

    const totals = getBasketTotals(selection, {
      chair_upright_work_mode: 1,
      lamp_1s_white: 2,
    });

    expect(totals.count).toBe(4);
    expect(totals.lineCount).toBe(2);
    expect(totals.monthly).toBe(28 * 2 + 12 * 2);
    expect(totals.items.find((item) => item.id === "chair_upright_work_mode")?.source).toBe(
      "canvas+standalone",
    );
    expect(totals.items.find((item) => item.id === "lamp_1s_white")?.source).toBe("standalone");
  });
});
