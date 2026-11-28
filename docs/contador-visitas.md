# Contador de visitas

## Por qué Supabase y no un servicio de contadores

Los bloqueadores y la prevención de rastreo de Edge filtran **por dominio**.
Un servicio que se anuncia como contador de visitas está en todas esas listas,
así que su petición se bloquea y la visita no se cuenta. No es un fallo del
código: es dónde vive el contador.

Supabase no está en esas listas porque no es un servicio de analítica. Funciona
en cualquier navegador, y además el dato es tuyo.

## SQL

Pegar en el editor SQL de Supabase. Es idempotente: se puede ejecutar varias
veces sin romper nada.

```sql
-- Una sola fila. El contador se actualiza con un UPDATE atomico, que Postgres
-- serializa con un bloqueo de fila: dos visitas simultaneas no se pisan.
create table if not exists public.visits (
  id         smallint     primary key default 1,
  total      bigint       not null default 0,
  updated_at timestamptz  not null default now(),
  constraint visits_una_fila check (id = 1)
);

insert into public.visits (id) values (1)
on conflict (id) do nothing;

-- Suma una visita y devuelve el total. El upsert la hace autorreparable: si la
-- fila no existiera, la crea en lugar de devolver vacio.
create or replace function public.increment_visits()
returns bigint
language sql
security definer
set search_path = public
as $$
  insert into public.visits as v (id, total, updated_at)
  values (1, 1, now())
  on conflict (id) do update
    set total = v.total + 1,
        updated_at = now()
  returning total;
$$;

-- Solo lee. `stable` permite a Postgres optimizarla; coalesce evita devolver
-- nulo si alguien vaciara la tabla.
create or replace function public.get_visits()
returns bigint
language sql
security definer
stable
set search_path = public
as $$
  select coalesce((select total from public.visits where id = 1), 0);
$$;

-- La tabla queda cerrada: sin politicas y con RLS activo, nadie la toca
-- directamente. Solo se llega por las dos funciones.
alter table public.visits enable row level security;
revoke all on table public.visits from anon, authenticated;

grant execute on function public.increment_visits() to anon, authenticated;
grant execute on function public.get_visits()       to anon, authenticated;
```

## Variables

En `.env`, ya añadidas:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

Solo lo que lleva el prefijo `VITE_` llega al navegador. **`SUPABASE_SECRET_KEY`
no lo lleva y no debe llevarlo nunca**: con ella se salta cualquier política de
seguridad. Hay un test que falla si aparece en el código o en el bundle.

Vite lee el `.env` al arrancar, así que tras cambiarlo hay que reiniciar
`npm run dev`.

## Límites, dichos de frente

- El endpoint es público: alguien decidido puede inflar la cifra llamándolo en
  bucle. Evitarlo requiere limitar por IP en una Edge Function.
- Esto **no es analítica**. Si quieres saber de dónde viene la gente y qué lee,
  eso se consigue desplegando en Cloudflare Pages, Vercel o Netlify, donde
  cuenta el servidor y no hay nada que bloquear.

## Por qué la clave publicable se ve, y por qué no pasa nada

En un sitio estático **no hay forma de ocultarla**: el navegador tiene que
enviarla para hablar con Supabase, así que viaja en el bundle y cualquiera la
lee con las herramientas de desarrollo. Está diseñada así: es un identificador
público, no una contraseña. Comprobado en el bundle de este proyecto:

```
no aparece  SUPABASE_SECRET_KEY        <- la que importa
EXPUESTA    SUPABASE_PUBLISHABLE_KEY   <- inevitable, y correcto
EXPUESTA    SUPABASE_URL               <- inevitable, y correcto
```

Lo que protege la base de datos no es esconder la clave, es lo que esa clave
**puede hacer**. Con el SQL de arriba aplicado:

- La tabla tiene RLS activo y **ninguna política**, así que con esa clave no se
  puede leer ni escribir directamente.
- Solo hay dos funciones ejecutables, y lo único que hacen es sumar uno y leer
  un número.
- El daño máximo de alguien con esa clave es inflar el contador, que ya es
  público de todos modos.

Para comprobarlo tú mismo, con la clave publicable:

```bash
set -a && . ./.env && set +a
curl -s "$SUPABASE_URL/rest/v1/visits?select=*" \
  -H "apikey: $SUPABASE_PUBLISHABLE_KEY"
# Debe devolver [] o un error de permisos, nunca los datos.
```

La única manera de que la clave no viaje al navegador es que la petición la
haga un servidor. Eso significa salir de GitHub Pages: una función en Cloudflare
Workers, Vercel o Netlify que guarde la clave de su lado. Es una decisión de
alojamiento, no de código.
