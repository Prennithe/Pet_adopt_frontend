import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const emptyPet = { name: '', type: 'Dog', breed: '', age: { years: 0, months: 0, days: 0 }, gender: 'Male', vaccinated: false, location: '', shelterContact: '', images: '', description: '', status: 'Available' };

// Age utility functions
const normalizeAge = (age) => {
  let { years = 0, months = 0, days = 0 } = age;

  // Convert excess days to months (30 days = 1 month)
  if (days >= 30) {
    const extraMonths = Math.floor(days / 30);
    months += extraMonths;
    days = days % 30;
  }

  // Convert excess months to years (12 months = 1 year)
  if (months >= 12) {
    const extraYears = Math.floor(months / 12);
    years += extraYears;
    months = months % 12;
  }

  // Ensure constraints
  months = Math.min(months, 11);
  days = Math.min(days, 29);

  return { years, months, days };
};

const parseAgeText = (text) => {
  if (!text || typeof text !== 'string') return null;

  const age = { years: 0, months: 0, days: 0 };

  // Match patterns like "1 year", "2 months", "3 days"
  const matches = text.match(/\d+\s*(?:year|yr|month|mo|day|d)s?\b/gi) || [];

  matches.forEach(match => {
    const num = parseInt(match.match(/\d+/)[0]);
    if (match.toLowerCase().includes('year') || match.toLowerCase().includes('yr')) {
      age.years = num;
    } else if (match.toLowerCase().includes('month') || match.toLowerCase().includes('mo')) {
      age.months = num;
    } else if (match.toLowerCase().includes('day') || match.toLowerCase().includes('d')) {
      age.days = num;
    }
  });

  return normalizeAge(age);
};

