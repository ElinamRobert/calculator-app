type DisplayProps = {
  value: string;
  subValue?: string;
};

export default function Display({ value, subValue }: DisplayProps) {
  return (
    <div className="bg-black text-white text-right p-4 rounded mb-4">
      {subValue ? (
        <div className="text-sm text-white/60 truncate" aria-hidden="true">
          {subValue}
        </div>
      ) : null}
      <div
        className="text-3xl tabular-nums truncate"
        data-testid="display"
        aria-live="polite"
      >
        {value}
      </div>
    </div>
  );
}
