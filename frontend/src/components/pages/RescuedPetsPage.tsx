import React, { useState, useEffect } from 'react';
import { Heart, MapPin, Calendar, Send, Search } from 'lucide-react';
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

const RescuedPetsPage: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [filteredPets, setFilteredPets] = useState<Pet[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRescuedPets();
  }, []);

  useEffect(() => {
    // Filter pets based on search term
    const filtered = pets.filter(pet =>
      pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.pet_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.state.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPets(filtered);
  }, [pets, searchTerm]);

  const fetchRescuedPets = async () => {
    try {
      const data = await apiService.getPets();
      // Filter for rescued/found pets
      setPets(data);
    } catch (error) {
      console.error('Error fetching rescued pets:', error);
    }
  };

  const handleClaimRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPet) return;

    setLoading(true);
    try {
      // Create an adoption request with claim message
      await apiService.createAdoptionRequest(selectedPet.id, `CLAIM REQUEST: ${requestMessage}`);
      
      // Reset form
      setSelectedPet(null);
      setRequestMessage('');
      alert('Claim request submitted successfully! The rescuer will contact you soon.');
    } catch (error) {
      console.error('Error submitting claim request:', error);
      alert('Error submitting claim request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 bg-clip-text text-transparent mb-3">
          Rescued Pets
        </h1>
        <p className="text-gray-600 text-lg">Browse found pets and help reunite them with their families</p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-2xl mx-auto">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
        <input
          type="text"
          placeholder="Search by name, type, breed, or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-6 py-4 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all duration-300 text-lg font-medium shadow-lg"
        />
      </div>

      {/* Claim Request Form */}
      {selectedPet && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/30 animate-in slide-in-from-top">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Claim Request for {selectedPet.name}
          </h3>
          <div className="space-y-6">
            <div className="flex items-center space-x-6 p-6 bg-gradient-to-r from-blue-50 to-teal-50 rounded-xl border border-blue-100">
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
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Please provide details to verify this is your pet. Include information about when and where they went missing, distinctive features, behavior, or any other identifying information..."
              className="w-full px-6 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all duration-300 resize-none"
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
                onClick={handleClaimRequest}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-teal-500 text-white rounded-xl hover:from-blue-600 hover:to-teal-600 transition-all duration-300 disabled:opacity-50 flex items-center justify-center space-x-2 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Send className="w-5 h-5" />
                <span>{loading ? 'Submitting...' : 'Submit Claim'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rescued Pets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredPets.map((pet) => (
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
                <h3 className="text-xl font-bold text-gray-900">{pet.name || 'Unknown'}</h3>
                <span className="bg-gradient-to-r from-green-400 to-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                  Found
                </span>
              </div>
              <p className="text-gray-600 font-medium mb-2">{pet.pet_type} • {pet.breed}</p>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">{pet.description}</p>
              
              <div className="flex items-center text-gray-500 text-sm space-x-6 mb-6">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  <span>{pet.city}, {pet.state}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  <span>Found {new Date(pet.created_date).toLocaleDateString()}</span>
                </div>
              </div>
              
              <button
                onClick={() => setSelectedPet(pet)}
                className="w-full bg-gradient-to-r from-blue-500 to-teal-500 text-white py-3 px-6 rounded-xl hover:from-blue-600 hover:to-teal-600 transition-all duration-300 font-semibold flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Heart className="w-5 h-5" />
                <span>This is My Pet</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredPets.length === 0 && pets.length > 0 && (
        <div className="text-center py-16">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 shadow-lg border border-white/30 max-w-md mx-auto">
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-3">No pets found</h3>
            <p className="text-gray-600">Try adjusting your search terms.</p>
          </div>
        </div>
      )}

      {pets.length === 0 && (
        <div className="text-center py-16">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 shadow-lg border border-white/30 max-w-md mx-auto">
            <Heart className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-3">No rescued pets yet</h3>
            <p className="text-gray-600">Rescued pets will appear here when they're reported by rescuers.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RescuedPetsPage;