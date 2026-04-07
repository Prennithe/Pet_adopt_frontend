import { Link } from 'react-router-dom';

const statusColors = {
  'Fully Available': 'bg-green-100 text-green-700',
  'In Process': 'bg-yellow-100 text-yellow-700',
  'Adopted': 'bg-gray-100 text-gray-500',
};

// Format age for display
const formatAge = (age) => {
  if (!age) return 'Unknown';

  const parts = [];
  if (age.years > 0) parts.push(`${age.years}y`);
  if (age.months > 0) parts.push(`${age.months}mo`);
  if (age.days > 0) parts.push(`${age.days}d`);

  return parts.length > 0 ? parts.join(' ') : '<1d';
};

export default function PetCard({ pet }) {
  return (
    <Link to={`/pets/${pet._id}`} className="group block">
      <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100">
        <div className="relative h-52 bg-gray-100 overflow-hidden">
          {pet.images?.[0] ? (
            <img
              src={`http://localhost:5005/uploads/${pet.images[0]}`}
              alt={pet.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              {pet.type === 'Dog' ? '🐶' : pet.type === 'Cat' ? '🐱' : '🐾'}
            </div>
          )}
          <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[pet.displayStatus]}`}>
            {pet.displayStatus}
          </span>
        </div>
        <div className="p-4">
          <div className="flex justify-between items-start mb-1">
            <h3 className="text-lg font-bold text-gray-800">{pet.name}</h3>
            <span className="text-sm text-gray-500">{formatAge(pet.age)}</span>
          </div>
          <p className="text-sm text-gray-500 mb-3">{pet.breed || pet.type} · {pet.gender}</p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 flex items-center gap-1">
              📍 {pet.location || 'Unknown'}
            </span>
            {pet.shelterContact && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                📞 {pet.shelterContact}
              </span>
            )}
          </div>
          {pet.vaccinated && (
            <div className="mt-3">
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">✓ Vaccinated</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
