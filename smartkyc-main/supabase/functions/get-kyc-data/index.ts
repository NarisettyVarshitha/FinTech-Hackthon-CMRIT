import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const apiKey = url.searchParams.get("api_key");

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "api_key parameter is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Look up the API key
    const { data: keyData, error: keyError } = await supabase
      .from("api_keys")
      .select("*")
      .eq("api_key", apiKey)
      .eq("is_active", true)
      .single();

    if (keyError || !keyData) {
      return new Response(
        JSON.stringify({ error: "Invalid or inactive API key" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check expiry
    if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ error: "API key has expired" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = keyData.user_id;
    const allowedFields = keyData.allowed_fields as string[];

    // Fetch profile and KYC data
    const [profileRes, kycRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", userId).single(),
      supabase.from("kyc_data").select("*").eq("user_id", userId).maybeSingle(),
    ]);

    const profile = profileRes.data || {};
    const kyc = kycRes.data || {};

    // Build response with only allowed fields
    const allData: Record<string, any> = {
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone,
      gender: profile.gender,
      dob: profile.dob,
      address: profile.address,
      aadhaar_number: kyc.aadhaar_number,
      pan_number: kyc.pan_number,
      father_name: kyc.father_name,
      mother_name: kyc.mother_name,
    };

    const result: Record<string, any> = {};
    for (const field of allowedFields) {
      if (field in allData) {
        result[field] = allData[field];
      }
    }

    // Log consent
    await supabase.from("consent_logs").insert({
      user_id: userId,
      api_key_id: keyData.id,
      action: "accessed",
      fields_shared: allowedFields,
      requester_info: {
        ip: req.headers.get("x-forwarded-for") || "unknown",
        user_agent: req.headers.get("user-agent") || "unknown",
        timestamp: new Date().toISOString(),
      },
    });

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
