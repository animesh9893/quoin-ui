import { describe, expect, test, vi } from "vitest";
import { createFlow, type FlowOptions } from "../src";

type Data = { email: string; team: boolean; seats: number };

const make = (extra: Partial<FlowOptions<Data>> = {}) =>
  createFlow<Data>({
    initialData: { email: "", team: false, seats: 1 },
    steps: [
      { id: "account", label: "Account", validate: (d) => (d.email ? {} : { email: "Enter an email" }) },
      { id: "seats", label: "Seats", when: (d) => d.team },
      { id: "review", label: "Review" },
    ],
    ...extra,
  });

describe("flow", () => {
  test("stays on a step that fails validation, then clears the error on edit", async () => {
    const flow = make();
    await flow.next();
    expect(flow.getState()).toMatchObject({ stepId: "account", errors: { email: "Enter an email" } });
    flow.setData({ email: "a@b.co" });
    expect(flow.getState().errors).toEqual({});
  });

  test("branches on data", async () => {
    const flow = make();
    flow.setData({ email: "a@b.co" });
    await flow.next();
    expect(flow.getState().stepId).toBe("review");
    flow.back();
    flow.setData({ team: true });
    await flow.next();
    expect(flow.getState().stepId).toBe("seats");
  });

  test("falls back when the current step stops applying", async () => {
    const flow = make({ resume: { stepId: "seats", data: { email: "a@b.co", team: true, seats: 3 } } });
    expect(flow.getState().stepId).toBe("seats");
    flow.setData({ team: false });
    expect(flow.getState().stepId).toBe("account");
  });

  test("a slow validator cannot advance a flow the user has since edited", async () => {
    let finish = () => {};
    const flow = createFlow({
      initialData: { name: "taken" },
      steps: [
        { id: "a", label: "A", validate: () => new Promise<void>((r) => (finish = r)) },
        { id: "b", label: "B" },
      ],
    });
    const pending = flow.next();
    flow.setData({ name: "changed" });
    finish();
    await pending;
    expect(flow.getState()).toMatchObject({ stepId: "a", status: "idle" });
  });

  test("double clicking the last step submits once", async () => {
    const onComplete = vi.fn(async () => {});
    const flow = make({ onComplete, resume: { stepId: "review", data: { email: "a@b.co", team: false, seats: 1 } } });
    await Promise.all([flow.next(), flow.next()]);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(flow.getState().status).toBe("complete");
  });

  test("a failed submit keeps the data and can be retried", async () => {
    const onComplete = vi.fn().mockRejectedValueOnce(new Error("Card declined")).mockResolvedValue(undefined);
    const flow = make({ onComplete, resume: { stepId: "review", data: { email: "a@b.co", team: false, seats: 1 } } });
    await flow.next();
    expect(flow.getState()).toMatchObject({ status: "idle", submitError: "Card declined", data: { email: "a@b.co" } });
    await flow.next();
    expect(flow.getState().status).toBe("complete");
  });

  test("cannot jump ahead past unvalidated steps", () => {
    const flow = make();
    flow.goTo("review");
    expect(flow.getState().stepId).toBe("account");
  });
});
