import type { ReactNode } from "react";

interface Props {
  title?: string;
  className?: string;
  children: ReactNode;
}

export function Card({ title, className, children }: Props) {
  return (
    <section className={className ? `card ${className}` : "card"}>
      {title && <h2 className="card__title">{title}</h2>}
      {children}
    </section>
  );
}
