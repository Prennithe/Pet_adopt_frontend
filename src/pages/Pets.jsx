import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PetCard from '../components/PetCard';

export default function Pets() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    name: '',
    type: '',
    breed: '',
    minAge: { years: '', months: '', days: '' },
    maxAge: { years: '', months: '', days: '' }
  });

  const fetchPets = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();

      // Add basic filters
      if (filters.name) params.append('name', filters.name);
      if (filters.type) params.append('type', filters.type);
      if (filters.breed) params.append('breed', filters.breed);

      // Add age filters as JSON strings
      const hasMinAge = filters.minAge.years || filters.minAge.months || filters.minAge.days;
      const hasMaxAge = filters.maxAge.years || filters.maxAge.months || filters.maxAge.days;

      if (hasMinAge) {
        params.append('minAge', JSON.stringify({
          years: parseInt(filters.minAge.years) || 0,
          months: parseInt(filters.minAge.months) || 0,
          days: parseInt(filters.minAge.days) || 0
        }));
      }

      if (hasMaxAge) {
        params.append('maxAge', JSON.stringify({
          years: parseInt(filters.maxAge.years) || 0,
          months: parseInt(filters.maxAge.months) || 0,
          days: parseInt(filters.maxAge.days) || 0
        }));
      }

      const { data } = await api.get(`/pets?${params.toString()}`);
      setPets(data);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Please log in to search for pets.');
      } else if (err.response?.status === 403) {
        setError('Only adopters can search for pets. Please log in as an adopter.');
      } else {
        setError('Failed to load pets. Please try again.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setError('Please log in to search for pets.');
      setLoading(false);
      return;
    }
    if (user.role !== 'USER') {
      setError('Only adopters can search for pets.');
      setLoading(false);
      return;
    }
    fetchPets();
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPets();
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🔒</div>
          <p className="mb-4">Please log in to search for pets</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Log In
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'USER') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🏠</div>
          <p>Only adopters can search for pets. Shelters can manage their pets from the dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Find a Pet</h1>
        <p className="text-gray-500">Browse pets available for adoption near you</p>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <input
            type="text"
            placeholder="Search by name..."
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 col-span-2 md:col-span-1"
          />
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="">All Types</option>
            <option>Dog</option>
            <option>Cat</option>
            <option>Bird</option>
            <option>Rabbit</option>
            <option>Other</option>
          </select>
          <input
            type="text"
            placeholder="Breed"
            value={filters.breed}
            onChange={(e) => setFilters({ ...filters, breed: e.target.value })}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <div className="col-span-2 md:col-span-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Min Age</label>
            <div className="grid grid-cols-3 gap-1">
              <input
                type="number"
                placeholder="Y"
                min="0"
                value={filters.minAge.years}
                onChange={(e) => setFilters({
                  ...filters,
                  minAge: { ...filters.minAge, years: e.target.value }
                })}
                className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
              <input
                type="number"
                placeholder="M"
                min="0"
                max="11"
                value={filters.minAge.months}
                onChange={(e) => setFilters({
                  ...filters,
                  minAge: { ...filters.minAge, months: e.target.value }
                })}
                className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
              <input
                type="number"
                placeholder="D"
                min="0"
                max="29"
                value={filters.minAge.days}
                onChange={(e) => setFilters({
                  ...filters,
                  minAge: { ...filters.minAge, days: e.target.value }
                })}
                className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
            </div>
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Max Age</label>
            <div className="grid grid-cols-3 gap-1">
              <input
                type="number"
                placeholder="Y"
                min="0"
                value={filters.maxAge.years}
                onChange={(e) => setFilters({
                  ...filters,
                  maxAge: { ...filters.maxAge, years: e.target.value }
                })}
                className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
              <input
                type="number"
                placeholder="M"
                min="0"
                max="11"
                value={filters.maxAge.months}
                onChange={(e) => setFilters({
                  ...filters,
                  maxAge: { ...filters.maxAge, months: e.target.value }
                })}
                className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
              <input
                type="number"
                placeholder="D"
                min="0"
                max="29"
                value={filters.maxAge.days}
                onChange={(e) => setFilters({
                  ...filters,
                  maxAge: { ...filters.maxAge, days: e.target.value }
                })}
                className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4 animate-pulse">🐾</div>
          <p>Loading pets...</p>
        </div>
      ) : pets.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🔍</div>
          <p>No pets found. Try adjusting your filters.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{pets.length} pet{pets.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {pets.map((pet) => (
              <PetCard key={pet._id} pet={pet} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
