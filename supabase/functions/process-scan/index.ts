// @ts-nocheck — This file runs in Supabase's Deno runtime, not Vite/Node.
// supabase/functions/process-scan/index.ts
// Deploy: supabase functions deploy process-scan
//
// This Edge Function is called by the ESP32 QR scanner.
// It receives a scanned_id (employee_number or student_number)
// and a device_id, then calls the process_scan SQL function.
//
// NOTE: This file runs in Deno (Supabase Edge Functions runtime),
//       NOT in the Vite/React build. It is excluded from tsconfig.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

        const supabase = createClient(supabaseUrl, supabaseKey);

        const { scanned_id, device_id } = await req.json();

        if (!scanned_id) {
            return new Response(
                JSON.stringify({ error: 'scanned_id is required' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // Call the process_scan SQL function
        const { data, error } = await supabase.rpc('process_scan', {
            p_scanned_id: scanned_id,
            p_device_id: device_id ?? 'unknown',
        });

        if (error) {
            return new Response(
                JSON.stringify({ error: error.message }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        return new Response(
            JSON.stringify(data),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (err) {
        return new Response(
            JSON.stringify({ error: err.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
});
