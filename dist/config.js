// Ntoma public runtime configuration.
//
// Everything here ships to the browser and must be PUBLIC.
//  * supabasePublishableKey is a public, RLS-bound key — it is NOT a secret.
//  * Never place a service-role key, an AI provider key, or the shared test
//    password in this file.
//
// Set these to your own project/worker before deploying a copy.
window.NTOMA_CONFIG = {
  supabaseUrl: 'https://rpvgbmbarzsbelhbzxni.supabase.co',
  supabasePublishableKey: 'sb_publishable_OKo8J-ZsmDuWxlpFEdXI2w_ZjihdwxW',
  gatewayUrl: 'https://ntoma-gateway.jaydenlaryea19.workers.dev',
};
