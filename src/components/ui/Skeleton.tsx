import { cn } from "@/lib/utils/cn";

export interface SkeletonProps {
  readonly className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-3xl bg-white/10 motion-reduce:animate-none",
        className,
      )}
    />
  );
}
