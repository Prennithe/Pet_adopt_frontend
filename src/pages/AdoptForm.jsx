import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const steps = ['Personal Info', 'Living Situation', 'Your Story'];

const formatAge = (age) => {
  if (!age) return 'Unknown';
  const parts = [];
  if (age.years > 0) parts.push(`${age.years} year${age.years !== 1 ? 's' : ''}`);
  if (age.months > 0) parts.push(`${age.months} month${age.months !== 1 ? 's' : ''}`);
  if (age.days > 0) parts.push(`${age.days} day${age.days !== 1 ? 's' : ''}`);
  return parts.length > 0 ? parts.join(' ') : 'Less than 1 day';
};

export default function AdoptForm() {
  const { petId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pet, setPet] = useState(null);
  const [loadingPet, setLoadingPet] = useState(true);
  const [errorPet, setErrorPet] = useState('');
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    housingType: 'House',
    reason: '',
  });

  useEffect(() => {
    if (!petId) {
      setErrorPet('No pet selected');
      setLoadingPet(false);
      return;
    }
    setLoadingPet(true);
    setErrorPet('');
    api.get(`/pets/${petId}`)
      .then(({ data }) => {
        setPet(data);
        setLoadingPet(false);
      })
      .catch((err) => {
        console.error('Fetch pet error:', err);
        if (err.response?.status === 404) {
          setErrorPet('Pet not found');
        } else if (err.response?.status === 403) {
          setErrorPet('Only adopters can apply to adopt');
        } else {
          setErrorPet('Failed to load pet details. Please try again.');
        }
        setLoadingPet(false);
      });
  }, [petId]);

  // Guards
  if (!user) {
    return (
      <div className="text-center py-20 text-gray-400">
        <div className="text-5xl mb-4">🔒</div>
        <p className="mb-4 text-lg">Please log in to apply for adoption</p>
        <button
          onClick={() => navigate('/login')}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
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
        <p className="mb-4 text-lg">Only adopters can apply to adopt pets. Shelters can manage their pets from the dashboard.</p>
        <button
          onClick={() => navigate('/pets')}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
        >
          Browse Pets
        </button>
      </div>
    );
  }

  if (loadingPet) {
    return (
      <div className="text-center py-20 text-gray-400">
        <div className="text-5xl mb-4 animate-pulse">🐾</div>
        <p className="text-lg">Loading pet details...</p>
      </div>
    );
  }

  if (errorPet) {
    return (
      <div className="text-center py-20 text-gray-400">
        <div className="text-5xl mb-4">⚠️</div>
        <p className="mb-6 text-lg">{errorPet}</p>
        <button
          onClick={() => navigate('/pets')}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
        >
          Browse Pets
        </button>
      </div>
    );
  }

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async () => {
    if (!user?.id) {
      alert('Please log in again');
      return;
    }
    setLoading(true);
    try {
      await api.post('/applications', { ...form, petId, userId: user.id });
      setSubmitted(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center max-w-md">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Application Submitted!</h2>
        <p className="text-gray-500 mb-6">
          Your adoption application for <strong>{pet?.name}</strong> has been received.
          The shelter will review it and get back to you soon.
        </p>
        <button
          onClick={() => navigate('/pets')}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
        >
          Browse More Pets
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 px-4 py-10">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-3xl overflow-hidden flex-shrink-0">
            {pet.images?.[0] ? (
              <img 
                src={`http://localhost:5005/uploads/${pet.images[0]}`} 
                alt={pet.name} 
                className="w-full h-full object-cover" 
              />
            ) : (
              pet.type === 'Dog' ? '🐶' : pet.type === 'Cat' ? '🐱' : '🐾'
            )}
          </div>
          <div>
            <p className="text-xs text-gray-400">Adopting</p>
            <p className="font-bold text-gray-800">{pet.name}</p>
            <p className="text-sm text-gray-500">
              {pet.breed || pet.type} · {formatAge(pet.age)} · {pet.gender}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {/* Step indicator */}
          <div className="flex items-center mb-8">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  i < step ? 'bg-indigo-600 text-white' : i === step ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'
                }`}>
                  {i < step ? '✓' : i + 1}
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 rounded ${i < step ? 'bg-indigo-600' : 'bg-gray-100'}`} />
                )}
              </div>
            ))}
          </div>

          <h2 className="text-xl font-bold text-gray-800 mb-6">{steps[step]}</h2>

          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text" required value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email" required value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel" required value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Home Address</label>
                <input
                  type="text" required value={form.address}
                  onChange={(e) => update('address', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="123 Main St, City, State"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Housing Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {['House', 'Apartment', 'Condo', 'Other'].map((type) => (
                    <button
                      key={type} type="button"
                      onClick={() => update('housingType', type)}
                      className={`py-2.5 rounded-lg border-2 text-sm font-medium transition-colors ${
                        form.housingType === type
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Why do you want to adopt {pet.name}?
              </label>
              <textarea
                required value={form.reason}
                onChange={(e) => update('reason', e.target.value)}
                rows={5}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                placeholder="Tell us about yourself and why you'd be a great match for {pet.name}..."
              />
            </div>
          )}

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button
                onClick={() => {
                  if (step === 0 && (!form.name || !form.email || !form.phone)) return alert('Please fill all fields');
                  if (step === 1 && !form.address) return alert('Please enter your address');
                  setStep(step + 1);
                }}
                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
