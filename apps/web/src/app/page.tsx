import { redirect } from "next/navigation";

export default function Home() {
  const slug = process.env.DEFAULT_SHOP_SLUG;
  if (!slug) throw new Error("DEFAULT_SHOP_SLUG is not set");
  redirect(`/shops/${encodeURIComponent(slug)}`);
}
