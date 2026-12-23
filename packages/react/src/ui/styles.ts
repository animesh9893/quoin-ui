/** Web-only materials and interaction styles, layered on top of the shared recipes. */
export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export const disabledStyle =
  "disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45";

/** Grows out of whatever opened it. */
export const popupStyle =
  "origin-(--transform-origin) rounded-xl bg-popover text-popover-foreground shadow-float outline-none transition-[scale,opacity] duration-300 ease-spring data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-120 data-ending-style:ease-out data-starting-style:scale-90 data-starting-style:opacity-0";

export const optionStyle =
  "flex min-h-8 cursor-default select-none items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-none data-disabled:opacity-45 data-highlighted:bg-accent data-highlighted:text-accent-foreground";

export const backdropStyle =
  "fixed inset-0 z-50 bg-black/30 backdrop-blur-[3px] transition-opacity duration-250 data-ending-style:opacity-0 data-starting-style:opacity-0";

export const modalStyle =
  "bg-popover text-popover-foreground shadow-float outline-none transition-[scale,opacity,translate] duration-400 ease-spring data-ending-style:duration-150 data-ending-style:ease-out";
