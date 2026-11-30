import { Spinner } from "@/components/ui/spinner";

const tileOpacity = [1, 0.7, 0.7, 0.45];

/**
 * The whole-screen loading state: the HUB mark (as on the home-screen icon and launch
 * screen) with a spinner. Shown while the first screen of a visit loads.
 */
export function AppLoading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8">
      <div aria-hidden="true" className="grid grid-cols-2 gap-2">
        {tileOpacity.map((opacity, index) => (
          <span key={index} className="size-7 rounded-[9px] bg-foreground" style={{ opacity }} />
        ))}
      </div>
      <Spinner className="size-5 text-muted-foreground" />
    </div>
  );
}
