export function CardSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton h-4 w-1/2" />
    </div>
  );
}
