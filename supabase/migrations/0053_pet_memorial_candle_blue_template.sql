-- Pet Memorial Candle Blue Sky: the memorial page under a blue sky. Same version, features and theme as Party Animals.
insert into templates (slug, name, description, current_version, supported_features, default_theme)
select 'pet-memorial-candle-blue', 'Pet Memorial Candle Blue Sky', 'A memorial for a beloved pet under a calm blue sky: their photo in soft sunlight, your words, and a candle that family and friends light. Shared with one link.', current_version, supported_features, default_theme
from templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
