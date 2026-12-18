import type { PropsWithChildren, ReactNode } from "react";
import "./ui.css";

export function GlassCard({ title, subtitle, action, children, className = "" }: PropsWithChildren<{ title?: string; subtitle?: string; action?: ReactNode; className?: string }>) {
  return (
    <section className={`glass-panel glass-card ${className}`}>
      {(title || action) && (
        <div className="glass-card-header">
          <div>
            {title && <h3 className="glass-card-title">{title}</h3>}
            {subtitle && <p className="glass-card-subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="glass-card-body">{children}</div>
    </section>
  );
}
