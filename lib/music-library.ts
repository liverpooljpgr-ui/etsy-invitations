import { cityDesign } from "@/lib/designs/city";
import { POSTCARD_DESIGNS, postcardDesign } from "@/lib/designs/postcard";

/** Songs every customer can pick without uploading their own (files live in public/music). */
export type LibrarySong = { id: string; name: string; url: string; /** seconds: the guest's page starts the song here (and goes back here when it ends), skipping a slow beginning */ start?: number; /** only offered for this design (the Christmas party has its own songs) */ only?: string };

export const MUSIC_LIBRARY: readonly LibrarySong[] = [
  { id: "wildflower", name: "Wildflower", url: "/music/wildflower.mp3" },
  { id: "forever-begins", name: "Forever Begins", url: "/music/forever-begins.mp3" },
  { id: "petals", name: "Petals", url: "/music/petals.mp3" },
  { id: "golden-hour", name: "Golden Hour", url: "/music/golden-hour.mp3" },
  { id: "first-dance", name: "First Dance", url: "/music/first-dance.mp3" },
  // the Christmas party (slug christmas-party) has its own five songs
  { id: "christmas-spirit", name: "Christmas Spirit", url: "/music/christmas-spirit.mp3", only: "christmas-party" },
  { id: "winter-glow", name: "Winter Glow", url: "/music/winter-glow.mp3", only: "christmas-party" },
  { id: "silent-night-piano", name: "Silent Night (Piano)", url: "/music/silent-night-piano.mp3", only: "christmas-party" },
  { id: "jingle-evening", name: "Jingle Evening", url: "/music/jingle-evening.mp3", only: "christmas-party" },
  { id: "fireside-acoustic", name: "Fireside Acoustic", url: "/music/fireside-acoustic.mp3", only: "christmas-party" },
  // Christmas Paris also has a French Christmas song (Pixabay, "En route pour Noël" by Fayette35), first in its list
  // Green Christmas Door has its own two songs (Pixabay, "Holiday Christmas Music" by vjgalaxy), first in its list
  { id: "holiday-christmas-music-1", name: "Holiday Christmas Music I", url: "/music/holiday-christmas-music-1.mp3", only: "green-christmas-door" },
  { id: "holiday-christmas-music-8", name: "Holiday Christmas Music II", url: "/music/holiday-christmas-music-8.mp3", only: "green-christmas-door" },
  // Christmas Brown Door: its own serenade (Pixabay, "The Crooner's Christmas Serenade" by Djovan), first in its list and played when the host chooses nothing
  { id: "christmas-serenade", name: "The Crooner's Christmas Serenade", url: "/music/christmas-serenade.mp3", only: "christmas-brown-door" },
  // Birthday Maltipoo: its own song (Pixabay, "Epic Piano Movie Ballad" by JuliusH, free under the Pixabay Content License), first in its list and played when the host chooses nothing
  { id: "epic-piano-movie-ballad", name: "Epic Piano Movie Ballad", url: "/music/epic-piano-movie-ballad.mp3", start: 10.5, only: "disco-maltipu-birthday" },
  { id: "celestial-freedom", name: "Celestial Freedom", url: "/music/celestial-freedom.mp3", start: 28, only: "disco-maltipu-birthday" }, // Pixabay, Djovan (the file Tamara chose)
  { id: "emotional-piano-epic-strings", name: "Emotional Piano Epic Strings", url: "/music/emotional-piano-epic-strings.mp3", start: 12, only: "disco-maltipu-birthday" }, // Pixabay, _musicdream_
  // each postcard's own songs (lib/designs/postcard); one song may serve several postcards
  ...[...new Map(POSTCARD_DESIGNS.flatMap((d) => d.songs.map((s) => [s.id, { id: s.id, name: s.name, url: `/music/${s.id}.mp3`, only: "postcard" }] as const))).values()],
  { id: "en-route-pour-noel", name: "En route pour Noël", url: "/music/en-route-pour-noel.mp3", only: "christmas-paris" },
];

/** The song a design plays when the host has chosen none (Christmas Brown Door and Birthday Maltipoo have one). */
export const defaultSong = (template: string | undefined): LibrarySong | null => (template === "christmas-brown-door" ? MUSIC_LIBRARY.find((s) => s.id === "christmas-serenade") ?? null : template === "disco-maltipu-birthday" ? MUSIC_LIBRARY.find((s) => s.id === "epic-piano-movie-ballad") ?? null : null);

/** The songs a design offers: the Christmas party only its own songs, every other design the general ones. */
export function songsFor(template: string | undefined): LibrarySong[] {
  if (template === "green-christmas-door") return MUSIC_LIBRARY.filter((s) => s.only === "green-christmas-door"); // only its own two songs
  if (template === "christmas-brown-door") return MUSIC_LIBRARY.filter((s) => s.only === "christmas-brown-door").concat(MUSIC_LIBRARY.filter((s) => s.only === "green-christmas-door")); // its serenade and the door songs
  if (template === "disco-maltipu-birthday") return MUSIC_LIBRARY.filter((s) => s.only === "disco-maltipu-birthday"); // only its own three songs
  const card = postcardDesign(template);
  if (card) return card.songs.flatMap((song) => MUSIC_LIBRARY.filter((s) => s.id === song.id)); // only its own songs
  const city = cityDesign(template);
  if (city) return city.songGroups.flatMap((group) => MUSIC_LIBRARY.filter((s) => s.only === group));
  return MUSIC_LIBRARY.filter((s) => (template === "christmas-party" || template === "christmas-velvet" || template === "green-christmas-door" ? s.only === "christmas-party" : !s.only));
}

/** Where a song of the library starts on a guest's page (0 for an uploaded song or one that plays from its beginning). */
export const songStart = (url: string): number => MUSIC_LIBRARY.find((s) => s.url === url)?.start ?? 0;
