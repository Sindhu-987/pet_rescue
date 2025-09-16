import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Calendar, AlertCircle } from 'lucide-react';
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

const PetOwnerPage: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    pet_type: '',
    breed: '',
    color: '',
    age: '',
    description: '',
    city: '',
    state: '',
    image: null as File | null,
  });

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const data = await apiService.getPets();
      setPets(data);
    } catch (error) {
      console.error('Error fetching pets:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    // Create FormData instead of JSON
    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('pet_type', formData.pet_type);
    formDataToSend.append('breed', formData.breed);
    formDataToSend.append('color', formData.color);
    if (formData.age) formDataToSend.append('age', formData.age.toString());
    formDataToSend.append('description', formData.description);
    formDataToSend.append('city', formData.city);
    formDataToSend.append('state', formData.state);
    if (formData.image) formDataToSend.append('image', formData.image);

    // Send to backend
    const createdPet = await apiService.createPetWithImage(formDataToSend);

    // Then create a pet report
    const reportFormData = new FormData();
    reportFormData.append('pet', createdPet.id.toString());
    reportFormData.append('pet_status', 'Lost');
    if (formData.image) reportFormData.append('image', formData.image);

    await apiService.createPetReportWithImage(reportFormData);

    await fetchPets();
    setShowForm(false);
    setFormData({
      name: '',
      pet_type: '',
      breed: '',
      color: '',
      age: '',
      description: '',
      city: '',
      state: '',
      image: null,
    });
  } catch (error) {
    console.error('Error creating pet:', error);
  } finally {
    setLoading(false);
  }
};
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, files } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            Lost Pets
          </h2>
          <p className="text-gray-600 text-lg mt-1">Report and manage your lost pets</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center space-x-3 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold transform hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          <span>Report Lost Pet</span>
        </button>
      </div>

      {/* Upload Form */}
      {showForm && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/30 animate-in slide-in-from-top">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Report Lost Pet</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="text"
              name="name"
              placeholder="Pet Name"
              value={formData.name}
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium"
              required
            />
            <input
              type="text"
              name="pet_type"
              placeholder="Pet Type (Dog, Cat, etc.)"
              value={formData.pet_type}
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium"
              required
            />
            <input
              type="text"
              name="breed"
              placeholder="Breed"
              value={formData.breed}
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium"
            />
            <input
              type="text"
              name="color"
              placeholder="Color"
              value={formData.color}
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium"
            />
            <input
              type="number"
              name="age"
              placeholder="Age (years)"
              value={formData.age}
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium"
            />
            <input
              type="text"
              name="city"
              placeholder="City"
              value={formData.city}
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium"
            />
            <input
              type="text"
              name="state"
              placeholder="State"
              value={formData.state}
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium"
            />
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
              className="px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
            />
            <textarea
              name="description"
              placeholder="Description (last seen location, behavior, etc.)"
              value={formData.description}
              onChange={handleChange}
              className="md:col-span-2 px-6 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 font-medium resize-none"
              rows={4}
            />
            <div className="md:col-span-2 flex space-x-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-300 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 disabled:opacity-50 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {loading ? 'Reporting...' : 'Report Pet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pets List */}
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
                <span className="bg-gradient-to-r from-red-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md animate-pulse">
                  Lost
                </span>
              </div>
              <p className="text-gray-600 font-medium mb-2">{pet.pet_type} • {pet.breed}</p>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">{pet.description}</p>
              <div className="flex items-center text-gray-500 text-sm space-x-6">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-orange-500" />
                  <span>{pet.city}, {pet.state}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span>{new Date(pet.created_date).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {pets.length === 0 && (
        <div className="text-center py-16">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 shadow-lg border border-white/30 max-w-md mx-auto">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-3">No lost pets reported</h3>
            <p className="text-gray-600">Click "Report Lost Pet" to add your first pet.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PetOwnerPage;