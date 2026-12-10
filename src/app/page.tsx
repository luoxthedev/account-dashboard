import { Dashboard } from "@/components/dashboard/dashboard";
import { isPasswordProtectionEnabled } from "@/lib/auth";
import { PLATFORMS } from "@/lib/platforms/config";

export default function HomePage() {
  const platforms = Object.values(PLATFORMS);

  return (
    <Dashboard
      initialAccounts={[]}
      platforms={platforms}
      passwordProtected={isPasswordProtectionEnabled()}
    />
  );
}