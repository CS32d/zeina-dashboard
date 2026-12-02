interface DetailStatProps {
  label: string;
  value: string | number;
}

/** Maroon pill with a label and a value (details of a part). */
export default function DetailStat({ label, value }: DetailStatProps) {
  return (
    <div className="flex min-w-36 flex-1 flex-col items-center justify-center rounded-2xl bg-brand px-4 py-3 text-center text-white shadow-card">
      <span className="font-body text-sm">{label}</span>
      <span className="font-body text-base font-bold">{value}</span>
    </div>
  );
}
