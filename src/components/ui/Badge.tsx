interface BadgeProps {
  label: string;
  color: string;
  onRemove?: () => void;
}

export function Badge({ label, color, onRemove }: BadgeProps) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ backgroundColor: `${color}20`, color }}
    >
      {label}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 rounded-full hover:bg-black/10"
        >
          &times;
        </button>
      )}
    </span>
  );
}
