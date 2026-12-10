-- Race Day, a race car birthday postcard: same version, features and theme as Party Animals.
insert into templates (slug, name, description, current_version, supported_features, default_theme)
select 'race-day-birthday', 'Race Day', 'Children''s birthday postcard: it flips to one screen with a smiling race car, start lights, flags and a trophy, the details, directions and the reply.', current_version, supported_features, default_theme
from templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
