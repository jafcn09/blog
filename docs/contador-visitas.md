# Contador de visitas: cómo hacerlo fiable en cualquier navegador

## El problema

Un contador que vive en el navegador se puede bloquear, y los bloqueadores
filtran **por dominio**. La prevención de rastreo de Edge —activada de fábrica—
y cualquier extensión bloqueadora tienen en sus listas los dominios de
servicios de contador. Cuando bloquean la petición, esa visita no cuenta.

No es un fallo del código. Es dónde vive el contador.

## La solución

Usar un dominio que ninguna lista filtra. **Supabase** sirve: no es un servicio
de analítica, así que no está en esas listas, y además es tuyo — nadie lo cierra
ni lo infla.

El código ya está preparado. En cuanto existan las dos variables de entorno,
usa Supabase; si no, cae al contador público.

## Pasos

### 1. En Supabase, crear la tabla y las dos funciones

```sql
create table if not exists public.visits (
  id   int primary key default 1,
  total bigint not null default 0,
  check (id = 1)
);

insert into public.visits (id, total) values (1, 0)
on conflict (id) do nothing;

-- Suma una visita y devuelve el total.
create or replace function public.increment_visits()
returns bigint
language sql
security definer
set search_path = public
as $$
  update public.visits set total = total + 1 where id = 1
  returning total;
$$;

-- Solo lee, sin sumar.
create or replace function public.get_visits()
returns bigint
language sql
security definer
stable
set search_path = public
as $$
  select total from public.visits where id = 1;
$$;

-- La tabla queda cerrada: solo se toca a través de las funciones.
alter table public.visits enable row level security;

grant execute on function public.increment_visits() to anon;
grant execute on function public.get_visits() to anon;
```

### 2. Crear `.env.local` en la raíz del proyecto

```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU-CLAVE-ANON
```

La clave `anon` está pensada para viajar en el cliente: no es un secreto. Aun
así, `.env.local` no se versiona.

### 3. Reiniciar el servidor

```
npm run dev
```

Las variables de Vite se leen al arrancar, no en caliente.

## Lo que esto sí y no resuelve

**Sí:** cuenta en cualquier navegador, con o sin bloqueador, y el dato es tuyo.

**No:** el endpoint sigue siendo público, así que alguien decidido puede
inflarlo llamándolo en bucle. Para evitarlo haría falta limitar por IP en una
Edge Function, que es otro trabajo.

**Tampoco sustituye a la analítica.** Si lo que quieres es *saber* tu tráfico
—de dónde viene, qué secciones se leen—, eso se consigue desplegando en
Cloudflare Pages, Vercel o Netlify, donde cuenta el servidor y nada se puede
bloquear. Son dos cosas distintas: una es un dato para enseñar, la otra es
información para ti.
