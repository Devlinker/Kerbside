import type { Metadata } from "next";
import "./shop.css";
import { ShopExperience } from "@/components/shop/ShopExperience";

export const metadata: Metadata = {
  title: "Shop — Kerbside",
  description:
    "Browse the full Kerbside Drop 01, Archive, and Campaign 02 streetwear catalog with filters and pagination.",
};

export default function ShopPage() {
  return <ShopExperience />;
}

