import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const instagram = formData.get("instagram") as string;
    const email = formData.get("email") as string;
    const vehicle = formData.get("vehicle") as string;
    const description = formData.get("description") as string;
    const consent = formData.get("consent") === "true";

    // Validate
    if (!name?.trim() || !email?.trim()) {
      return new Response(JSON.stringify({ error: "Ime i email su obavezni." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!consent) {
      return new Response(JSON.stringify({ error: "Morate prihvatiti uslove." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Upload photos to VPS
    const uploadFormData = new FormData();
    
    for (let i = 0; i < 4; i++) {
      const file = formData.get(`photo_${i}`) as File | null;
      if (!file) continue;
      uploadFormData.append("files", file);
    }

    // Pošalji slike na VPS server
    const uploadResponse = await fetch(
      `${Deno.env.get("VPS_URL")}/api/upload`,
      {
        method: "POST",
        body: uploadFormData,
      }
    );

    if (!uploadResponse.ok) {
      throw new Error("Greška pri upload-u slika na VPS");
    }

    const uploadData = await uploadResponse.json();
    
    if (!uploadData.success || !uploadData.urls) {
      throw new Error("VPS nije vratio URL-ove slika");
    }

    const photoUrls = uploadData.urls;

    // Save to DB
    const { data, error } = await supabase.from("registrations").insert({
      name: name.trim(),
      instagram: instagram?.trim() || null,
      email: email.trim(),
      vehicle: vehicle?.trim() || null,
      description: description?.trim() || null,
      photos: photoUrls,
      consent,
      status: "new",
    }).select().single();

    if (error) throw error;

    return new Response(JSON.stringify({ success: true, id: data.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
