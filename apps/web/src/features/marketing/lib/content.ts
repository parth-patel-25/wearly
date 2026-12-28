export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.parthpatel25.wearly";

export const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#occasions", label: "Occasions" },
  { href: "#app", label: "The app" },
] as const;

export const STEPS = [
  {
    description:
      "Browse by occasion, search and filter for a look that fits the moment, and keep favourites close.",
    number: "01",
    title: "Find the piece",
  },
  {
    description:
      "Pick a two-day rental window in one tap and agree on a public meetup for handover.",
    number: "02",
    title: "Choose your window",
  },
  {
    description:
      "Collect it in person, wear it for the occasion, and return it at the meetup.",
    number: "03",
    title: "Wear it, hand it back",
  },
] as const;

export const OCCASIONS = [
  {
    alt: "A white wedding dress hanging against a soft neutral wall",
    cardClass: "sm:col-span-2 lg:col-span-5",
    height: 1200,
    image: "/marketing/occasion-weddings.webp",
    line: "Dressed for the ceremony, the photos and the dance floor.",
    mediaClass: "aspect-4/5",
    title: "Weddings",
    width: 800,
  },
  {
    alt: "A couple standing close together in warm evening light",
    cardClass: "lg:col-span-7",
    height: 667,
    image: "/marketing/occasion-engagements.webp",
    line: "Something considered for the celebration — and the photos you keep.",
    mediaClass: "aspect-4/3",
    title: "Engagements",
    width: 1000,
  },
  {
    alt: "Two models in red occasion outfits against a studio backdrop",
    cardClass: "lg:col-span-4",
    height: 1200,
    image: "/marketing/occasion-parties.webp",
    line: "A look with a little more drama, for the nights that ask for it.",
    mediaClass: "aspect-4/5",
    title: "Parties",
    width: 800,
  },
  {
    alt: "Flutes of champagne raised in a celebratory toast",
    cardClass: "lg:col-span-4 lg:self-center",
    height: 800,
    image: "/marketing/occasion-celebrations.webp",
    line: "Birthdays, anniversaries and graduations: toast in something new to you.",
    mediaClass: "aspect-4/3",
    title: "Celebrations",
    width: 1200,
  },
  {
    alt: "A model wearing an embroidered occasion saree",
    cardClass: "lg:col-span-4",
    height: 1200,
    image: "/marketing/occasion-special.webp",
    line: "For the moments that don't fit a category — rent the piece made for them.",
    mediaClass: "aspect-4/5",
    title: "Special occasions",
    width: 800,
  },
] as const;

export const APP_HIGHLIGHTS = [
  {
    description:
      "Browse by occasion, search and filter for the piece, and save favourites for later.",
    title: "Find it your way",
  },
  {
    description: "Choose a two-day rental window straight from the calendar.",
    title: "Two days, one tap",
  },
  {
    description: "Handover and return happen face to face at a public meetup.",
    title: "Meet in person",
  },
] as const;

export const SITE_DESCRIPTION =
  "Rent occasion wear from people near you. Pick a two-day rental window, arrange a public meetup, wear it for the moment and hand it back.";
