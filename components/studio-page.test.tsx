import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { getAutofillRecommendation } from "@/lib/recommendation";
import { createInitialAppState, WorkspaceProvider } from "@/lib/store";
import type { SetupAnswers } from "@/lib/types";

import { StudioPage } from "./studio-page";

const answers: SetupAnswers = {
  workType: "coding",
  screenNeed: "balanced",
  roomSize: "compact",
  priority: "speed",
};

function renderStudio() {
  const autofill = getAutofillRecommendation("fast", answers);

  return render(
    <WorkspaceProvider
      initialState={createInitialAppState({
        intent: "fast",
        answers,
        selection: autofill.selection,
        recommendation: autofill,
        activeCategory: "productivity",
      })}
    >
      <StudioPage />
    </WorkspaceProvider>,
  );
}

describe("StudioPage", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      writable: true,
      value: 1440,
    });
    window.dispatchEvent(new Event("resize"));
  });

  it("opens as a blank canvas without requiring a recommendation first", async () => {
    render(
      <WorkspaceProvider initialState={createInitialAppState()}>
        <StudioPage />
      </WorkspaceProvider>,
    );

    expect(screen.getByText("Board")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Tomorrow Ready" }).length).toBeGreaterThan(0);
    expect(screen.getByText("Nothing added yet")).toBeInTheDocument();
  });

  it("changes the active catalog when a workspace hotspot is selected", async () => {
    const user = userEvent.setup();
    renderStudio();

    await user.click(screen.getAllByRole("button", { name: "Swap Desk" })[0]);

    expect(screen.getAllByRole("heading", { name: "Desk" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Clear Desk" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Done" }).length).toBeGreaterThan(0);
  });

  it("adds and removes productivity extras while updating the live total", async () => {
    const user = userEvent.setup();
    renderStudio();

    await user.click(screen.getAllByRole("button", { name: /^Open Accessories$/ })[0]);

    const keyboardCard = screen.getAllByRole("button", { name: /Add Logitech MX Keyboard/i })[0];
    expect(screen.getAllByText("$104/mo").length).toBeGreaterThan(0);

    await user.click(keyboardCard);
    expect(screen.getAllByText("$128/mo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Logitech MX Keyboard").length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole("button", { name: /Remove Logitech MX Keyboard/i })[0]);
    expect(screen.getAllByText("$104/mo").length).toBeGreaterThan(0);
  });

  it("keeps a display unique on the board and lets the second click remove it", async () => {
    const user = userEvent.setup();
    render(
      <WorkspaceProvider initialState={createInitialAppState({ activeCategory: "monitors" })}>
        <StudioPage />
      </WorkspaceProvider>,
    );

    await user.click(screen.getAllByRole("button", { name: "Open Displays" })[0]);
    const addDisplay = screen.getAllByRole("button", {
      name: /Add 24" Full HD Office Monitor A24i 2026/i,
    })[0];

    await user.click(addDisplay);
    expect(
      screen.getAllByRole("button", {
        name: /Remove 24" Full HD Office Monitor A24i 2026/i,
      }).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/1 selected/i).length).toBeGreaterThan(0);

    await user.click(
      screen.getAllByRole("button", {
        name: /Remove 24" Full HD Office Monitor A24i 2026/i,
      })[0],
    );

    expect(screen.queryAllByText(/2 selected/i)).toHaveLength(0);
    expect(screen.queryAllByText(/1 selected/i)).toHaveLength(0);
  });

  it("supports building a layered lighting setup", async () => {
    const user = userEvent.setup();
    render(
      <WorkspaceProvider initialState={createInitialAppState({ activeCategory: "lighting" })}>
        <StudioPage />
      </WorkspaceProvider>,
    );

    await user.click(screen.getAllByRole("button", { name: "Open Lighting" })[0]);

    await user.click(
      screen.getAllByRole("button", { name: /Add Smart LED Desk Lamp 1S - White/i })[0],
    );
    await user.click(screen.getAllByRole("button", { name: /Add Hue Signe Gradient Lamp/i })[0]);

    expect(screen.getAllByText(/2 selected/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Hue Signe Gradient Lamp").length).toBeGreaterThan(0);
  });

  it("supports standalone quantity outside the canvas", async () => {
    const user = userEvent.setup();
    render(
      <WorkspaceProvider initialState={createInitialAppState()}>
        <StudioPage />
      </WorkspaceProvider>,
    );

    await user.click(
      screen.getAllByRole("button", {
        name: /Add Ergonomic Office Chair - Upright Work Mode to basket/i,
      })[0],
    );
    await user.click(
      screen.getAllByRole("button", {
        name: /Increase quantity for Ergonomic Office Chair - Upright Work Mode/i,
      })[0],
    );

    expect(screen.getAllByText("$56/mo").length).toBeGreaterThan(0);
    expect(screen.getByText("2 units • 1 item")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Checkout" })[0]).toHaveAttribute(
      "href",
      "/summary?cycle=monthly",
    );
  });

  it("removes basketed products from the library list", async () => {
    const user = userEvent.setup();
    render(
      <WorkspaceProvider initialState={createInitialAppState()}>
        <StudioPage />
      </WorkspaceProvider>,
    );

    await user.click(
      screen.getAllByRole("button", {
        name: /Add Ergonomic Office Chair - Upright Work Mode to basket/i,
      })[0],
    );

    expect(
      screen.queryAllByRole("button", {
        name: /Add Ergonomic Office Chair - Upright Work Mode to basket/i,
      }),
    ).toHaveLength(0);
  });

  it("shows an under development notice for next journey features", async () => {
    const user = userEvent.setup();
    render(
      <WorkspaceProvider initialState={createInitialAppState()}>
        <StudioPage />
      </WorkspaceProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Preview in room/i }));

    expect(screen.getByText("Preview in room is under development.")).toBeInTheDocument();
  });

  it("filters catalog options with search and shows a no-results state", async () => {
    const user = userEvent.setup();
    renderStudio();

    await user.click(screen.getAllByRole("button", { name: "Swap Desk" })[0]);

    const searchbox = screen.getAllByRole("searchbox", { name: "Search desk" })[0];
    await user.type(searchbox, "mechanical");

    expect(screen.getAllByText("Mechanical Adjustable Desk").length).toBeGreaterThan(0);
    expect(
      screen.queryAllByRole("button", { name: /Select Electrical Adjustable Desk/i }),
    ).toHaveLength(0);

    await user.clear(searchbox);
    await user.type(searchbox, "not-a-real-desk");

    expect(screen.getAllByText("No matching products").length).toBeGreaterThan(0);
  });

  it("shows image-backed accessory selections on the board", async () => {
    render(
      <WorkspaceProvider
        initialState={createInitialAppState({
          selection: {
            deskId: null,
            chairId: null,
            monitorIds: [],
            lightingIds: [],
            productivityIds: ["keyboard_mx", "mouse_mx_master"],
            premiumIds: [],
          },
        })}
      >
        <StudioPage />
      </WorkspaceProvider>,
    );

    expect(screen.getAllByText("Logitech MX Keyboard").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Logitech MX Master Mouse S3").length).toBeGreaterThan(0);
  });
});
