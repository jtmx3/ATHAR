import { CircleAlertIcon } from "lucide-react";

type PlannerSectionProps = {
  index: number;
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
};

export function PlannerSection({
  index,
  eyebrow,
  title,
  description,
  children,
}: PlannerSectionProps) {
  return (
    <div className="grid gap-6 border-t border-border py-10 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase tabular-nums">
          {String(index).padStart(2, "0")} &mdash; {eyebrow}
        </p>
        <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{title}</h2>
        {description ? (
          <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="flex items-start gap-2 text-sm font-medium text-destructive">
      <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}
