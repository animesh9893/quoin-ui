"use client";

import { cn } from "@animesh9893/quoin-core";
import { useLayoutEffect, useRef } from "react";

export interface SlidingIndicatorProps {
  /** Finds the active item among this element's siblings, such as `[aria-current=page]`. */
  target: string;
  /** Change this whenever the active item changes. */
  value: string | undefined;
  className?: string;
}

/** Glides behind the active item. The parent must be `relative`; items should sit above it with `z-1`. */
export function SlidingIndicator({ target, value, className }: SlidingIndicatorProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;
    const place = () => {
      const active = parent.querySelector<HTMLElement>(target);
      element.style.opacity = active ? "1" : "0";
      if (!active) return;
      element.style.translate = `${active.offsetLeft}px ${active.offsetTop}px`;
      element.style.width = `${active.offsetWidth}px`;
      element.style.height = `${active.offsetHeight}px`;
    };
    place();
    // Appear in place the first time; glide after that.
    const frame = requestAnimationFrame(() => element.setAttribute("data-ready", ""));
    const observer = new ResizeObserver(place);
    observer.observe(parent);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [target, value]);

  return (
    <span
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute left-0 top-0 opacity-0 data-ready:transition-[translate,width,height] data-ready:duration-450 data-ready:ease-spring",
        className,
      )}
    />
  );
}
