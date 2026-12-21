import { Card as ShadcnCard, cn } from "@repo/pokkit-shadcn";
import * as React from "react";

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

type CardProps = React.ComponentProps<typeof ShadcnCard> & {
  topRight?: React.ReactNode;
};

export const Card = (props: CardProps) => {
  const { className, onClick, children, topRight, ...rest } = props;

  return (
    <ShadcnCard
      className={cn(
        topRight && "relative overflow-visible",
        onClick && "cursor-pointer hover:bg-secondary",
        className,
      )}
      onClick={onClick}
      {...rest}
    >
      {topRight ? <div className="absolute top-0 right-0 z-10">{topRight}</div> : null}
      {children}
    </ShadcnCard>
  );
};