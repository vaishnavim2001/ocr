import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PULSE_API_KEY = Deno.env.get('PULSE_API_KEY');
    
    if (!PULSE_API_KEY) {
      console.error('PULSE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get the form data from the request
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      console.error('No file provided in request');
      return new Response(
        JSON.stringify({ error: 'No file provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Processing file: ${file.name}, size: ${file.size}, type: ${file.type}`);

    // Create new FormData for the Pulse API
    const pulseFormData = new FormData();
    pulseFormData.append('file', file);

    // Call the Pulse API
    console.log('Calling Pulse API...');
    const response = await fetch('https://dev.api.runpulse.com/extract', {
      method: 'POST',
      headers: {
        'x-api-key': PULSE_API_KEY,
      },
      body: pulseFormData,
    });

    console.log(`Pulse API response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Pulse API error: ${errorText}`);
      return new Response(
        JSON.stringify({ error: `Pulse API error: ${response.status}`, details: errorText }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('Pulse API response received successfully');

    // Check if response contains S3 URL for large documents
    if (data.response_url) {
      console.log('Fetching full response from S3...');
      const s3Response = await fetch(data.response_url);
      if (s3Response.ok) {
        const fullData = await s3Response.json();
        return new Response(
          JSON.stringify(fullData),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Edge function error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
