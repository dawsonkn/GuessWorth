import type { Category } from "../types";

export const CATEGORY_META: Record<Category, { label: string; emoji: string; color: string }> = {
  real_estate: { label: "Real estate", emoji: "🏡", color: "#FFD7A8" },
  vehicles: { label: "Vehicles", emoji: "🚗", color: "#BFE3FF" },
  electronics: { label: "Electronics", emoji: "📱", color: "#D9D2FF" },
  luxury: { label: "Luxury", emoji: "💎", color: "#FFE48A" },
  everyday: { label: "Everyday", emoji: "🛒", color: "#C8F2DD" },
  collectibles: { label: "Collectibles", emoji: "🏆", color: "#FFCCD5" },
  clothing: { label: "Clothing", emoji: "👕", color: "#D4EEF0" },
  unusual: { label: "Unusual", emoji: "🦙", color: "#F3D3FF" },
};
