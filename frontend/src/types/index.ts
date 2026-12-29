export type Category =
  | "real_estate"
  | "vehicles"
  | "electronics"
  | "luxury"
  | "everyday"
  | "collectibles"
  | "clothing"
  | "unusual";

/** What the browser sees before guessing. No price, by design. */
export interface PublicItem {
  id: string;
  position: number;
  title: string;
  description: string;
  category: Category;
  image_url: string | null;
  image_credit: string | null;
}

export interface GuessResult {
  item_id: string;
  guess_cents: number;
  actual_cents: number;
  difference_cents: number;
  percent_off: number;
  points: number;
  emoji: string;
  fun_fact: string | null;
  source_url: string | null;
}

export interface Game {
  game_id: string;
  mode: "daily" | "unlimited";
  number: number | null;
  game_date: string | null;
  next_game_at: string | null;
  items: PublicItem[];
  results: GuessResult[];
  max_points: number;
}

export interface GameSummary {
  game_id: string;
  number: number | null;
  total_points: number;
  max_points: number;
  rank_title: string;
  rank_blurb: string;
  results: GuessResult[];
  complete: boolean;
}

export interface Me {
  player_id: string;
  is_premium: boolean;
}

export interface Stats {
  games_played: number;
  current_streak: number;
  max_streak: number;
  average_score: number;
  best_score: number;
  distribution: Record<string, number>;
  played_today: boolean;
}

export interface AdminItem {
  id: string;
  title: string;
  description: string;
  category: Category;
  price_cents: number;
  currency: string;
  price_verified_at: string | null;
  source_url: string | null;
  image_url: string | null;
  image_credit: string | null;
  fun_fact: string | null;
  difficulty: number;
  status: "pending" | "approved" | "rejected";
  last_used_on: string | null;
}
