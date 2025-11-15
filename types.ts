export interface UserPreferences {
  location: string;
  tourType: 'cultural' | 'adventure' | 'eco-tourism';
  tourists: number;
  days: number;
  interests: string;
}

export interface HotelOrRestaurant {
  name: string;
  contact: string;
  map_link: string;
}

export interface ScheduleItem {
  time: string;
  activity: string;
  transport_mode: string;
  details: string;
  nearby_restaurants?: HotelOrRestaurant[];
  nearby_hotels?: HotelOrRestaurant[];
}

export interface DailyPlan {
  day: number;
  title: string;
  summary: string;
  image_prompt: string;
  schedule: ScheduleItem[];
  imageUrl?: string;
}

export interface VehicleSuggestion {
  type: string;
  reason: string;
}

export interface TourPlan {
  location: string;
  climate: string;
  best_season_to_visit: string;
  vehicle_suggestion: VehicleSuggestion;
  daily_plan: DailyPlan[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
