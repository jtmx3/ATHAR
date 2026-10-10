import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type ChoiceCardProps = Omit<React.ComponentProps<"input">, "type"> & {
  type: "radio" | "checkbox";
  label: React.ReactNode;
  description?: React.ReactNode;
  adornment?: React.ReactNode;
  compact?: boolean;
};

export function ChoiceCard({
  type,
  label,
  description,
  adornment,
  compact = false,
  className,
  ...inputProps
}: ChoiceCardProps) {
  return (
    <label
      className={cn(
        "group flex cursor-pointer items-start gap-3 rounded-md border border-border bg-card text-left transition-colors",
        "hover:border-primary/40",
        "has-[input:checked]:border-primary has-[input:checked]:bg-primary/5",
        "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-muted/40 has-[input:disabled]:hover:border-border",
        compact ? "min-h-12 items-center px-4 py-3" : "p-4",
        className,
      )}
    >
      <input type={type} className="sr-only" {...inputProps} />
      <span
        aria-hidden="true"
        className={cn(
          "flex size-5 shrink-0 items-center justify-center border border-input bg-background text-primary-foreground transition-colors",
          type === "radio" ? "rounded-full" : "rounded-sm",
          !compact && "mt-0.5",
          "group-has-[input:checked]:border-primary group-has-[input:checked]:bg-primary",
          "group-has-[input:disabled]:opacity-50",
        )}
      >
        <CheckIcon className="size-3.5 opacity-0 group-has-[input:checked]:opacity-100" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2 font-medium text-foreground group-has-[input:disabled]:text-muted-foreground">
          {label}
          {adornment}
        </span>
        {description ? (
          <span className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
