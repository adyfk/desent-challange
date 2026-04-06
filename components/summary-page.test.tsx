import { render, screen } from "@testing-library/react";

import { createInitialAppState, WorkspaceProvider } from "@/lib/store";

import { SummaryPage } from "./summary-page";

describe("SummaryPage", () => {
  it("renders a rental review with live totals and handoff actions", () => {
    render(
      <WorkspaceProvider
        initialState={createInitialAppState({
          selection: {
            deskId: "desk_mechanical_120x70",
            chairId: "chair_upright_work_mode",
            monitorIds: ["monitor_a24i_2026"],
            lightingIds: ["lamp_1s_white"],
            productivityIds: ["keyboard_mx"],
            premiumIds: [],
          },
          basketQuantities: {
            chair_upright_work_mode: 1,
          },
        })}
      >
        <SummaryPage initialCycle="monthly" />
      </WorkspaceProvider>,
    );

    expect(screen.getByText(/Review your Monis setup before rent/i)).toBeInTheDocument();
    expect(screen.getByText("Rental quote")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continue editing" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Continue to Monis" })).toHaveAttribute(
      "href",
      "https://my.monis.rent",
    );
    expect(screen.getByText("Extra quantities")).toBeInTheDocument();
    expect(
      screen.getAllByText("Ergonomic Office Chair - Upright Work Mode").length,
    ).toBeGreaterThan(0);
  });
});
