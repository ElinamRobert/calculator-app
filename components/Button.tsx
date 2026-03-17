type ButtonProps = {
  label: string;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
};

export default function Button({
  label,
  onClick,
  className,
  ariaLabel,
}: ButtonProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel ?? label}
      onClick={onClick}
      className={[
        "select-none rounded text-xl font-medium transition",
        "bg-gray-700 text-white hover:bg-gray-600 active:bg-gray-500",
        "p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {label}
    </button>
  );
}
