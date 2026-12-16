import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SelectCard } from "./SelectCard";

describe("SelectCard", () => {
  it("renders children and a labeled selector", () => {
    render(
      <SelectCard checked={false} onCheckedChange={() => undefined} selectAriaLabel="Select item">
        <span>Card body</span>
      </SelectCard>,
    );

    expect(screen.getByText("Card body")).toBeDefined();
    expect(screen.getByRole("checkbox", { name: "Select item" })).toBeDefined();
  });

  it("calls onCheckedChange without firing onCardClick when the selector is used", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onCardClick = vi.fn();

    render(
      <SelectCard
        checked={false}
        onCheckedChange={onCheckedChange}
        selectAriaLabel="Select item"
        onCardClick={onCardClick}
      >
        <span>Card body</span>
      </SelectCard>,
    );

    await user.click(screen.getByRole("checkbox", { name: "Select item" }));

    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it("fires onCardClick when the card body is clicked", async () => {
    const user = userEvent.setup();
    const onCardClick = vi.fn();

    render(
      <SelectCard
        checked={false}
        onCheckedChange={() => undefined}
        selectAriaLabel="Select item"
        onCardClick={onCardClick}
      >
        <span>Card body</span>
      </SelectCard>,
    );

    await user.click(screen.getByText("Card body"));

    expect(onCardClick).toHaveBeenCalled();
  });
});