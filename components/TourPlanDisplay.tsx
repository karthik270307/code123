import React, { useRef, useState, useEffect } from 'react';
import type { TourPlan, HotelOrRestaurant } from '../types';
import { generateImage } from '../services/geminiService';
import { DownloadIcon } from './icons/DownloadIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { MapPinIcon } from './icons/MapPinIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { GlobeAltIcon } from './icons/GlobeAltIcon';

interface TourPlanDisplayProps {
  plan: TourPlan;
}

declare const jspdf: any;
declare const html2canvas: any;

export const TourPlanDisplay: React.FC<TourPlanDisplayProps> = ({ plan }) => {
  const planRef = useRef<HTMLDivElement>(null);
  const [imageUrls, setImageUrls] = useState<Record<number, string>>({});
  const [imagesLoading, setImagesLoading] = useState<Record<number, boolean>>({});

  useEffect(() => {
    // Reset states when a new plan is received
    setImageUrls({});
    setImagesLoading({});

    const fetchImages = async () => {
      plan.daily_plan.forEach(async (day) => {
        setImagesLoading(prev => ({ ...prev, [day.day]: true }));
        try {
          const url = await generateImage(day.image_prompt);
          setImageUrls(prev => ({ ...prev, [day.day]: url }));
        } catch (error) {
          console.error(`Failed to load image for day ${day.day}:`, error);
        } finally {
          setImagesLoading(prev => ({ ...prev, [day.day]: false }));
        }
      });
    };

    if (plan.daily_plan) {
      fetchImages();
    }
  }, [plan]);


  const handleDownloadPdf = () => {
    const input = planRef.current;
    if (!input) return;

    // Temporarily increase resolution for better quality
    const scale = 2;
    // Set background to white for PDF, otherwise it's transparent
    const originalBackgroundColor = input.style.backgroundColor;
    input.style.backgroundColor = 'white';
    
    html2canvas(input, {
      scale: scale,
      useCORS: true,
      logging: false,
      windowWidth: document.documentElement.scrollWidth,
      windowHeight: document.documentElement.scrollHeight,
    }).then((canvas: HTMLCanvasElement) => {
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = jspdf;
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width / scale, canvas.height / scale],
        putOnlyUsedFonts: true,
        floatPrecision: 16
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / scale, canvas.height / scale);
      pdf.save(`tour-plan-${plan.location.replace(/\s+/g, '-')}.pdf`);
      // Restore original background color
      input.style.backgroundColor = originalBackgroundColor;
    });
  };

  const renderContact = (contact: string) => {
    const isUrl = contact.startsWith('http') || contact.startsWith('www');
    const isPhone = /^\+?[0-9\s-]+$/.test(contact);
  
    if (isUrl) {
      return (
        <a href={contact.startsWith('http') ? contact : `https://${contact}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-blue-600 hover:underline">
          <GlobeAltIcon />
          <span>Website</span>
        </a>
      );
    }
    if (isPhone) {
        return (
            <a href={`tel:${contact.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 text-blue-600 hover:underline">
                <PhoneIcon />
                <span>{contact}</span>
            </a>
        );
    }
    return <span className="inline-flex items-center gap-1.5"><PhoneIcon />{contact}</span>;
  };

  const renderSuggestions = (suggestions: HotelOrRestaurant[] | undefined, type: 'Hotels' | 'Restaurants') => {
    if (!suggestions || suggestions.length === 0) return null;

    return (
        <div className="mt-4">
            <h5 className="font-semibold text-gray-600 mb-2">{`Nearby ${type}`}</h5>
            <div className="space-y-3">
                {suggestions.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-md border border-gray-200 text-sm">
                        <p className="font-bold text-gray-800">{item.name}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                           {renderContact(item.contact)}
                            <a href={item.map_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-blue-600 hover:underline">
                                <MapPinIcon />
                                <span>View Map</span>
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
  };

  return (
    <div className="mt-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Your Custom Itinerary: {plan.location}
        </h2>
        <button
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 self-start sm:self-center"
        >
          <DownloadIcon />
          Download PDF
        </button>
      </div>
      
      <div ref={planRef} className="p-4 sm:p-6 bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 p-4 bg-blue-50 rounded-lg">
          <div>
            <h4 className="font-semibold text-blue-800">Climate</h4>
            <p className="text-gray-600">{plan.climate}</p>
          </div>
          <div>
            <h4 className="font-semibold text-blue-800">Best Season to Visit</h4>
            <p className="text-gray-600">{plan.best_season_to_visit}</p>
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <h4 className="font-semibold text-blue-800">Vehicle Suggestion</h4>
            <p className="text-gray-600">
              <strong>{plan.vehicle_suggestion.type}:</strong> {plan.vehicle_suggestion.reason}
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {plan.daily_plan.map((day) => (
            <div key={day.day} className="flex flex-col md:flex-row gap-6 p-4 border border-gray-200 rounded-lg shadow-sm overflow-hidden">
              <div className="md:w-1/3">
                 <div className="w-full h-48 bg-gray-200 rounded-lg shadow-md flex items-center justify-center">
                    {imagesLoading[day.day] && <SpinnerIcon />}
                    {imageUrls[day.day] && !imagesLoading[day.day] && (
                        <img
                            src={imageUrls[day.day]}
                            alt={day.title}
                            className="w-full h-full object-cover rounded-lg"
                        />
                    )}
                    {!imageUrls[day.day] && !imagesLoading[day.day] && (
                        <div className="text-gray-500 text-center p-4">Image could not be loaded.</div>
                    )}
                </div>
                  <h3 className="text-xl font-bold text-blue-700 mt-4">
                    Day {day.day}: {day.title}
                  </h3>
                  <p className="text-gray-600 mt-2 text-sm">{day.summary}</p>
              </div>
              <div className="md:w-2/3 md:pl-6 border-t md:border-t-0 md:border-l border-gray-200 pt-4 md:pt-0">
                <h4 className="text-lg font-semibold mb-3 text-gray-700">Schedule</h4>
                <div className="space-y-4">
                  {day.schedule.map((item, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="w-24 sm:w-28 text-right font-medium text-blue-600 shrink-0">{item.time}</div>
                      <div className="flex-grow pl-4 border-l-2 border-blue-200">
                        <p className="font-semibold text-gray-800">{item.activity}</p>
                        <p className="text-sm text-gray-500 italic mb-1">Mode: {item.transport_mode}</p>
                        <p className="text-sm text-gray-600">{item.details}</p>
                        {renderSuggestions(item.nearby_restaurants, 'Restaurants')}
                        {renderSuggestions(item.nearby_hotels, 'Hotels')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
