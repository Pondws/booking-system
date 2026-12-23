import { ReactNode } from "react";

type HeaderProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
};

export function Header({ title, description, actions }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}
