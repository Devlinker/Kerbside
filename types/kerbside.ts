export type SizeOption = "XS" | "S" | "M" | "L" | "XL";

export interface NavLinkItem {
  label: string;
  href: string;
  sectionIndex: number;
}

export interface GarmentItem {
  thumbClass: "g-zip" | "g-jeans" | "g-tee" | "g-jacket";
  name: string;
  meta: string;
  price: number;
}

export interface RunwayLook {
  id: number;
  lookLabel: string;
  name: string;
  modelMetaLine1: string;
  modelMetaLine2: string;
  tag1: string;
  tag2: string;
  primaryGarment: GarmentItem;
  secondaryGarment: GarmentItem;
  totalPrice: number;
}

export interface RunwayModelItem {
  index: number;
  className: string;
  ariaLabel: string;
}

export interface DropProduct {
  id: number;
  cardClass: "c1" | "c2" | "c3" | "c4";
  categoryLabel: string;
  title: string;
  price: number;
  ariaLabel: string;
}

export type ProductCategory = "Bottoms" | "Tops" | "Hoodies" | "Outerwear";

export type ProductCollection = "Drop 01" | "Archive" | "Campaign 02";

export type ProductColorName =
  | "Mid Blue"
  | "Washed Grey"
  | "Washed Black"
  | "Stone"
  | "Cobalt"
  | "Faded Olive";

export type ProductImageVariant =
  | "jeans"
  | "tee"
  | "zip"
  | "jacket";

export type ShopSortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "newest";

export interface ShopProduct {
  id: string;
  sku: string;
  categoryIndex: number;
  category: ProductCategory;
  collection: ProductCollection;
  title: string;
  subtitle: string;
  price: number;
  compareAtPrice?: number;
  color: ProductColorName;
  colorHex: string;
  imageVariant: ProductImageVariant;
  imageFilter: string;
  badge?: "New" | "Limited" | "Archive" | "Sold Out";
  sizes: SizeOption[];
  inStock: boolean;
  isFeatured: boolean;
  releaseOrder: number;
  fit: string;
  material: string;
  ariaLabel: string;
}

export interface BagLineItem {
  product: ShopProduct;
  size: SizeOption;
  quantity: number;
}


