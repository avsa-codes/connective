export const WEBSITE_DESIGN_OPTIONS = {
  CLOTHING: {
    colorTheme: [
      "Classic Ivory",
      "Modern Black",
      "Natural Earth",
      "Burgundy Elegance",
      "Minimal White",
    ],
    fontStyle: ["Elegant", "Modern", "Editorial", "Classic"],
    layout: ["Editorial", "Minimal", "Contemporary", "Classic"],
    catalogueDisplay: [
      "Classic Grid",
      "Large Imagery",
      "Minimal Catalogue",
      "Editorial Grid",
    ],
    headerStyle: [
      "Minimal",
      "Classic Navigation",
      "Expanded Navigation",
    ],
    buttonStyle: ["Solid", "Outlined", "Text-link"],
    footerStyle: ["Light", "Dark", "Editorial"],
  },
  SALON_SPA_WELLNESS: {
    colorTheme: [
      "Soft Luxury",
      "Modern Black",
      "Natural Wellness",
      "Blush Beauty",
      "Clean Minimal",
    ],
    fontStyle: ["Elegant", "Modern", "Editorial", "Classic"],
    layout: ["Editorial", "Minimal", "Contemporary", "Classic"],
    catalogueDisplay: [
      "Classic Service Grid",
      "Large Imagery",
      "Minimal Service Menu",
      "Editorial Service Display",
    ],
    headerStyle: [
      "Minimal",
      "Classic Navigation",
      "Expanded Navigation",
    ],
    buttonStyle: ["Solid", "Outlined", "Text-link"],
    footerStyle: ["Light", "Dark", "Editorial"],
  },
} as const;

export type WebsiteCategory = keyof typeof WEBSITE_DESIGN_OPTIONS;

type OptionsFor<C extends WebsiteCategory> =
  (typeof WEBSITE_DESIGN_OPTIONS)[C];

export type WebsiteDesignConfig<C extends WebsiteCategory = WebsiteCategory> = {
  category: C;
  colorTheme: OptionsFor<C>["colorTheme"][number];
  fontStyle: OptionsFor<C>["fontStyle"][number];
  layout: OptionsFor<C>["layout"][number];
  catalogueDisplay: OptionsFor<C>["catalogueDisplay"][number];
  headerStyle: OptionsFor<C>["headerStyle"][number];
  buttonStyle: OptionsFor<C>["buttonStyle"][number];
  footerStyle: OptionsFor<C>["footerStyle"][number];
};


export * from './website-content.schema.js';