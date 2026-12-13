import type { Metadata } from "next";
import { Manrope, Libre_Caslon_Text, Rouge_Script, Jost, Oranienbaum, Pinyon_Script, Ephesis, Marcellus, Barlow_Semi_Condensed, Mrs_Saint_Delafield, Alex_Brush, Mea_Culpa, Playfair_Display, Cormorant_SC, Elsie_Swash_Caps, WindSong, Allison, Cormorant_Garamond, Imperial_Script, Lora, Birthstone_Bounce, Berkshire_Swash, Gloock, DM_Serif_Display, Spicy_Rice, Chewy, Gaegu, Nunito, Delius_Swash_Caps, Delius, Dancing_Script, Quicksand, Cherry_Swash, Courgette, Comfortaa, Cinzel_Decorative, Great_Vibes, Rye, Alfa_Slab_One, Roboto_Slab, Orbitron, Baloo_2, Exo_2, Racing_Sans_One, Russo_One, Barlow_Condensed, Fraunces, Nunito_Sans } from "next/font/google";
import "./globals.css";
import "./templates/mono-script.css";
import "./templates/cupid-script.css";
import "./templates/lilac-script.css";
import "./templates/sage-forest.css";
import "./templates/christmas-party.css";
import "./templates/christmas-velvet.css";
import "./templates/peach-website.css";
import "./templates/burgundy-olive-website.css";
import "./templates/chandelier-garden-website.css";
import "./templates/country-dahlia-wedding-website.css";
import "./templates/christmas-gift.css";
import "./templates/birthday-maltipu.css";
import "./templates/postcard.css";

const serif = Oranienbaum({ variable: "--font-serif", subsets: ["latin", "latin-ext", "cyrillic"], weight: "400" });
const script = Pinyon_Script({ variable: "--font-script", subsets: ["latin"], weight: "400" });
const sans = Jost({ variable: "--font-sans", subsets: ["latin"] });
// Platform UI (the invitation itself keeps its own fonts): Manrope for text and labels, Libre Caslon for headings, Rouge Script for accents
const ui = Manrope({ variable: "--font-ui", subsets: ["latin", "latin-ext", "cyrillic"] });
const head = Libre_Caslon_Text({ variable: "--font-head", subsets: ["latin", "latin-ext"], weight: ["400", "700"] });
const accent = Rouge_Script({ variable: "--font-accent", subsets: ["latin"], weight: "400" });

// "White Roses" invitation: a thin handwritten script, a flared serif for headings and a light, narrow sans
const wrScript = Ephesis({ variable: "--font-wr-script", subsets: ["latin"], weight: "400" });
const wrHead = Marcellus({ variable: "--font-wr-head", subsets: ["latin", "latin-ext"], weight: "400" });
const wrBody = Barlow_Semi_Condensed({ variable: "--font-wr-body", subsets: ["latin", "latin-ext", "vietnamese"], weight: ["300", "400", "600"] });

