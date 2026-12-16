import { CustomIcon } from "./CustomIcon";

export const Header = (p: {
  Left?: React.ReactNode;
  Right?: React.ReactNode;
  Center?: React.ReactNode;
  /** When true, shows a spinner in the top-right of the header. Defaults to true until wired to app state. */
  loading?: boolean;
}) => {
  const loading = p.loading ?? true;

  return (
    <header className="bg-background/95 sticky top-0 z-50 w-full border-b backdrop-blur">
      <div className="flex h-14 flex-1 items-center justify-between px-6">
        <span className="flex-1">{p.Left}</span>

        <span>{p.Center}</span>

        <span className="flex flex-1 items-center justify-end gap-2">
          <span>{p.Right}</span>
          {loading ? (
            <CustomIcon
              iconName="Loader"
              size="sm"
              className="text-muted-foreground animate-spin"
              aria-label="Loading"
            />
          ) : null}
        </span>
      </div>
    </header>
  );
};
