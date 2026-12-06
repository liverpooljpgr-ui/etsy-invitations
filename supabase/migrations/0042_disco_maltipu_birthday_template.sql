-- "Disco Maltipu Birthday" (slug disco-maltipu-birthday): a girls' birthday invitation. A maltipoo with a glass of wine, sunglasses and a tiara on a white cover
-- (disco balls, foil balloons, a cake); tapped, silver confetti covers the screen and falls away to the date with three maltipoos on swinging wrecking balls,
-- then the place under a chandelier, then a disco floor with a legendary night and the reply window ("i am totally in 100%" or not, and notes to the host).
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'disco-maltipu-birthday', 'Disco Maltipu Birthday', 'Girls'' birthday invitation: a maltipoo with a glass of wine, wrecking balls, a disco floor and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'christmas-party'
on conflict (slug) do nothing;
