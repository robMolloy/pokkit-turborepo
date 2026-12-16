import { Card as ShadcnCard, Checkbox, cn } from "@repo/pokkit-shadcn";
import * as React from "react";

const cornerCheckboxClassName = cn(
  "absolute top-0 right-0 z-10 size-8 -translate-y-1/2 translate-x-1/2 rounded-full border-2 bg-card shadow-md",
  "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
);

/** Grid wrapper with padding so corner selectors are not clipped at grid edges. */
export const CardGrid = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    className={cn(
      "grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center overflow-visible pt-3 pr-3",
      className,
    )}
    {...props}
  />
);

type CardProps = React.ComponentProps<typeof ShadcnCard> &
  (
    | {
        checkbox: true;
        checkboxProps: React.ComponentProps<typeof Checkbox>;
      }
    | {
        checkbox?: false;
        checkboxProps?: never;
      }
  );

export const Card = (props: CardProps) => {
  const { className, onClick, children, checkbox, ...rest } = props;

  if (checkbox) {
    const { checkboxProps, ...cardProps } = rest as Extract<
      CardProps,
      { checkbox: true }
    >;
    const { className: checkboxClassName, onClick: onCheckboxClick, ...restCheckboxProps } =
      checkboxProps;

    return (
      <ShadcnCard
        className={cn(
          "relative overflow-visible",
          onClick && "cursor-pointer hover:bg-secondary",
          className,
        )}
        onClick={onClick}
        {...cardProps}
      >
        <Checkbox
          {...restCheckboxProps}
          className={cn(cornerCheckboxClassName, checkboxClassName)}
          onClick={(event) => {
            event.stopPropagation();
            onCheckboxClick?.(event);
          }}
        />
        {children}
      </ShadcnCard>
    );
  }

  return (
    <ShadcnCard className={className} onClick={onClick} {...rest}>
      {children}
    </ShadcnCard>
  );
};