import { Suspense } from "react";

import { AppLoading } from "@/components/platform/app-loading";
import { TapSounds } from "@/components/platform/tap-sounds";
import { requireUser } from "@/platform/auth/require-user";

/** Everything under (platform) is private: nothing below renders until the user passes. */
async function AuthGate({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}

/**
 * The proxy redirects early; AuthGate is the real check. It waits on the Auth server, so
 * it streams in behind a loading screen instead of leaving the first visit blank.
 */
export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TapSounds />
      <Suspense fallback={<AppLoading />}>
        <AuthGate>{children}</AuthGate>
      </Suspense>
    </>
  );
}
