/* ==========================================================================
   DreamSpace — Supabase Client & Private Storage Helper
   ========================================================================== */

const SupabaseService = {
  client: null,
  configured: false,
  currentUser: null,

  async init() {
    let url = window.DREAMSPACE_CONFIG?.supabaseUrl || '';
    let key = window.DREAMSPACE_CONFIG?.supabaseAnonKey || '';

    if (!url || !key) {
      try {
        const res = await fetch('/api/public-config', { cache: 'no-store' });
        if (res.ok) {
          const cfg = await res.json();
          if (cfg.configured) {
            url = cfg.supabaseUrl;
            key = cfg.supabaseAnonKey;
          }
        }
      } catch {
        // Ambiente local sem Netlify Functions
      }
    }

    if (url && key && window.supabase?.createClient) {
      this.client = window.supabase.createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      this.configured = true;
    }
    return this.configured;
  },

  async uploadPrivateImage(file, folder = 'uploads') {
    if (!this.client || !this.currentUser) return null;
    const ext = (file.name?.split('.').pop() || 'png').toLowerCase();
    const path = `${this.currentUser.id}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await this.client.storage.from('dreamspace-private').upload(path, file, {
      upsert: false,
      contentType: file.type || 'image/png',
    });
    if (error) throw error;
    return path;
  },

  async getSignedUrl(path, expiresIn = 3600) {
    if (!this.client || !path) return '';
    if (path.startsWith('data:') || path.startsWith('http')) return path;
    const { data, error } = await this.client.storage.from('dreamspace-private').createSignedUrl(path, expiresIn);
    if (error) return '';
    return data?.signedUrl || '';
  },
};
