export const site = {
  name: "GGF Media & Entertainment",
  short: "GGF",
  project: "GGF Rural Cinema Network",
  tagline: "Bringing cinema to every village.",
  cin: "U72200AS2025NPL027736",
  email: "gokulgramaya@gmail.com",
  address: ["Near Pulibor, Jorhat", "Assam 785007, India"],
  // TODO: set the WhatsApp business number (digits only, with country code, e.g. "91XXXXXXXXXX").
  // While it is empty the WhatsApp links are hidden instead of pointing nowhere.
  whatsappNumber: "",
};

export const whatsappUrl = site.whatsappNumber ? `https://wa.me/${site.whatsappNumber}` : null;

export const nav = [
  { href: "/about", label: "About" },
  { href: "/#how", label: "How it works" },
  { href: "/screenings", label: "Screenings" },
  { href: "/producers", label: "Producers" },
  { href: "/contact", label: "Contact" },
];

export const partnerTypes = [
  "Self Help Group (SHG)",
  "Joint Liability Group (JLG)",
  "Youth group",
  "Social organisation",
  "Cultural organisation",
  "Cooperative",
  "Other local organisation",
];

export const mapsUrl = "https://www.google.com/maps/search/?api=1&query=Pulibor%2C%20Jorhat%2C%20Assam%20785007";
