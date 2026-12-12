"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import Lastmenu from "../common/Lastmenu";
import { LastMegamenu } from "../Data/menuData";

/**
 * Helper to organize children into a balanced layout matching existing design specifications.
 */
function getColumnLayout(activeItem) {
  if (!activeItem || !Array.isArray(activeItem.children) || activeItem.children.length === 0) {
    return null;
  }

  const children = activeItem.children;
  const hasSubCategories = children.some(
    (c) => Array.isArray(c.children) && c.children.length > 0
  );

  // Direct items with no sub-categories (e.g. Collections -> Echoes in Glass, Marble Studio)
  if (!hasSubCategories) {
    return {
      type: "direct",
      gridColsClass: "grid-cols-3",
      columns: [children],
      promoLayout: "grid",
    };
  }

  // 1 or 2 categories (e.g. Lighting, Kitchenware, New Arrival)
  if (children.length <= 2) {
    return {
      type: "categories",
      gridColsClass: "grid-cols-3",
      columns: children.map((c) => [c]),
      promoLayout: "grid",
    };
  }

  // Home Décor exact layout mapping (3 category columns + 1 promo column = 4 cols)
  const slug = (activeItem.slug || "").toLowerCase();
  const name = (activeItem.displayName || "").toLowerCase();

  if (slug === "home-decor" || name.includes("décor") || name.includes("decor")) {
    const col1 = children.slice(0, 1).concat(children.slice(7, 8)); // Vases, Bath
    const col2 = children.slice(1, 2).concat(children.slice(3, 5)); // Table Decor, Gardening, Pillows & Throws
    const col3 = children.slice(2, 3).concat(children.slice(5, 7), children.slice(8)); // Wall Decor, Mirrors, Baskets, Clocks
    return {
      type: "categories",
      gridColsClass: "grid-cols-4",
      columns: [col1, col2, col3],
      promoLayout: "vertical",
    };
  }

  // Furniture exact layout mapping (4 category columns + 1 promo column = 5 cols)
  if (slug === "furniture" || name === "furniture") {
    const col1 = [children[0]]; // Living Room
    const col2 = [children[1], children[4]].filter(Boolean); // Dining, Bar
    const col3 = [children[2], children[5]].filter(Boolean); // Bed Room, Office Furniture
    const col4 = [children[3], children[6]].filter(Boolean); // Outdoor, Restaurant
    if (children.length > 7) {
      children.slice(7).forEach((extra, i) => {
        if (i % 2 === 0) col3.push(extra);
        else col4.push(extra);
      });
    }
    return {
      type: "categories",
      gridColsClass: "grid-cols-5",
      columns: [col1, col2, col3, col4],
      promoLayout: "vertical",
    };
  }

  // 3 to 5 categories: 3 category cols + 1 promo col = 4 cols
  if (children.length <= 5) {
    const cols = [[], [], []];
    children.forEach((c, idx) => {
      cols[idx % 3].push(c);
    });
    return {
      type: "categories",
      gridColsClass: "grid-cols-4",
      columns: cols.filter((c) => c.length > 0),
      promoLayout: "vertical",
    };
  }

  // 6 or more categories: 4 category cols + 1 promo col = 5 cols
  const cols = [[], [], [], []];
  children.forEach((c, idx) => {
    cols[idx % 4].push(c);
  });
  return {
    type: "categories",
    gridColsClass: "grid-cols-5",
    columns: cols,
    promoLayout: "vertical",
  };
}

export default function MegaMenu({ activeItem, onClose }) {
  if (!activeItem) return null;

  const layout = getColumnLayout(activeItem);
  if (!layout) return null;

  const { type, gridColsClass, columns, promoLayout } = layout;

  return (
    <div className="w-full bg-white text-black pb-9 mt-5 shadow-xl">
      <div
        className={`w-[90%] mx-auto min-h-[500px] grid ${gridColsClass} border border-[#d6d6d6]`}
      >
        {type === "direct" ? (
          // Direct items column (e.g. Collections items)
          <div className="px-5 h-full pt-7 border-[#d6d6d6]">
            <div>
              <Link
                href={activeItem.href}
                onClick={onClose}
                className="relative block pb-2 border-b border-gray-300 after:absolute after:left-0 after:bottom-px after:h-px after:w-full after:bg-[#9F1D27] after:origin-right after:scale-x-0 after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 hover:text-[#9F1D27]"
              >
                <h3 className="pb-2 font-medium">{activeItem.displayName}</h3>
              </Link>
            </div>
            <div className="pt-5 flex flex-col gap-4">
              {columns[0].map((item, idx) => (
                <Link
                  key={item._id || idx}
                  href={item.href}
                  onClick={onClose}
                  className="relative w-fit text-[13px] text-gray-500 after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:bg-[#3B1E03] after:origin-right after:scale-x-0 after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 hover:text-black"
                >
                  {item.displayName}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          // Category columns with sub-items
          columns.map((columnGroup, colIdx) => (
            <div
              key={colIdx}
              className={`px-5 h-full pt-7 border-[#d6d6d6] flex flex-col ${
                columnGroup.length > 1 ? "justify-between" : ""
              } ${colIdx > 0 ? "border-s" : ""}`}
            >
              {columnGroup.map((category, catIdx) => (
                <div
                  key={category._id || catIdx}
                  className={columnGroup.length > 1 ? "h-[250px] mb-6 last:mb-0" : ""}
                >
                  <div>
                    <Link
                      href={category.href}
                      onClick={onClose}
                      className="relative block pb-2 border-b border-gray-300 after:absolute after:left-0 after:bottom-px after:h-px after:w-full after:bg-[#9F1D27] after:origin-right after:scale-x-0 after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 hover:text-[#9F1D27]"
                    >
                      <h3 className="pb-2 font-medium">{category.displayName}</h3>
                    </Link>
                  </div>
                  <div className="pt-5 flex flex-col gap-3">
                    {category.children && category.children.length > 0 ? (
                      category.children.map((subItem, subIdx) => (
                        <Link
                          key={subItem._id || subIdx}
                          href={subItem.href}
                          onClick={onClose}
                          className="relative w-fit text-[13px] text-gray-500 after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:bg-[#3B1E03] after:origin-right after:scale-x-0 after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 hover:text-black"
                        >
                          {subItem.displayName}
                        </Link>
                      ))
                    ) : (
                      <Link
                        href={category.href}
                        onClick={onClose}
                        className="relative w-fit text-[13px] text-gray-500 after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:bg-[#3B1E03] after:origin-right after:scale-x-0 after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100 hover:text-black"
                      >
                        Shop {category.displayName}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))
        )}

        {/* Rightmost Promo Section: Why You'll Love Us */}
        {promoLayout === "grid" ? (
          <div className="h-full overflow-hidden border-s border-[#d6d6d6]">
            <h3 className="py-3 text-center font-bold text-sm">Why You'll Love Us</h3>
            <div className="bg-[#FFF8F5] px-5 grid grid-cols-2 md:grid-cols-3 h-5/6 items-center justify-evenly gap-4">
              {LastMegamenu.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div>
                    <Image
                      src={item.Image}
                      alt={item.content}
                      width={32}
                      height={32}
                      className="w-8 h-8 object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#A45B38]">
                      {item.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full border-s border-[#d6d6d6]">
            <h3 className="py-3 px-5 text-sm font-semibold text-gray-900">
              Why You'll Love Us
            </h3>
            <div className="bg-[#FFF8F5] px-5 py-4 flex flex-col items-center justify-evenly gap-5 h-[calc(100%-48px)]">
              <Lastmenu />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}