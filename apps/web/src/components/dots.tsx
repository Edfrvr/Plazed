/**
 * Three dots bouncing in turn, shown inside a button while it is working
 * (Edward, 2026-09-21), so a tap never looks like nothing happened.
 */
export function Dots({ label }: { label: string }) {
  return (
    <span role="status" aria-label={label} className="flex items-center justify-center gap-1.5">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="dot size-2 rounded-full bg-current"
          style={{ animationDelay: `${dot * 140}ms` }}
        />
      ))}
    </span>
  );
}
