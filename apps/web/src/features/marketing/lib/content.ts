export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.parthpatel25.wearly";

export const SITE_TITLE = "Wearly: Wear, Rent, Repeat";

export const SITE_DESCRIPTION =
  "Rent occasion wear from people near you. Pick a two-day rental window, arrange a public meetup, wear it for the moment, and hand it back.";

export const NAV_LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#occasions", label: "Occasions" },
  { href: "/#app", label: "The app" },
] as const;

export const SECTION_STOPS = {
  app: "04 / The app",
  handover: "02 / The handover",
  idea: "01 / The idea",
  invitations: "03 / The invitations",
  studios: "05 / The studios",
} as const;

export const HERO_FACTS = ["Two-day rental window", "Public meetup"] as const;

export const STUDIOS = [
  {
    alt: "Timetrix landing page hero reading We build simple mobile and web applications",
    blurDataURL:
      "data:image/webp;base64,UklGRjIAAABXRUJQVlA4ICYAAACQAQCdASoQAAoAA8BgJaQAAudPjMAA/vaC/P7e1/v71XwDNMAAAA==",
    description:
      "Straightforward, user-friendly digital products that solve real problems without unnecessary complexity.",
    eyebrow: "05 / The maker",
    href: "https://www.timetrix.in/",
    image: "/marketing/studios-timetrix.webp",
    label: "Timetrix",
    role: "Maker of Wearly",
    services: ["Mobile apps", "Web apps", "Product design"],
    tagline: "Simple mobile & web applications.",
  },
  {
    alt: "CiertoLab landing page hero reading We design, build and run software, with mobile app previews",
    blurDataURL:
      "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAACwAQCdASoQAAoAA8BgJZwAAu0H6qQAAP7yO8DHBTLsGC0PG66Rd0pfTCRYuqnrJEL3gheXP7Zmiiquq84Zr5G/fhU0A+RKWuQAAA==",
    description:
      "One senior team for design, web apps, mobile apps, AI features, automation and cloud.",
    eyebrow: "06 / The partner studio",
    href: "https://www.ciertolab.in/",
    image: "/marketing/studios-ciertolab.webp",
    label: "CiertoLab",
    role: "Partner studio",
    services: ["Web & mobile", "AI & automation", "Cloud & DevOps"],
    tagline: "We design, build and run software.",
  },
] as const;

export const STATEMENT_POINTS = [
  {
    description:
      "A look for the night without a permanent place in your closet.",
    term: "For the occasion",
  },
  {
    description:
      "Fewer one-time buys, more room for the pieces you reach for every week.",
    term: "For the wardrobe",
  },
] as const;

export const STEPS = [
  {
    description:
      "Browse by occasion, search and filter for the look, and keep favourites close for later.",
    number: "01",
    title: "Find the piece",
  },
  {
    description:
      "Pick a two-day rental window in one tap, then agree on a public meetup for the handover.",
    number: "02",
    title: "Book two days",
  },
  {
    description:
      "Collect it in person, wear it for the occasion, and return it at the meetup when the two days are up.",
    number: "03",
    title: "Wear it, hand it back",
  },
] as const;

export const OCCASIONS = [
  {
    alt: "A white lace wedding gown and veil displayed on a dress form in a bedroom",
    cellClass: "lg:col-span-5 lg:col-start-1 lg:row-start-1",
    height: 1200,
    image: "/marketing/occasion-weddings.webp",
    line: "Dressed for the ceremony, the photos and the dance floor.",
    number: "01",
    title: "Weddings",
    width: 800,
  },
  {
    alt: "A couple holding hands outdoors in warm evening light",
    cellClass: "lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mt-24",
    height: 667,
    image: "/marketing/occasion-engagements.webp",
    line: "Something considered for the celebration and the photos you keep.",
    number: "02",
    title: "Engagements",
    width: 1000,
  },
  {
    alt: "Two models wearing red sequinned occasion outfits under a bright sky",
    cellClass: "lg:col-span-4 lg:col-start-1 lg:row-start-2",
    height: 1200,
    image: "/marketing/occasion-parties.webp",
    line: "A look with a little more drama, for the nights that ask for it.",
    number: "03",
    title: "Parties",
    width: 800,
  },
  {
    alt: "Friends raising glasses of wine in a toast",
    cellClass: "lg:col-span-5 lg:col-start-7 lg:row-start-2 lg:mt-20",
    height: 800,
    image: "/marketing/occasion-celebrations.webp",
    line: "Birthdays, anniversaries and graduations: toast in something new to you.",
    number: "04",
    title: "Celebrations",
    width: 1200,
  },
  {
    alt: "A model wearing a purple and gold embroidered saree against a red backdrop",
    cellClass: "lg:col-span-4 lg:col-start-5 lg:row-start-3",
    height: 1200,
    image: "/marketing/occasion-special.webp",
    line: "For the moments that do not fit a category, rent the piece made for them.",
    number: "05",
    title: "Special occasions",
    width: 800,
  },
] as const;

export const APP_HIGHLIGHTS = [
  {
    description: "Search, filter and save the pieces you want to come back to.",
    title: "Find it your way",
  },
  {
    description: "Two days, chosen straight from the calendar in one tap.",
    title: "Two days, one tap",
  },
  {
    description: "Handover and return happen face to face in a public place.",
    title: "Meet in person",
  },
] as const;
