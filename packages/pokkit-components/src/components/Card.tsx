import { Card as ShadcnCard, cn } from "@repo/pokkit-shadcn";
import * as React from "react";

/** Grid wrapper with padding so corner selectors are not clipped at grid edges. */
export const CardGrid = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    className={cn(
      "grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center overflow-visible p-3",
      className,
    )}
    {...props}
  />
);

type CardProps = React.ComponentProps<typeof ShadcnCard> & {
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
  bottomLeft?: React.ReactNode;
  bottomRight?: React.ReactNode;
};

export const Card = (props: CardProps) => {
  const { className, onClick, children, topLeft, topRight, bottomLeft, bottomRight, ...rest } =
    props;

  return (
    <ShadcnCard
      className={cn(
        "relative overflow-visible",
        onClick && "cursor-pointer hover:bg-secondary",
        className,
      )}
      onClick={onClick}
      {...rest}
    >
      {topLeft && (
        <div className="absolute top-0 left-0 z-10 -translate-x-1/2 -translate-y-1/2">{topLeft}</div>
      )}
      {topRight && <div className="absolute top-0 right-0 z-10">{topRight}</div>}
      {children}
      {bottomLeft && <div className="absolute bottom-0 left-0 z-10">{bottomLeft}</div>}
      {bottomRight && <div className="absolute bottom-0 right-0 z-10">{bottomRight}</div>}
    </ShadcnCard>
  );
};
