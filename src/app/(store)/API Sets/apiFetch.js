import { API_BASE_URL } from "@/lib/storeApi";

// Homepage "Pouf Up Your Space" slider — products from the admin backend.
// Never blocks the page: 5s timeout and an empty list if the backend is down.
const fetchProducts = async (collection, limit) => {
  const res = await fetch(`${API_BASE_URL}/api/store/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection, limit }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.products || [];
};

const poufUpSpace = async () => {
  try {
    const poufs = await fetchProducts("poufs", 10);
    return poufs.length ? poufs : await fetchProducts("all", 10);
  } catch (err) {
    console.error("Homepage products could not be loaded:", err.message);
    return [];
  }
};

export { poufUpSpace };
