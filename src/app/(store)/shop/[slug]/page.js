// app/shop/[slug]/page.jsx

import Shop from "./Shop";
import { API_BASE_URL } from "@/lib/storeApi";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const res = await fetch(`${API_BASE_URL}/api/store/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collection: slug, limit: 1 }),
      cache: "no-store",
    });
    const data = await res.json();
    const title = data?.collection?.title;
    return {
      title: title ? `${title} | Living Shapes` : "Shop | Living Shapes",
      description: data?.collection?.description || "",
    };
  } catch {
    return { title: "Shop | Living Shapes" };
  }
}

export default function Page() {
  return <Shop />;
}
