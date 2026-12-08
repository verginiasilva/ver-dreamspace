// Netlify Function: /.netlify/functions/public-config (ou /api/public-config)
// Retorna apenas a URL e a chave pública anon do Supabase configuradas no Netlify.
exports.handler = async () => {
  const url = process.env.SUPABASE_URL || '';
  const anonKey = process.env.SUPABASE_ANON_KEY || '';

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify({
      configured: Boolean(url && anonKey),
      supabaseUrl: url,
      supabaseAnonKey: anonKey,
    }),
  };
};
