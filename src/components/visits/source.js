// De donde sale la cifra. Se aisla aqui porque el origen importa mas que el
// componente: un dominio que suene a contador lo filtran la prevencion de
// rastreo de Edge y cualquier bloqueador, y entonces no cuenta nada.
//
// Supabase no esta en esas listas porque no es un servicio de analitica, asi
// que funciona en cualquier navegador. Si no hay credenciales, se usa el
// contador publico, que cuenta en la mayoria pero no en todos.

const PUBLIC_BASE = 'https://abacus.jasoncameron.dev'
const PUBLIC_NS = 'jafcn09-portafolio'
const PUBLIC_KEY = 'visitas'

export const buildRequest = ({ count, env = {} }) => {
  const url = env.VITE_SUPABASE_URL
  // Supabase renombro la clave anonima a 'publicable'; se aceptan las dos.
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY

  if (url && key) {
    return {
      url: `${url}/rest/v1/rpc/${count ? 'increment_visits' : 'get_visits'}`,
      init: {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: key,
          Authorization: `Bearer ${key}`,
        },
        body: '{}',
      },
      read: (data) => (typeof data === 'number' ? data : data?.value),
    }
  }

  return {
    url: `${PUBLIC_BASE}/${count ? 'hit' : 'get'}/${PUBLIC_NS}/${PUBLIC_KEY}`,
    init: undefined,
    read: (data) => data?.value,
  }
}
