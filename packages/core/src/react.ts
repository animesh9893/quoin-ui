"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createFlow, type Flow, type FlowOptions, type FlowState } from "./flow";

export type UseFlow<Data> = FlowState<Data> & Omit<Flow<Data>, "getState" | "subscribe">;

/**
 * Create a flow and re-render when it changes. Works on web and React Native.
 * `steps`, `initialData` and `resume` are read once; `onComplete` may change between renders.
 */
export function useFlow<Data extends object>(options: FlowOptions<Data>): UseFlow<Data> {
  const onComplete = useRef(options.onComplete);
  useEffect(() => {
    onComplete.current = options.onComplete;
  });
  const [flow] = useState(() =>
    createFlow<Data>({ ...options, onComplete: (data) => onComplete.current?.(data) }),
  );
  const state = useSyncExternalStore(flow.subscribe, flow.getState, flow.getState);
  const { setData, next, back, goTo, reset, snapshot } = flow;
  return { ...state, setData, next, back, goTo, reset, snapshot };
}
