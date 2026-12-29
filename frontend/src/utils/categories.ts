import type { Category } from "../types";

export const CATEGORY_META: Record<Category, { label: string; emoji: string; color: string }> = {
  real_estate: { label: "Real estate", emoji: "🏡", color: "#B4472F" },
  vehicles: { label: "Vehicles", emoji: "🚗", color: "#3F7F7A" },
  electronics: { label: "Electronics", emoji: "📱", color: "#D9A32E" },
  luxury: { label: "Luxury", emoji: "💎", color: "#D9A32E" },
  everyday: { label: "Everyday", emoji: "🛒", color: "#77803A" },
  collectibles: { label: "Collectibles", emoji: "🏆", color: "#B4472F" },
  clothing: { label: "Clothing", emoji: "👕", color: "#3F7F7A" },
  unusual: { label: "Unusual", emoji: "🦙", color: "#77803A" },
};
