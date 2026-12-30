import type {
  DropProduct,
  NavLinkItem,
  RunwayLook,
  RunwayModelItem,
  SizeOption,
} from "@/types/kerbside";

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Shop", href: "/shop", sectionIndex: 2 },
  { label: "Collection", href: "#drop", sectionIndex: 2 },
  { label: "Runway", href: "#runway", sectionIndex: 1 },
  { label: "Campaigns", href: "#campaign", sectionIndex: 4 },
  { label: "About", href: "#campaign", sectionIndex: 4 },
];

export const SIZES: SizeOption[] = ["XS", "S", "M", "L", "XL"];

export const RUNWAY_MODELS: RunwayModelItem[] = [
  {
    index: 0,
    className: "model m-denim",
    ariaLabel: "Look 3: denim trucker jacket and baggy jeans",
  },
  {
    index: 1,
    className: "model m-hood",
    ariaLabel: "Look 1: archive hoodie and cargo pants",
  },
  {
    index: 2,
    className: "model m-tee",
    ariaLabel: "Look 2: boxy tee, beanie and baggy jeans",
  },
];

export const RUNWAY_LOOKS: RunwayLook[] = [
  {
    id: 0,
    lookLabel: "Look 1 / Drop 01",
    name: "Archive Hoodie",
    modelMetaLine1: "Example model\u00A0 185 cm · 72 kg",
    modelMetaLine2: "Wears L tee / XL hoodie",
    tag1: "Archive hoodie",
    tag2: "Cargo pant",
    primaryGarment: {
      thumbClass: "g-zip",
      name: "Archive Zip Hoodie",
      meta: "Washed Grey · $165",
      price: 165,
    },
    secondaryGarment: {
      thumbClass: "g-jeans",
      name: "Baggy Denim Jeans",
      meta: "Mid Blue · $175",
      price: 175,
    },
    totalPrice: 340,
  },
  {
    id: 1,
    lookLabel: "Look 2 / Drop 01",
    name: "Kerb Skate Tee",
    modelMetaLine1: "Example model\u00A0 182 cm · 70 kg",
    modelMetaLine2: "Wears L tee / M jeans",
    tag1: "Boxy tee",
    tag2: "Baggy jeans",
    primaryGarment: {
      thumbClass: "g-tee",
      name: "Boxy Tee",
      meta: "Washed Grey · $95",
      price: 95,
    },
    secondaryGarment: {
      thumbClass: "g-jeans",
      name: "Baggy Denim Jeans",
      meta: "Mid Blue · $175",
      price: 175,
    },
    totalPrice: 270,
  },
  {
    id: 2,
    lookLabel: "Look 3 / Drop 01",
    name: "Denim Trucker",
    modelMetaLine1: "Example model\u00A0 184 cm · 74 kg",
    modelMetaLine2: "Wears L jacket / M jeans",
    tag1: "Trucker jacket",
    tag2: "Baggy jeans",
    primaryGarment: {
      thumbClass: "g-jacket",
      name: "Denim Trucker",
      meta: "Mid Blue · $185",
      price: 185,
    },
    secondaryGarment: {
      thumbClass: "g-jeans",
      name: "Baggy Denim Jeans",
      meta: "Mid Blue · $175",
      price: 175,
    },
    totalPrice: 360,
  },
];

export const DROP_PRODUCTS: DropProduct[] = [
  {
    id: 1,
    cardClass: "c1",
    categoryLabel: "1 / Bottoms",
    title: "Baggy Denim Jeans",
    price: 175,
    ariaLabel: "Baggy denim jeans",
  },
  {
    id: 2,
    cardClass: "c2",
    categoryLabel: "2 / Tops",
    title: "Boxy Tee",
    price: 95,
    ariaLabel: "Boxy tee",
  },
  {
    id: 3,
    cardClass: "c3",
    categoryLabel: "3 / Hoodies",
    title: "Archive Zip Hoodie",
    price: 165,
    ariaLabel: "Archive zip hoodie",
  },
  {
    id: 4,
    cardClass: "c4",
    categoryLabel: "4 / Outerwear",
    title: "Denim Trucker",
    price: 185,
    ariaLabel: "Denim trucker jacket",
  },
];

