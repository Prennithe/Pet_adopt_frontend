import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const statusColors = {
  'Fully Available': 'bg-green-100 text-green-700',
  'In Process': 'bg-yellow-100 text-yellow-700',
  'Adopted': 'bg-gray-100 text-gray-500',
};

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pet, setPet] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setError('Please log in to view pet details.');
      setLoading(false);
      return;
    }
    if (user.role !== 'USER') {
      setError('Only adopters can view pet details.');
      setLoading(false);
      return;
    }

    api.get(`/pets/${id}`)
      .then(({ data }) => { setPet(data); setLoading(false); })
      .catch((err) => {
        if (err.response?.status === 401) {
          setError('Please log in to view pet details.');
        } else if (err.response?.status === 403) {
          setError('Only adopters can view pet details.');
        } else {
          navigate('/pets');
        }
        setLoading(false);
      });
  }, [id, user]);

  if (!user) {
    return (
      <div className="text-center py-20 text-gray-400">
        <div className="text-5xl mb-4">🔒</div>
        <p className="mb-4">Please log in to view pet details</p>
        <button
          onClick={() => navigate('/login')}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
        >
          Log In
        </button>
      </div>
    );
  }

  if (user.role !== 'USER') {
    return (
      <div className="text-center py-20 text-gray-400">
        <div className="text-5xl mb-4">🏠</div>
        <p>Only adopters can view pet details. Shelters can manage their pets from the dashboard.</p>
      </div>
    );
  }

  if (loading) return (
    <div className="text-center py-20 text-gray-400">
      <div className="text-5xl mb-4 animate-pulse">🐾</div>
      <p>Loading...</p>
    </div>
  );

  if (error) return (
    <div className="text-center py-20 text-gray-400">
      <div className="text-5xl mb-4">⚠️</div>
      <p>{error}</p>
    </div>
  );

// Format age for display
const formatAge = (age) => {
  if (!age) return 'Unknown';

  const parts = [];
  if (age.years > 0) parts.push(`${age.years} year${age.years !== 1 ? 's' : ''}`);
  if (age.months > 0) parts.push(`${age.months} month${age.months !== 1 ? 's' : ''}`);
  if (age.days > 0) parts.push(`${age.days} day${age.days !== 1 ? 's' : ''}`);

  return parts.length > 0 ? parts.join(' ') : 'Less than 1 day';
};

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <button onClick={() => navigate(-1)} className="text-indigo-600 hover:underline text-sm mb-6 flex items-center gap-1">
        ← Back to listings
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image Gallery */}
          <div className="bg-gray-50 p-4">
            <div className="rounded-xl overflow-hidden h-72 bg-gray-100 mb-3">
              {pet.images?.[activeImg] ? (
                <img src={`http://localhost:5005/uploads/${pet.images[activeImg]}`} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">
                  {pet.type === 'Dog' ? '🐶' : pet.type === 'Cat' ? '🐱' : '🐾'}
                </div>
              )}
            </div>
            {pet.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {pet.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      activeImg === i ? 'border-indigo-500' : 'border-transparent'
                    }`}
                  >
                    <img src={`http://localhost:5005/uploads/${img}`} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pet Info */}
          <div className="p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">{pet.name}</h1>
                <p className="text-gray-500 mt-1">{pet.breed || pet.type}</p>
              </div>
              <span className={`text-sm font-semibold px-3 py-1 rounded-full ${statusColors[pet.displayStatus]}`}>
                {pet.displayStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { label: 'Type', value: pet.type },
                { label: 'Age', value: formatAge(pet.age) },
                { label: 'Gender', value: pet.gender },
                { label: 'Location', value: pet.location || 'N/A' },
                { label: 'Shelter Contact', value: pet.shelterContact || 'N/A' },
                { label: 'Vaccinated', value: pet.vaccinated ? '✓ Yes' : '✗ No' },
                { label: 'Shelter', value: pet.shelterId?.name || 'N/A' },
              ].map((item) => (
                <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-400 mb-0.5">{item.label}</div>
                  <div className="text-sm font-semibold text-gray-700">{item.value}</div>
                </div>
              ))}
            </div>

            {pet.description && (
              <p className="text-gray-600 text-sm mb-6 leading-relaxed">{pet.description}</p>
            )}

            {(pet.status === 'Available' || pet.displayStatus === 'Fully Available' || !pet.displayStatus) ? (
              <button
                onClick={() => navigate(`/adopt/${pet._id}`)}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
              >
                🐾 Adopt {pet.name}
              </button>
            ) : (
              <div className="w-full bg-gray-100 text-gray-500 py-3 rounded-xl font-semibold text-center">
                Not available for adoption
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
