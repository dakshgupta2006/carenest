import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ADMIN_NAME = "Daksh Gupta";

/**
 * One-time bootstrap: grants the calling user the admin role ONLY if no admin
 * exists yet. After the first admin is created this endpoint refuses.
 */
export const claimAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { count, error: countError } = await supabaseAdmin
      .from("user_roles")
      .select("*", { count: "exact", head: true })
      .eq("role", "admin");
    if (countError) throw countError;
    if ((count ?? 0) > 0) throw new Error("An administrator already exists.");

    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    if (roleError) throw roleError;

    await supabaseAdmin.from("profiles").update({ full_name: ADMIN_NAME }).eq("id", context.userId);
    await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      user_metadata: { full_name: ADMIN_NAME },
    });

    return { ok: true, name: ADMIN_NAME };
  });
