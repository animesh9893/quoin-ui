import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { avatarLabelRecipe, avatarRecipe, cn, type AvatarVariants } from "@animesh9893/quoin-core";

export interface AvatarProps extends AvatarVariants {
  name: string;
  src?: string;
  className?: string;
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .map((part) => [...part][0] ?? "")
    .join("")
    .toUpperCase();

export function Avatar({ name, src, size, className }: AvatarProps) {
  return (
    <BaseAvatar.Root
      role="img"
      aria-label={name}
      className={cn(avatarRecipe({ size }), avatarLabelRecipe({ size }), "inline-flex shrink-0 select-none inset-ring inset-ring-foreground/8", className)}
    >
      {src && <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />}
      <BaseAvatar.Fallback>{initials(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
