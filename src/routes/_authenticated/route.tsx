import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: AuthenticatedLayout,
});

// Leave room at the bottom of every signed-in page for the phone/tablet navigation bar.
function AuthenticatedLayout() {
  return (
    <>
      <div className="pb-24 lg:pb-0">
        <Outlet />
      </div>
      <BottomNav />
    </>
  );
}
