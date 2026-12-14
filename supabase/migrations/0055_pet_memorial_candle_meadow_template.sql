-- Pet Memorial Candle Rainbow Meadow: the memorial page in a flower meadow. Same version, features and theme as Party Animals.
insert into templates (slug, name, description, current_version, supported_features, default_theme)
select 'pet-memorial-candle-meadow', 'Pet Memorial Candle Rainbow Meadow', 'A memorial for a beloved pet in a flower meadow under a rainbow: their photo, your words, and a candle that family and friends light. Shared with one link.', current_version, supported_features, default_theme
from templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
