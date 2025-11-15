import { GoogleGenAI, Type, Chat, Modality } from "@google/genai";
import type { UserPreferences, TourPlan, ChatMessage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const hotelOrRestaurantSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "The name of the hotel or restaurant." },
        contact: { type: Type.STRING, description: "A contact phone number or official website for the establishment." },
        map_link: { type: Type.STRING, description: "A direct Google Maps URL to the location of the establishment." },
    },
};

const tourPlanSchema = {
    type: Type.OBJECT,
    properties: {
        location: { type: Type.STRING, description: "The primary city and country of the tour." },
        climate: { type: Type.STRING, description: "A brief description of the typical climate in the location." },
        best_season_to_visit: { type: Type.STRING, description: "The recommended season or months to visit the location." },
        vehicle_suggestion: {
            type: Type.OBJECT,
            properties: {
                type: { type: Type.STRING, description: "A specific type of vehicle, e.g., 'SUV', 'Minivan', 'Sedan', 'Electric Scooter'." },
                reason: { type: Type.STRING, description: "A brief explanation for why this vehicle is recommended for the number of tourists and location." },
            },
        },
        daily_plan: {
            type: Type.ARRAY,
            description: "A day-by-day itinerary for the duration of the trip.",
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.INTEGER, description: "The day number of the plan (e.g., 1, 2, 3)." },
                    title: { type: Type.STRING, description: "A catchy title for the day's activities." },
                    summary: { type: Type.STRING, description: "A short paragraph summarizing the theme or main activities of the day." },
                    image_prompt: { type: Type.STRING, description: "A short, descriptive prompt for generating a representative image for the day's plan. e.g., 'A vibrant market in Marrakech', 'Hikers on a misty mountain trail in Peru'."},
                    schedule: {
                        type: Type.ARRAY,
                        description: "A detailed timeline of activities for the day.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                time: { type: Type.STRING, description: "The time for the activity, e.g., '9:00 AM - 11:00 AM'." },
                                activity: { type: Type.STRING, description: "The name of the place to visit or the activity to do." },
                                transport_mode: { type: Type.STRING, description: "The suggested mode of transport, e.g., 'Taxi', 'Walking', 'Subway', 'Rented Car'." },
                                details: { type: Type.STRING, description: "A brief, engaging description of the activity or place."},
                                nearby_restaurants: {
                                    type: Type.ARRAY,
                                    description: "A list of 1-2 recommended restaurants near the activity location.",
                                    items: hotelOrRestaurantSchema,
                                },
                                nearby_hotels: {
                                    type: Type.ARRAY,
                                    description: "A list of 1-2 recommended hotels near the activity location.",
                                    items: hotelOrRestaurantSchema,
                                }
                            },
                        },
                    },
                },
            },
        },
    },
};


export const generateTourPlan = async (preferences: UserPreferences): Promise<TourPlan> => {
    const prompt = `
        Generate a personalized tour plan based on the following user preferences.
        - Destination: ${preferences.location}
        - Tour Type: ${preferences.tourType}
        - Number of Tourists: ${preferences.tourists}
        - Duration: ${preferences.days} days
        - Specific Interests: ${preferences.interests}

        Follow these instructions:
        1. Create a detailed day-by-day itinerary for the entire duration.
        2. For each day, provide a title, a summary, and a detailed schedule with times, activities, and transport modes.
        3. For each activity in the schedule, suggest 1 or 2 nearby restaurants and 1 or 2 nearby hotels. For each suggestion, provide a name, a contact detail (phone or website), and a direct Google Maps link.
        4. Suggest the most suitable vehicle for the group size and location.
        5. Provide information on the location's climate and the best time to visit.
        6. The "details" for each schedule item should be engaging and informative.
        7. The "image_prompt" for each day should be a simple but evocative description suitable for a text-to-image service.
        8. Ensure the response strictly adheres to the provided JSON schema. Do not omit optional fields like nearby_restaurants or nearby_hotels; provide empty arrays if no suggestions are available.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: tourPlanSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedPlan: TourPlan = JSON.parse(jsonText);
        return parsedPlan;

    } catch (error) {
        console.error("Error generating tour plan:", error);
        throw new Error("Failed to get a valid tour plan from the AI model.");
    }
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        throw new Error("No image data found in response.");

    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate image.");
    }
}


let chat: Chat | null = null;

export const startChat = () => {
  chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: "You are a friendly and helpful travel assistant. You provide concise, extra ideas and tips to supplement a user's travel plan. Keep your answers short and to the point.",
    },
  });
};

export const sendMessageToChatbot = async (message: string, history: ChatMessage[]): Promise<string> => {
  if (!chat) {
    startChat();
  }
  
  if (!chat) throw new Error("Chat not initialized");

  try {
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Error sending message to chatbot:", error);
    throw new Error("Failed to get response from chatbot.");
  }
};
