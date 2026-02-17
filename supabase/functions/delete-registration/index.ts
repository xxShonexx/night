import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Samo POST dozvoljen" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { id } = await req.json();

    if (!id) {
      return new Response(
        JSON.stringify({ error: "ID je obavezan" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // First fetch the registration so we know which files to delete from VPS
    const { data: registration, error: fetchErr } = await supabase
      .from("registrations")
      .select("photos")
      .eq("id", id)
      .single();

    if (fetchErr) {
      return new Response(
        JSON.stringify({ error: "Greška pri učitavanju prijave: " + fetchErr.message }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const photos: string[] = Array.isArray(registration?.photos) ? registration.photos : [];

    // Delete DB row
    const { error } = await supabase.from("registrations").delete().eq("id", id);

    if (error) {
      return new Response(
        JSON.stringify({ error: "Greška pri brisanju: " + error.message }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Tell VPS to delete files (best-effort)
    try {
      if (photos.length > 0) {
        const vpsUrl = Deno.env.get("VPS_URL") || "";
        if (vpsUrl) {
          await fetch(`${vpsUrl.replace(/\/$/, "")}/api/delete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ urls: photos }),
          });
        }
      }
    } catch (e) {
      console.warn("Neuspelo brisanje fajlova na VPS:", e.message);
    }

    return new Response(
      JSON.stringify({ success: true, message: "Prijava obrisana" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
