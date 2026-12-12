import axios from "axios";

// Environment variable with fallback to production Render backend URL
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://manohar-custome-api.onrender.com"
).replace(/\/$/, "");

// Regex to detect 24-character hexadecimal MongoDB ObjectIds
const hex24Regex = /^[0-9a-fA-F]{24}$/;

/**
 * Resolves a single menu item from the API response into a standardized format.
 * Prevents raw MongoDB ObjectIds from leaking to the UI.
 */
export function resolveMenuItem(item) {
  if (!item) return null;

  const type = item.type || "category";
  let displayName = "";
  let slug = "";
  let href = "#";

  if (type === "category") {
    // Extract populated category object
    const catObj =
      typeof item.category === "object" && item.category !== null
        ? item.category
        : typeof item.categoryId === "object" && item.categoryId !== null
          ? item.categoryId
          : null;

    const catName = catObj?.name || catObj?.title;

    if (catName && typeof catName === "string" && catName.trim()) {
      displayName = catName.trim();
    } else if (
      item.title &&
      typeof item.title === "string" &&
      !hex24Regex.test(item.title.trim())
    ) {
      displayName = item.title.trim();
    } else {
      displayName = "Category";
    }

    slug =
      catObj?.slug ||
      item.slug ||
      (typeof item.url === "string" ? item.url.replace(/^\/shop\//, "").replace(/^\//, "") : "");

    href = slug ? `/shop/${slug}` : item.url && item.url !== "#" ? item.url : "#";
  } else if (type === "collection") {
    // Extract populated collection object
    const colObj =
      typeof item.collection === "object" && item.collection !== null
        ? item.collection
        : typeof item.collectionId === "object" && item.collectionId !== null
          ? item.collectionId
          : null;

    const colName = colObj?.name || colObj?.title;

    if (colName && typeof colName === "string" && colName.trim()) {
      displayName = colName.trim();
    } else if (
      item.title &&
      typeof item.title === "string" &&
      !hex24Regex.test(item.title.trim())
    ) {
      displayName = item.title.trim();
    } else {
      displayName = "Collection";
    }

    slug =
      colObj?.slug ||
      item.slug ||
      (typeof item.url === "string" ? item.url.replace(/^\/shop\//, "").replace(/^\//, "") : "");

    // Existing website collection route maps to /shop/[slug]
    href = slug ? `/shop/${slug}` : item.url && item.url !== "#" ? item.url : "#";
  } else {
    // link or custom menu item
    if (
      item.title &&
      typeof item.title === "string" &&
      !hex24Regex.test(item.title.trim())
    ) {
      displayName = item.title.trim();
    } else if (
      item.name &&
      typeof item.name === "string" &&
      !hex24Regex.test(item.name.trim())
    ) {
      displayName = item.name.trim();
    } else {
      displayName = "Link";
    }

    href = item.url || "#";
  }

  return {
    _id: item._id || (slug ? `menu-${slug}` : `item-${Math.random().toString(36).slice(2)}`),
    title: item.title,
    displayName,
    type,
    slug,
    href,
    sortOrder: typeof item.sortOrder === "number" ? item.sortOrder : 0,
    isActive: item.isActive !== false,
    parentId: item.parentId || null,
    children: [],
  };
}

/**
 * Builds a multi-level hierarchical tree from flat API menu items,
 * sorting all nodes by sortOrder at each level.
 */
export function buildMenuTree(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) return [];

  // Filter active items and resolve them
  const activeItems = rawItems
    .map(resolveMenuItem)
    .filter((item) => item && item.isActive);

  // Initial sort by sortOrder
  activeItems.sort((a, b) => a.sortOrder - b.sortOrder);

  const map = new Map();
  const roots = [];

  for (const item of activeItems) {
    map.set(item._id, item);
  }

  for (const item of activeItems) {
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId).children.push(item);
    } else {
      roots.push(item);
    }
  }

  // Ensure all child branches are sorted by sortOrder
  for (const item of map.values()) {
    if (item.children.length > 1) {
      item.children.sort((a, b) => a.sortOrder - b.sortOrder);
    }
  }

  // Ensure roots are sorted by sortOrder
  roots.sort((a, b) => a.sortOrder - b.sortOrder);

  return roots;
}

/**
 * Converts the existing hardcoded menuData into the standardized tree schema
 * for zero-layout-jump initial render and offline fallback.
 */
export function convertLegacyMenuDataToTree(legacyData) {
  if (!Array.isArray(legacyData)) return [];

  return legacyData.map((menu, index) => {
    const handle = menu.handle || "";
    const href = handle ? `/shop/${handle}` : "#";

    const children = [];

    if (Array.isArray(menu.categories)) {
      menu.categories.forEach((cat, catIdx) => {
        const catHandle = cat.handle || "";
        const catHref = catHandle ? `/shop/${catHandle}` : href;
        const subItems = [];

        if (Array.isArray(cat.items)) {
          cat.items.forEach((sub, subIdx) => {
            subItems.push({
              _id: `legacy-${index}-${catIdx}-${subIdx}`,
              displayName: sub.name || sub.title || "",
              type: "category",
              slug: sub.handle || "",
              href: sub.handle ? `/shop/${sub.handle}` : "#",
              sortOrder: subIdx,
              isActive: true,
              children: [],
            });
          });
        }

        children.push({
          _id: `legacy-${index}-${catIdx}`,
          displayName: cat.title || "",
          type: "category",
          slug: catHandle,
          href: catHref,
          sortOrder: catIdx,
          isActive: true,
          children: subItems,
        });
      });
    } else if (Array.isArray(menu.items)) {
      menu.items.forEach((item, itemIdx) => {
        children.push({
          _id: `legacy-${index}-${itemIdx}`,
          displayName: item.name || item.title || "",
          type: menu.title === "Collections" ? "collection" : "category",
          slug: item.handle || "",
          href: item.handle ? `/shop/${item.handle}` : "#",
          sortOrder: itemIdx,
          isActive: true,
          children: [],
        });
      });
    }

    return {
      _id: `legacy-root-${index}`,
      displayName: menu.title || "",
      type: menu.title === "Collections" ? "link" : "category",
      slug: handle,
      href,
      sortOrder: index,
      isActive: true,
      children,
    };
  });
}

/**
 * Fetches the Header Menu from POST /api/menu/header.
 * Gracefully returns null on any error without throwing.
 */
export async function fetchHeaderMenu() {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/menu/header`,
      {},
      {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
      }
    );

    const res = response?.data;
    const rawItems =
      res?.data?.items ||
      res?.result?.items ||
      res?.items ||
      (Array.isArray(res?.data) ? res.data : null) ||
      [];

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return null;
    }

    const tree = buildMenuTree(rawItems);
    return tree.length > 0 ? tree : null;
  } catch (error) {
    console.warn("Failed to fetch header menu from API, falling back to cached/default menu:", error?.message);
    return null;
  }
}
