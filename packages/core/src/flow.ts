/**
 * Headless engine for multi-step flows: onboarding, checkout, setup wizards.
 * No React, no DOM. The same flow definition runs on web, React Native and in tests.
 */

export type FlowErrors<Data> = Partial<Record<Extract<keyof Data, string>, string>>;

export interface FlowStep<Data> {
  id: string;
  label: string;
  /** Leave the step out unless this returns true. Re-evaluated whenever data changes. */
  when?: (data: Data) => boolean;
  /** Return field errors to keep the user on this step. */
  validate?: (data: Data) => FlowErrors<Data> | void | Promise<FlowErrors<Data> | void>;
}

export interface FlowSnapshot<Data> {
  stepId: string;
  data: Data;
}

export interface FlowOptions<Data> {
  steps: ReadonlyArray<FlowStep<Data>>;
  initialData: Data;
  /** Resume from a value returned by `snapshot()`. */
  resume?: FlowSnapshot<Data>;
  /** Runs after the last step validates. Throw to show an error and stay put. */
  onComplete?: (data: Data) => void | Promise<void>;
}

export interface FlowState<Data> {
  status: "idle" | "validating" | "submitting" | "complete";
  data: Data;
  errors: FlowErrors<Data>;
  /** Message from a failed `onComplete` or a validator that threw. */
  submitError: string | null;
  /** Steps that apply to the current data. */
  steps: ReadonlyArray<FlowStep<Data>>;
  stepId: string;
  index: number;
  isFirst: boolean;
  isLast: boolean;
}

export interface Flow<Data> {
  getState: () => FlowState<Data>;
  subscribe: (listener: () => void) => () => void;
  setData: (patch: Partial<Data>) => void;
  next: () => Promise<void>;
  back: () => void;
  /** Jump to an earlier step. Later steps are ignored: they have not been validated. */
  goTo: (stepId: string) => void;
  reset: () => void;
  /** Serializable position and answers, for saving to storage or a server. */
  snapshot: () => FlowSnapshot<Data>;
}

type Base<Data> = Pick<FlowState<Data>, "status" | "data" | "errors" | "submitError" | "stepId">;

const messageOf = (error: unknown) =>
  error instanceof Error && error.message ? error.message : "Something went wrong. Try again.";

export function createFlow<Data extends object>(options: FlowOptions<Data>): Flow<Data> {
  const { steps, initialData, resume } = options;
  const ids = steps.map((s) => s.id);
  if (new Set(ids).size !== ids.length) throw new Error("Flow step ids must be unique");

  const visible = (data: Data) => steps.filter((s) => !s.when || s.when(data));

  const derive = (base: Base<Data>): FlowState<Data> => {
    const active = visible(base.data);
    if (active.length === 0) throw new Error("A flow needs at least one visible step");
    let index = active.findIndex((s) => s.id === base.stepId);
    if (index === -1) {
      // The current step just became irrelevant: fall back to the nearest earlier one.
      const position = ids.indexOf(base.stepId);
      index = Math.max(0, active.filter((s) => ids.indexOf(s.id) < position).length - 1);
    }
    return {
      ...base,
      steps: active,
      stepId: active[index]!.id,
      index,
      isFirst: index === 0,
      isLast: index === active.length - 1,
    };
  };

  const start = (from?: FlowSnapshot<Data>): FlowState<Data> =>
    derive({
      status: "idle",
      data: from ? { ...initialData, ...from.data } : initialData,
      errors: {},
      submitError: null,
      stepId: from?.stepId ?? ids[0] ?? "",
    });

  let state = start(resume);
  /** Bumped by every user action, so a slow validator cannot move a flow that has since changed. */
  let revision = 0;
  const listeners = new Set<() => void>();

  const set = (patch: Partial<Base<Data>>) => {
    state = derive({ ...state, ...patch });
    for (const listener of listeners) listener();
  };

  const locked = () => state.status === "submitting" || state.status === "complete";

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setData(patch) {
      if (locked()) return;
      revision++;
      const errors = { ...state.errors };
      for (const key of Object.keys(patch)) delete errors[key as keyof typeof errors];
      set({ status: "idle", data: { ...state.data, ...patch }, errors, submitError: null });
    },
    async next() {
      if (state.status !== "idle") return;
      const run = ++revision;
      const step = state.steps[state.index]!;
      try {
        if (step.validate) {
          set({ status: "validating", submitError: null });
          const errors = (await step.validate(state.data)) ?? {};
          if (run !== revision) return;
          if (Object.values(errors).some(Boolean)) {
            set({ status: "idle", errors });
            return;
          }
        }
        if (!state.isLast) {
          set({ status: "idle", errors: {}, stepId: state.steps[state.index + 1]!.id });
          return;
        }
        set({ status: "submitting", errors: {}, submitError: null });
        await options.onComplete?.(state.data);
        if (run === revision) set({ status: "complete" });
      } catch (error) {
        if (run === revision) set({ status: "idle", submitError: messageOf(error) });
      }
    },
    back() {
      if (locked() || state.isFirst) return;
      revision++;
      set({ status: "idle", errors: {}, submitError: null, stepId: state.steps[state.index - 1]!.id });
    },
    goTo(stepId) {
      const target = state.steps.findIndex((s) => s.id === stepId);
      if (locked() || target === -1 || target >= state.index) return;
      revision++;
      set({ status: "idle", errors: {}, submitError: null, stepId });
    },
    reset() {
      revision++;
      state = start();
      for (const listener of listeners) listener();
    },
    snapshot: () => ({ stepId: state.stepId, data: state.data }),
  };
}
