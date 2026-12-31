-- Semilla curricular alineada con src/content/*.json
-- Las lecciones completas viven en Git; esta semilla publica las tres rutas y el mapa M0–M7.

insert into public.tracks (slug, title, description, language, order_index, is_published)
values
  ('python-3-14', 'Tronco Python 3.14', 'Ruta principal desde cero hasta laboratorios calificados.', 'python', 1, true),
  ('java-25', 'Puente y especialización Java 25 LTS', 'Transferencia desde Python hacia Java 25 con JEP 512.', 'java', 2, true),
  ('csharp-14', 'Puente y especialización C# 14 / .NET 10', 'Transferencia hacia C# 14 sobre .NET 10 LTS.', 'csharp', 3, true)
on conflict (slug) do update
set title = excluded.title,
    description = excluded.description,
    language = excluded.language,
    order_index = excluded.order_index,
    is_published = excluded.is_published;
