import React, { useState, useEffect } from 'react';
import { Heart, MapPin, Calendar, Send } from 'lucide-react';
import { apiService } from '../../services/api';

interface Pet {
  id: number;
  name: string;
  pet_type: string;
  breed: string;
  color: string;
  age: number;
  description: string;
  city: string;
  state: string;
  image?: string;
  created_date: string;
}

const PetAdopterPage: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [adoptionMessage, setAdoptionMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAvailablePets();
  }, []);

  const fetchAvailablePets = async () => {
    try {
      const data = await apiService.getPets();
      // Filter for pets available for adoption
      setPets(data);
    } catch (error) {
      console.error('Error fetching pets:', error);
    }
  };

  const handleAdoptionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPet) return;

    setLoading(true);
    try {
      await apiService.createAdoptionRequest(selectedPet.id, adoptionMessage);
      
      // Reset form
      setSelectedPet(null);
      setAdoptionMessage('');
      alert('Adoption request submitted successfully!');
    } catch (error) {
      console.error('Error submitting adoption request:', error);
      alert('Error submitting adoption request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
          Available for Adoption
        </h2>
        <p className="text-gray-600 text-lg">Find your perfect companion and give them a loving home</p>
      </div>

      {/* Adoption Request Form */}
      {selectedPet && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/30 animate-in slide-in-from-top">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Adoption Request for {selectedPet.name}
          </h3>
          <div className="space-y-6">
            <div className="flex items-center space-x-6 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
              {selectedPet.image && (
                <img
                  src={selectedPet.image}
                  alt={selectedPet.name}
                  className="w-20 h-20 object-cover rounded-xl shadow-lg"
                />
              )}
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{selectedPet.name}</h4>
                <p className="text-gray-600">{selectedPet.pet_type} • {selectedPet.breed}</p>
                <p className="text-gray-500 text-sm flex items-center mt-1">
                  <MapPin className="w-4 h-4 mr-1" />
                  {selectedPet.city}, {selectedPet.state}
                </p>
              </div>
            </div>
            
            <textarea
              value={adoptionMessage}
              onChange={(e) => setAdoptionMessage(e.target.value)}
              placeholder="Tell us why you want to adopt this pet. Include information about your living situation, experience with pets, and how you plan to care for them..."
              className="w-full px-6 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 transition-all duration-300 resize-none"
              rows={6}
              required
            />
            
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setSelectedPet(null)}
                className="flex-1 px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-300 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleAdoptionRequest}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 flex items-center justify-center space-x-2 font-semibold shadow-lg hover:shadow-xl"
              >
                <Send className="w-5 h-5" />
                <span>{loading ? 'Submitting...' : 'Submit Request'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Available Pets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {pets.map((pet) => (
          <div key={pet.id} className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden border border-white/30 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
            {pet.image && (
              <div className="relative overflow-hidden">
                <img
                  src={pet.image}
                  alt={pet.name}
                  className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            )}
            <div className="p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-bold text-gray-900">{pet.name}</h3>
                <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                  Available
                </span>
              </div>
              <p className="text-gray-600 font-medium mb-2">{pet.pet_type} • {pet.breed}</p>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">{pet.description}</p>
              
              <div className="flex items-center text-gray-500 text-sm space-x-6 mb-6">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-purple-500" />
                  <span>{pet.city}, {pet.state}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  <span>{pet.age} years old</span>
                </div>
              </div>
              
              <button
                onClick={() => setSelectedPet(pet)}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-300 font-semibold flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Heart className="w-5 h-5" />
                <span>Request Adoption</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {pets.length === 0 && (
        <div className="text-center py-16">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 shadow-lg border border-white/30 max-w-md mx-auto">
            <Heart className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-3">No pets available for adoption</h3>
            <p className="text-gray-600">Check back later for pets looking for their forever homes.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PetAdopterPage;