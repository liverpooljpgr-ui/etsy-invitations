-- Pet Memorial Candle: a memorial page with the pet's photo and a candle visitors light. Same version, features and theme as Party Animals.
insert into templates (slug, name, description, current_version, supported_features, default_theme)
select 'pet-memorial-candle', 'Pet Memorial Candle', 'A memorial for a beloved pet: their photo in golden sunlight, your words, and a candle that family and friends light. Shared with one link.', current_version, supported_features, default_theme
from templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