const formatAge = (age) => {
  if (!age) return 'Unknown';

  const parts = [];
  if (age.years > 0) parts.push(`${age.years}y`);
  if (age.months > 0) parts.push(`${age.months}mo`);
  if (age.days > 0) parts.push(`${age.days}d`);

  return parts.length > 0 ? parts.join(' ') : '<1d';
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('pets');
  const [pets, setPets] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editPet, setEditPet] = useState(null);
  const [form, setForm] = useState(emptyPet);
  const [loading, setLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'SHELTER') { navigate('/login'); return; }
    fetchPets();
    fetchApplications();
  }, []);

  const fetchPets = async () => {
    const { data } = await api.get('/pets/shelter/mine');
    setPets(data);
  };

  const fetchApplications = async () => {
    const { data } = await api.get('/applications/shelter');
    setApplications(data);
  };

  const openAdd = () => {
    setForm(emptyPet);
    setEditPet(null);
    setUploadedImages([]);
    setImagePreview([]);
    setShowForm(true);
  };

  const openEdit = (pet) => {
    setForm({
      ...pet,
      age: pet.age || { years: 0, months: 0, days: 0 },
    });
    setEditPet(pet._id);
    setUploadedImages(pet.images || []);
    setImagePreview(pet.images ? pet.images.map(img => `http://localhost:5000/uploads/${img}`) : []);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();

      // Add basic form data
      formData.append('name', form.name);
      formData.append('type', form.type);
      formData.append('breed', form.breed || '');
      formData.append('age', JSON.stringify(form.age));
      formData.append('gender', form.gender);
      formData.append('vaccinated', form.vaccinated.toString());
      formData.append('location', form.location || '');
      formData.append('shelterContact', form.shelterContact || '');
      formData.append('description', form.description || '');
      formData.append('status', form.status);

      // Add existing images to keep
      if (editPet && uploadedImages.length > 0) {
        formData.append('existingImages', JSON.stringify(uploadedImages));
      }

      // Add new image files
      imagePreview.forEach((preview, index) => {
        if (preview.file) {
          formData.append('images', preview.file);
        }
      });

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };

      if (editPet) {
        await api.put(`/pets/${editPet}`, formData, config);
      } else {
        await api.post('/pets', formData, config);
      }

      setShowForm(false);
      fetchPets();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving pet');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this pet?')) return;
    await api.delete(`/pets/${id}`);
    fetchPets();
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const newPreviews = files.map(file => ({
      url: URL.createObjectURL(file),
      file: file
    }));

    setImagePreview(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    setImagePreview(prev => prev.filter((_, i) => i !== index));
    // If it's an existing image, also remove from uploadedImages
    if (index < uploadedImages.length) {
      setUploadedImages(prev => prev.filter((_, i) => i !== index));
    }
  };

  const updateAppStatus = async (id, status) => {
    if (!confirm(`Are you sure you want to ${status.toLowerCase()} this application?`)) return;
    try {
      await api.patch(`/applications/${id}/status`, { status });
      fetchApplications();
    } catch (err) {
      alert(`Failed to ${status.toLowerCase()}: ${err.response?.data?.message || err.message}`);
    }
  };

  const statusBadge = (status) => {
    const colors = { PENDING: 'bg-yellow-100 text-yellow-700', APPROVED: 'bg-green-100 text-green-700', REJECTED: 'bg-red-100 text-red-600' };
    return <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colors[status]}`}>{status}</span>;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Shelter Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
        </div>
        {tab === 'pets' && (
          <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2">
            + Add Pet
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-8">
        {['pets', 'applications'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-colors ${
              tab === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t} {t === 'pets' ? `(${pets.length})` : `(${applications.length})`}
          </button>
        ))}
      </div>

      {/* Pets Tab */}
      {tab === 'pets' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pets.length === 0 && (
            <div className="col-span-3 text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">🐾</div>
              <p>No pets listed yet. Add your first pet!</p>
            </div>
          )}
          {pets.map((pet) => (
            <div key={pet._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="h-40 bg-gray-50 flex items-center justify-center text-5xl overflow-hidden">
                {pet.images?.[0] ? (
                  <img src={`http://localhost:5000/uploads/${pet.images[0]}`} alt={pet.name} className="w-full h-full object-cover" />
                ) : (
                  pet.type === 'Dog' ? '🐶' : pet.type === 'Cat' ? '🐱' : '🐾'
                )}
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-800">{pet.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    pet.status === 'Available' ? 'bg-green-100 text-green-700' :
                    pet.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'
                  }`}>{pet.status}</span>
                </div>
                <p className="text-sm text-gray-500 mb-4">{pet.breed || pet.type} · {formatAge(pet.age)} · {pet.gender}</p>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(pet)} className="flex-1 border border-gray-200 text-gray-600 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(pet._id)} className="flex-1 border border-red-100 text-red-500 py-1.5 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Applications Tab */}
      {tab === 'applications' && (
        <div className="space-y-4">
          {applications.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">📋</div>
              <p>No applications yet.</p>
            </div>
          )}
          {applications.map((app) => (
            <div key={app._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-gray-800">{app.name}</h3>
                    {statusBadge(app.status)}
                  </div>
                  <p className="text-sm text-gray-500">{app.email} · {app.phone}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Pet: <span className="font-medium text-gray-700">{app.petId?.name}</span> · {app.housingType} · {app.address}
                  </p>
                  <p className="text-sm text-gray-600 mt-2 italic">"{app.reason}"</p>
                </div>
                {app.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateAppStatus(app._id, 'APPROVED')}
                      className="bg-green-50 text-green-700 border border-green-200 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-100 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => updateAppStatus(app._id, 'REJECTED')}
                      className="bg-red-50 text-red-600 border border-red-200 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pet Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">{editPet ? 'Edit Pet' : 'Add New Pet'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Type *</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                    {['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Breed</label>
                  <input value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Age *</label>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <input
                        required
                        type="number"
                        min="0"
                        placeholder="Years"
                        value={form.age.years}
                        onChange={(e) => {
                          const newAge = { ...form.age, years: parseInt(e.target.value) || 0 };
                          setForm({ ...form, age: normalizeAge(newAge) });
                        }}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      />
                      <span className="text-xs text-gray-500 block mt-1">Years</span>
                    </div>
                    <div>
                      <input
                        type="number"
                        min="0"
                        max="11"
                        placeholder="Months"
                        value={form.age.months}
                        onChange={(e) => {
                          const newAge = { ...form.age, months: parseInt(e.target.value) || 0 };
                          setForm({ ...form, age: normalizeAge(newAge) });
                        }}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      />
                      <span className="text-xs text-gray-500 block mt-1">Months (0-11)</span>
                    </div>
                    <div>
                      <input
                        type="number"
                        min="0"
                        max="29"
                        placeholder="Days"
                        value={form.age.days}
                        onChange={(e) => {
                          const newAge = { ...form.age, days: parseInt(e.target.value) || 0 };
                          setForm({ ...form, age: normalizeAge(newAge) });
                        }}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                      />
                      <span className="text-xs text-gray-500 block mt-1">Days (0-29)</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <input
                      type="text"
                      placeholder="Or enter age as text (e.g., '1 year 3 months')"
                      onChange={(e) => {
                        const parsed = parseAgeText(e.target.value);
                        if (parsed) {
                          setForm({ ...form, age: parsed });
                        }
                      }}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300">
                    <option>Available</option>
                    <option>Pending</option>
                    <option>Adopted</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Location</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="City, State" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Shelter Contact (Phone)</label>
                <input
                  type="tel"
                  value={form.shelterContact}
                  onChange={(e) => setForm({ ...form, shelterContact: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  placeholder="(555) 123-4567"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Pet Images</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <p className="text-xs text-gray-500 mt-1">Select multiple images (max 5MB each)</p>

                {/* Image Preview */}
                {imagePreview.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {imagePreview.map((preview, index) => (
                      <div key={index} className="relative">
                        <img
                          src={preview.url}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-20 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="vaccinated" checked={form.vaccinated}
                  onChange={(e) => setForm({ ...form, vaccinated: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600" />
                <label htmlFor="vaccinated" className="text-sm text-gray-700">Vaccinated</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60">
                  {loading ? 'Saving...' : editPet ? 'Update Pet' : 'Add Pet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
