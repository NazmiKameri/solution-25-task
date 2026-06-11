interface Props {
  label: string;
  value: number;
  tone?: "default" | "warning" | "danger";
}

export function SummaryCard({ label, value, tone = "default" }: Props) {
  return (
    <div className="summary-card">
      <span className="summary-card__label">{label}</span>
      <span className={`summary-card__value summary-card__value--${tone}`}>{value}</span>
    </div>
  );
}
