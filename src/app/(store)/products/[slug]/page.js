import DetailPage from './DetailPage'
import { API_BASE_URL } from "@/lib/storeApi";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const res = await fetch(`${API_BASE_URL}/api/store/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!res.ok) return { title: "Product | Living Shapes" };
    const { product } = await res.json();
    return {
      title: `${product.title} | Living Shapes`,
      description: product.short_description || "",
    };
  } catch {
    return { title: "Product | Living Shapes" };
  }
}

function page() {
  return (
    <div><DetailPage/></div>
  )
}

export default page
