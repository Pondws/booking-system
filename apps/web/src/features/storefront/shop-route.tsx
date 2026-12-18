"use client";

import { useParams } from "next/navigation";
import { ShopView } from "./shop-view";

export function ShopRoute() {
  const { slug } = useParams<{ slug: string }>();
  
  return <ShopView slug={slug} />;
}