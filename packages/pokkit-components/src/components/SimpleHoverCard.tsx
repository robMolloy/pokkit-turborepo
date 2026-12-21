import { HoverCard, HoverCardContent, HoverCardTrigger } from "@repo/pokkit-shadcn";

export const SimpleHoverCard = (p: { children: React.ReactNode; trigger: React.ReactNode }) => {
  return (
    <HoverCard openDelay={10}>
      <HoverCardTrigger>{p.trigger}</HoverCardTrigger>
      <HoverCardContent
        side="bottom"
        avoidCollisions={false}
        onClick={(event) => event.stopPropagation()}
        className="w-96"
      >
        {p.children}
      </HoverCardContent>
    </HoverCard>
  );
};
