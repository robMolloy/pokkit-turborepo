import { Card, Checkbox, cn } from "@repo/pokkit-shadcn";
import * as React from "react";

const cornerCheckboxClassName = cn(
  "absolute top-0 right-0 z-10 size-8 -translate-y-1/2 translate-x-1/2 rounded-full border-2 bg-card shadow-md",
  "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
);

/** Grid wrapper with padding so corner selectors are not clipped at grid edges. */
export const SelectCardGrid = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    className={cn(
      "grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center overflow-visible pt-3 pr-3",
      className,
    )}
    {...props}
  />
);

type SelectCardProps = Omit<React.ComponentProps<typeof Card>, "onClick"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  selectAriaLabel: string;
  onCardClick?: React.MouseEventHandler<HTMLDivElement>;
};

export const SelectCard = ({
  checked,
  onCheckedChange,
  selectAriaLabel,
  onCardClick,
  className,
  children,
  ...cardProps
}: SelectCardProps) => {
  return (
    <Card
      className={cn(
        "relative overflow-visible",
        onCardClick && "cursor-pointer hover:bg-secondary",
        className,
      )}
      onClick={onCardClick}
      {...cardProps}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => {
          if (value === "indeterminate") return;
          onCheckedChange(value);
        }}
        onClick={(event) => event.stopPropagation()}
        aria-label={selectAriaLabel}
        className={cornerCheckboxClassName}
      />
      {children}
    </Card>
  );
};