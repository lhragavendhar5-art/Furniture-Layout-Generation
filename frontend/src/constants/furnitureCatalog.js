export const FURNITURE_CATALOG = [
  { type: "bed", label: "Bed", defaultLength: 6, defaultWidth: 4, image: "/furniture/bed.svg" },
  { type: "sofa", label: "Sofa", defaultLength: 5, defaultWidth: 2.5, image: "/furniture/sofa.svg" },
  { type: "table", label: "Table", defaultLength: 3, defaultWidth: 2, image: "/furniture/table.svg" },
  { type: "chair", label: "Chair", defaultLength: 2, defaultWidth: 2, image: "/furniture/chair.svg" },
  { type: "wardrobe", label: "Wardrobe", defaultLength: 4, defaultWidth: 2, image: "/furniture/wardrobe.svg" },
  { type: "desk", label: "Desk", defaultLength: 4, defaultWidth: 2, image: "/furniture/desk.svg" },
  { type: "tv_unit", label: "TV Unit", defaultLength: 4, defaultWidth: 1.5, image: "/furniture/tv_unit.svg" },
  { type: "dining_table", label: "Dining Table", defaultLength: 5, defaultWidth: 3, image: "/furniture/dining_table.svg" },
];

export const FURNITURE_MAP = Object.fromEntries(
  FURNITURE_CATALOG.map((item) => [item.type, item])
);
