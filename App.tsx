import React, { useState, useCallback } from 'react';
import { TourForm } from './components/TourForm';
import { TourPlanDisplay } from './components/TourPlanDisplay';
import { Chatbot } from './components/Chatbot';
import { SpinnerIcon } from './components/icons/SpinnerIcon';
import { generateTourPlan } from './services/geminiService';
import type { TourPlan, UserPreferences } from './types';

function App() {
  const [tourPlan, setTourPlan] = useState<TourPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = useCallback(async (preferences: UserPreferences) => {
    setIsLoading(true);
    setError(null);
    setTourPlan(null);
    try {
      const plan = await generateTourPlan(preferences);
      setTourPlan(plan);
    } catch (err) {
      console.error(err);
      setError('Failed to generate tour plan. The model might be busy. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800">
      <header className="bg-white shadow-md sticky top-0 z-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold text-blue-600">
              trip<span className="text-pink-500">4u</span>
            </h1>
            <p className="text-sm text-gray-500 hidden md:block">Your AI-Powered Travel Companion</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-8 border border-gray-200">
            <h2 className="text-2xl font-semibold text-gray-700 mb-1">Craft Your Perfect Journey</h2>
            <p className="text-gray-500 mb-6">Tell us your preferences, and our AI will create a personalized itinerary just for you.</p>
            <TourForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>

          {isLoading && (
            <div className="flex flex-col items-center justify-center p-10 bg-white rounded-xl shadow-lg border border-gray-200">
              <SpinnerIcon />
              <p className="mt-4 text-lg text-gray-600 animate-pulse">
                Generating your personalized tour plan...
              </p>
              <p className="mt-2 text-sm text-gray-500">This might take a moment.</p>
            </div>
          )}

          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-md" role="alert">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          )}

          {tourPlan && (
            <div id="tour-plan-section">
              <TourPlanDisplay plan={tourPlan} />
            </div>
          )}
        </div>
      </main>
      
      <Chatbot />

      <footer className="text-center py-6 text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} trip4u. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;