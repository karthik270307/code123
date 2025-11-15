
import React, { useState } from 'react';
import type { UserPreferences } from '../types';

interface TourFormProps {
  onSubmit: (preferences: UserPreferences) => void;
  isLoading: boolean;
}

export const TourForm: React.FC<TourFormProps> = ({ onSubmit, isLoading }) => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    location: '',
    tourType: 'cultural',
    tourists: 1,
    days: 3,
    interests: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setPreferences((prev) => ({
      ...prev,
      [name]: name === 'tourists' || name === 'days' ? parseInt(value, 10) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (preferences.location.trim() === '') {
      alert('Please enter a location.');
      return;
    }
    onSubmit(preferences);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
            Destination
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={preferences.location}
            onChange={handleChange}
            placeholder="e.g., Kyoto, Japan"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            required
          />
        </div>
        <div>
          <label htmlFor="tourType" className="block text-sm font-medium text-gray-700 mb-1">
            Type of Tour
          </label>
          <select
            id="tourType"
            name="tourType"
            value={preferences.tourType}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          >
            <option value="cultural">Cultural & Heritage</option>
            <option value="adventure">Adventure</option>
            <option value="eco-tourism">Eco-tourism</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="tourists" className="block text-sm font-medium text-gray-700 mb-1">
            Number of Tourists
          </label>
          <input
            type="number"
            id="tourists"
            name="tourists"
            value={preferences.tourists}
            onChange={handleChange}
            min="1"
            max="20"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            required
          />
        </div>
        <div>
          <label htmlFor="days" className="block text-sm font-medium text-gray-700 mb-1">
            Duration (in days)
          </label>
          <input
            type="number"
            id="days"
            name="days"
            value={preferences.days}
            onChange={handleChange}
            min="1"
            max="14"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="interests" className="block text-sm font-medium text-gray-700 mb-1">
          Additional Interests
        </label>
        <textarea
          id="interests"
          name="interests"
          value={preferences.interests}
          onChange={handleChange}
          rows={3}
          placeholder="e.g., interested in street food, photography, local markets, temples"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        ></textarea>
      </div>

      <div className="text-right">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors duration-300"
        >
          {isLoading ? 'Generating...' : 'Create My Tour Plan'}
        </button>
      </div>
    </form>
  );
};
