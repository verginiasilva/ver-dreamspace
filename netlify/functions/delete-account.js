// Netlify Function: /.netlify/functions/delete-account (ou /api/delete-account)
// Exclui de forma segura os arquivos privados, dados e conta do usuário autenticado.

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Supabase server credentials not configured' }) };
  }

  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Missing authorization token' }) };
  }

  try {
    // 1. Verificar token do usuário autenticado via Supabase Auth API
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: serviceKey,
      },
    });
    if (!userRes.ok) {
      return { statusCode: 401, body: JSON.stringify({ error: 'Invalid session' }) };
    }
    const user = await userRes.json();
    const userId = user.id;

    // 2. Remover arquivos privados do usuário no bucket dreamspace-private
    const listRes = await fetch(`${supabaseUrl}/storage/v1/object/list/dreamspace-private`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prefix: `${userId}/`, limit: 1000 }),
    });
    if (listRes.ok) {
      const files = await listRes.json();
      if (Array.isArray(files) && files.length > 0) {
        const paths = files.map((f) => `${userId}/${f.name}`);
        await fetch(`${supabaseUrl}/storage/v1/object/dreamspace-private`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${serviceKey}`,
            apikey: serviceKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prefixes: paths }),
        });
      }
    }

    // 3. Excluir usuário no Auth (cascateia para profiles e dreamspace_data)
    const delRes = await fetch(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
    });

    if (!delRes.ok) {
      const errText = await delRes.text();
      return { statusCode: 500, body: JSON.stringify({ error: errText }) };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deleted: true }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
