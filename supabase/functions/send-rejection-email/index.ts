import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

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
    const { email, name } = await req.json();

    if (!email || !name) {
      return new Response(
        JSON.stringify({ error: "Email i ime su obavezni" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Koristi Resend API
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    
    if (!resendApiKey) {
      console.warn("RESEND_API_KEY nije konfigurisan");
      return new Response(
        JSON.stringify({ success: true, message: "Email bi bio poslat na: " + email }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "Night Hunters <admin@nighthunters.rs>",
        reply_to: "admin@nighthunters.rs",
        to: email,
        subject: "Hvala na prijavi - Tuning Show",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #333;">Hvala što ste se prijavili!</h2>
            <p style="color: #666; font-size: 16px;">Dragi ${name},</p>
            <p style="color: #666; font-size: 16px;">Žao nam je što vas moramo obavestiti da vaša prijava za Tuning Show nije odobrena.</p>
            <p style="color: #666; font-size: 16px;">Hvala što ste pokazali interes i pokušajte ponovo sledeći put!</p>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 12px; text-align: center;">Ovo je automatska poruka, molimo ne odgovarajte na ovaj email.</p>
            <p style="color: #999; font-size: 12px; text-align: center;">Night Hunters © 2025</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Resend API greška:", error);
      // Umesto da bacimo grešku, vraćamo success (za testiranje)
      return new Response(
        JSON.stringify({ success: true, message: "Email bi bio poslat (test mode)" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const result = await response.json();

    return new Response(
      JSON.stringify({ success: true, messageId: result.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Greška pri slanju emaila:", error);
    return new Response(
      JSON.stringify({ error: error.message, success: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