// "Mono Script" invitation (app/templates/mono-script.css): Mrs Saint Delafield for the handwritten words, Jost (--font-sans) for the spaced capitals
const msScript = Mrs_Saint_Delafield({ variable: "--font-ms-script", subsets: ["latin"], weight: "400" });
// the handwritten words of the Cupid Script invitation (app/templates/cupid-script.css)
// the handwritten words of the Lilac Script invitation (app/templates/lilac-script.css)
const meaCulpa = Mea_Culpa({ variable: "--font-mea-culpa", subsets: ["latin"], weight: "400" });
// "Sage Garden" invitation (app/templates/sage-forest.css): Playfair Display (lining figures) for the spaced capitals, the italic lines and the big day number
const sfSerif = Playfair_Display({ variable: "--font-sf-serif", subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"] });
// "Christmas party" invitation (app/templates/christmas-party.css): Cormorant SC for the headings (small capitals), Mrs Saint Delafield for the handwritten lines
const xmHead = Cormorant_SC({ variable: "--font-xm-head", subsets: ["latin", "latin-ext", "cyrillic"], weight: ["500", "600", "700"] });
const xmBig = Elsie_Swash_Caps({ variable: "--font-xm-big", subsets: ["latin", "latin-ext"], weight: "900" });
const xmWind = WindSong({ variable: "--font-xm-wind", subsets: ["latin"], weight: "500" });
const allison = Allison({ variable: "--font-allison", subsets: ["latin"], weight: "400" });
// Peach Website: Imperial Script for the title and the section names of the details page
const imperial = Imperial_Script({ variable: "--font-imperial", subsets: ["latin"], weight: "400" });
const xmGaramond = Cormorant_Garamond({ variable: "--font-xm-garamond", subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"] });
// the Christmas gift invitation: Lora for all its words (except the Amore Christmas titles)
const lora = Lora({ variable: "--font-lora", subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"] });
const bounce = Birthstone_Bounce({ variable: "--font-bounce", subsets: ["latin", "latin-ext"], weight: "500" }); // Christmas Paris: the cover title
const spicy = Spicy_Rice({ variable: "--font-spicy", subsets: ["latin", "latin-ext"], weight: "400" }); // Green Christmas Door: the titles on its card
const dmSerif = DM_Serif_Display({ variable: "--font-dmserif", subsets: ["latin", "latin-ext"], weight: "400", style: ["normal", "italic"] }); // Christmas Chicago: the title
const gloock = Gloock({ variable: "--font-gloock", subsets: ["latin", "latin-ext"], weight: "400" }); // Christmas New York: the title
const berkshire = Berkshire_Swash({ variable: "--font-berkshire", subsets: ["latin", "latin-ext"], weight: "400" }); // Christmas Paris: the titles
const alexBrush = Alex_Brush({ variable: "--font-alex-brush", subsets: ["latin", "latin-ext"], weight: "400" });
// Party Animals postcard (app/templates/postcard.css): Chewy for the title and the name, Gaegu for the small playful lines, Nunito for the facts
const chewy = Chewy({ variable: "--font-chewy", subsets: ["latin"], weight: "400" });
const gaegu = Gaegu({ variable: "--font-gaegu", subsets: ["latin"], weight: "700" });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin", "latin-ext", "cyrillic"] });
// Unicorn Magic postcard: Delius Swash Caps for the title, Dancing Script Bold for the name, Delius for the small lines, Quicksand Medium for the date and the address
const deliusSwash = Delius_Swash_Caps({ variable: "--font-delius-swash", subsets: ["latin"], weight: "400" });
const delius = Delius({ variable: "--font-delius", subsets: ["latin"], weight: "400" });
const dancing = Dancing_Script({ variable: "--font-dancing", subsets: ["latin", "latin-ext"], weight: "700" });
const quicksand = Quicksand({ variable: "--font-quicksand", subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"] });
// Mermaid Tale postcard: Cherry Swash Bold for the title, Courgette for the name, Comfortaa (SemiBold small lines, Regular date and address)
const cherry = Cherry_Swash({ variable: "--font-cherry-swash", subsets: ["latin", "latin-ext"], weight: "700" });
const courgette = Courgette({ variable: "--font-courgette", subsets: ["latin", "latin-ext"], weight: "400" });
const comfortaa = Comfortaa({ variable: "--font-comfortaa", subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "600", "700"] });
// Princess Castle postcard: Cinzel Decorative Bold for the title, Great Vibes for the name, Cormorant Garamond (--font-xm-garamond) for the rest
const cinzelDeco = Cinzel_Decorative({ variable: "--font-cinzel-deco", subsets: ["latin", "latin-ext"], weight: "700" });
const greatVibes = Great_Vibes({ variable: "--font-great-vibes", subsets: ["latin", "latin-ext", "cyrillic"], weight: "400" });
// Dino Adventure postcard: Rye for the title, Alfa Slab One for the name, Roboto Slab (SemiBold small lines, Regular date and address)
const rye = Rye({ variable: "--font-rye", subsets: ["latin", "latin-ext"], weight: "400" });
const alfa = Alfa_Slab_One({ variable: "--font-alfa", subsets: ["latin", "latin-ext"], weight: "400" });
// Little Astronaut postcard: Orbitron for the title, Baloo 2 for the name, Exo 2 (SemiBold small lines, Regular date and address)
const orbitron = Orbitron({ variable: "--font-orbitron", subsets: ["latin"], weight: ["600", "700", "800"] });
const baloo2 = Baloo_2({ variable: "--font-baloo2", subsets: ["latin", "latin-ext"], weight: ["600", "700", "800"] });
const exo2 = Exo_2({ variable: "--font-exo2", subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"] });
// Race Day postcard: Racing Sans One for the title, Russo One for the name, Barlow Condensed for the rest
const racingSans = Racing_Sans_One({ variable: "--font-racing-sans", subsets: ["latin"], weight: "400" });
const russo = Russo_One({ variable: "--font-russo", subsets: ["latin"], weight: "400" });
const barlowC = Barlow_Condensed({ variable: "--font-barlow-c", subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"] });
// Pet memorial: Fraunces for the pet's name, Nunito Sans for the words
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin", "latin-ext"], weight: ["500", "600"] });
const nunitoSans = Nunito_Sans({ variable: "--font-nunito-sans", subsets: ["latin", "latin-ext"], weight: ["400", "600", "700"] });
const robotoSlab = Roboto_Slab({ variable: "--font-roboto-slab", subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "PIXELINVITE",
  description: "Interactive digital invitations",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${script.variable} ${sans.variable} ${ui.variable} ${head.variable} ${accent.variable} ${wrScript.variable} ${wrHead.variable} ${wrBody.variable} ${msScript.variable} ${alexBrush.variable} ${meaCulpa.variable} ${xmHead.variable} ${xmBig.variable} ${xmGaramond.variable} ${allison.variable} ${imperial.variable} ${xmWind.variable} ${sfSerif.variable} ${lora.variable} ${bounce.variable} ${berkshire.variable} ${gloock.variable} ${dmSerif.variable} ${spicy.variable} ${chewy.variable} ${gaegu.variable} ${nunito.variable} ${deliusSwash.variable} ${delius.variable} ${dancing.variable} ${quicksand.variable} ${cherry.variable} ${courgette.variable} ${comfortaa.variable} ${cinzelDeco.variable} ${greatVibes.variable} ${rye.variable} ${alfa.variable} ${robotoSlab.variable} ${orbitron.variable} ${baloo2.variable} ${exo2.variable} ${racingSans.variable} ${russo.variable} ${barlowC.variable} ${fraunces.variable} ${nunitoSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
