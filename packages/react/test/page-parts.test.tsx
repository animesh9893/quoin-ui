// @vitest-environment jsdom
import "./setup";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { BarChart, CopyButton } from "../src";

test("BarChart: each bar is named, and the whole chart is one tab stop with arrow keys", async () => {
  render(
    <BarChart
      label="Runs"
      data={[{ label: "Mon", value: [4, 1] }, { label: "Tue", value: [6, 0] }]}
      series={[{ label: "Succeeded" }, { label: "Failed" }]}
    />,
  );
  const first = screen.getByRole("button", { name: "Mon: Succeeded 4, Failed 1" });
  const last = screen.getByRole("button", { name: "Tue: Succeeded 6, Failed 0" });
  await userEvent.tab();
  expect(document.activeElement).toBe(last);
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(first);
});

test("BarChart says when there is no data", () => {
  render(<BarChart label="Runs" data={[]} empty="No runs yet." />);
  expect(screen.getByText("No runs yet.")).toBeTruthy();
});

test("CopyButton copies and says so, or says it failed", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  render(<CopyButton value="secret" />);
  await user.click(screen.getByRole("button"));
  expect(write).toHaveBeenCalledWith("secret");
  expect(screen.getByRole("button").textContent).toBe("Copied");
  write.mockRejectedValueOnce(new Error("denied"));
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button").textContent).toBe("Copy failed");
});
