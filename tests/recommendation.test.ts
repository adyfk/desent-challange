import {
  areAnswersComplete,
  buildCategoryReasons,
  buildConfidenceTags,
  buildReasoning,
  createEmptySelection,
  getAutofillRecommendation,
  isSetupComplete,
} from "@/lib/recommendation";
import { createInitialAppState, workspaceReducer } from "@/lib/store";
import type { SetupAnswers } from "@/lib/types";

describe("recommendation engine scenarios", () => {
  it("creates the fast nomad autofill with a scored recommendation payload", () => {
    const answers: SetupAnswers = {
      workType: "coding",
      screenNeed: "balanced",
      roomSize: "compact",
      priority: "speed",
    };

    const result = getAutofillRecommendation("fast", answers);

    expect(result.profileId).toBe("fast-coding-balanced-compact-speed");
    expect(result.name).toBe("Fast Lane Code Studio");
    expect(result.selection.deskId).toBe("desk_mechanical_120x70");
    expect(result.selection.chairId).toBe("chair_upright_work_mode");
    expect(result.selection.monitorIds).toEqual(["monitor_a24i_2026"]);
    expect(result.selection.productivityIds).toEqual(
      expect.arrayContaining(["laptop_stand", "power_strip"]),
    );
    expect(result.recommendedCategory).toBe("desks");
    expect(result.headline).toContain("day one");
    expect(result.editorialSummary).toContain("decision drag");
    expect(result.reasonsByCategory.desks).toContain("Mechanical Adjustable Desk");
  });

  it("builds the deep work engineer setup with a dual-screen biased profile", () => {
    const answers: SetupAnswers = {
      workType: "coding",
      screenNeed: "dual",
      roomSize: "standard",
      priority: "focus",
    };

    const result = getAutofillRecommendation("focus", answers);

    expect(result.selection.deskId).toBe("desk_electrical_140x70");
    expect(result.selection.chairId).toBe("chair_upright_work_mode");
    expect(result.selection.monitorIds).toEqual(["monitor_a24i_2026", "monitor_a27i"]);
    expect(result.selection.productivityIds).toEqual(
      expect.arrayContaining(["laptop_stand", "docking_station"]),
    );
    expect(result.recommendedCategory).toBe("monitors");
    expect(result.confidenceTags).toEqual(
      expect.arrayContaining(["Built for deep work", "Dual-screen ready"]),
    );
  });

  it("builds the visual designer setup with cleaner visual signals", () => {
    const answers: SetupAnswers = {
      workType: "design",
      screenNeed: "balanced",
      roomSize: "standard",
      priority: "clean_look",
    };

    const result = getAutofillRecommendation("creator", answers);

    expect(result.selection.deskId).toBe("desk_electrical_140x70");
    expect(result.selection.monitorIds).toEqual(["monitor_27_4k"]);
    expect(result.selection.lightingIds).toEqual(["lamp_1s_white"]);
    expect(result.recommendedCategory).toBe("lighting");
    expect(result.confidenceTags).toEqual(
      expect.arrayContaining(["Cleaner workspace feel", "High-clarity display", "Creator-ready"]),
    );
    expect(result.reasonsByCategory.monitors).toContain('27" 4K Multimedia Monitor');
  });

  it("creates a calls-first minimalist setup with a call-ready extra", () => {
    const answers: SetupAnswers = {
      workType: "calls",
      screenNeed: "minimal",
      roomSize: "compact",
      priority: "speed",
    };

    const result = getAutofillRecommendation("fast", answers);

    expect(result.selection.deskId).toBe("desk_mechanical_120x70");
    expect(result.selection.monitorIds).toEqual(["monitor_a24i_2026"]);
    expect(result.selection.productivityIds).toContain("webcam_4k");
    expect(result.confidenceTags).toContain("Better for calls");
  });

  it("creates the comfort-first content setup with a wider creative desk", () => {
    const answers: SetupAnswers = {
      workType: "content",
      screenNeed: "dual",
      roomSize: "spacious",
      priority: "comfort",
    };

    const result = getAutofillRecommendation("creator", answers);

    expect(result.selection.deskId).toBe("desk_mechanical_160x80");
    expect(result.selection.chairId).toBe("chair_recline_comfort_mode");
    expect(result.selection.monitorIds).toEqual(["monitor_a27i", "monitor_27_4k"]);
    expect(result.selection.productivityIds).toContain("mouse_mx_master");
    expect(result.confidenceTags).toContain("Long-session comfort");
  });

  it("supports a safe restart and clears the autofill payload", () => {
    const answers: SetupAnswers = {
      workType: "coding",
      screenNeed: "dual",
      roomSize: "standard",
      priority: "focus",
    };
    const recommendation = getAutofillRecommendation("focus", answers);
    const state = createInitialAppState({
      intent: "focus",
      answers,
      selection: recommendation.selection,
      recommendation,
      activeCategory: recommendation.recommendedCategory,
    });

    const next = workspaceReducer(state, { type: "start-over" });

    expect(next.intent).toBe("focus");
    expect(next.answers).toEqual({});
    expect(next.selection).toEqual(createEmptySelection());
    expect(next.recommendation).toBeNull();
    expect(next.activeCategory).toBe("desks");
  });

  it("keeps manual live edits stable without any mode switch state", () => {
    const answers: SetupAnswers = {
      workType: "coding",
      screenNeed: "dual",
      roomSize: "standard",
      priority: "focus",
    };
    const recommendation = getAutofillRecommendation("focus", answers);
    const state = createInitialAppState({
      intent: "focus",
      answers,
      selection: recommendation.selection,
      recommendation,
      activeCategory: "productivity",
    });

    const next = workspaceReducer(state, {
      type: "toggle-productivity",
      payload: "keyboard_mx",
    });

    expect(next.selection.productivityIds).toContain("keyboard_mx");
    expect(next.recommendation).toBe(recommendation);
    expect(isSetupComplete(next.selection)).toBe(true);
  });

  it("keeps the builder stable for manual exploration and live reasoning", () => {
    const answers: SetupAnswers = {
      workType: "design",
      screenNeed: "balanced",
      roomSize: "standard",
      priority: "clean_look",
    };

    const result = getAutofillRecommendation("creator", answers);
    const customSelection = {
      ...result.selection,
      deskId: "desk_mechanical_160x80",
      chairId: "chair_recline_comfort_mode",
      monitorIds: ["monitor_34_4k"],
      lightingIds: ["lamp_hue_signe"],
      productivityIds: ["keyboard_mx", "mouse_mx_master"],
      premiumIds: ["starlink"],
    };

    expect(buildConfidenceTags(customSelection, answers, "creator")).toContain("Remote-work ready");
    expect(buildReasoning(customSelection, answers, "creator")).toContain(
      "Mechanical Adjustable Desk",
    );
    expect(buildCategoryReasons(customSelection, answers, "creator").lighting).toContain(
      "Hue Signe Gradient Lamp",
    );
    expect(isSetupComplete(customSelection)).toBe(true);
  });

  it("knows when answers are complete", () => {
    expect(areAnswersComplete({ workType: "coding" })).toBe(false);
    expect(
      areAnswersComplete({
        workType: "coding",
        screenNeed: "balanced",
        roomSize: "standard",
        priority: "focus",
      }),
    ).toBe(true);
  });
});
