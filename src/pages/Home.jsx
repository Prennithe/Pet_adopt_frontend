import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-7xl mb-6">🐾</div>
          <h1 className="text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
            Find Your Perfect <span className="text-indigo-600">Furry Friend</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
            Connect with local shelters and give a loving home to a pet in need.
            Thousands of animals are waiting for you.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              to="/pets"
              className="bg-indigo-600 text-white px-8 py-3.5 rounded-full text-lg font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              Browse Pets
            </Link>
            <Link
              to="/register"
              className="bg-white text-indigo-600 border-2 border-indigo-200 px-8 py-3.5 rounded-full text-lg font-semibold hover:border-indigo-400 transition-colors"
            >
              List Your Shelter
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-3 gap-8 text-center">
          {[
            { icon: '🐶', label: 'Pets Available', value: '500+' },
            { icon: '🏠', label: 'Shelters', value: '50+' },
            { icon: '❤️', label: 'Happy Adoptions', value: '1,200+' },
          ].map((s) => (
            <div key={s.label} className="p-6 rounded-2xl bg-gray-50">
              <div className="text-4xl mb-2">{s.icon}</div>
              <div className="text-3xl font-bold text-indigo-600">{s.value}</div>
              <div className="text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-gradient-to-b from-white to-indigo-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Browse Pets', desc: 'Search and filter through hundreds of adorable pets looking for a home.', icon: '🔍' },
              { step: '02', title: 'Apply to Adopt', desc: 'Fill out a simple multi-step adoption application form.', icon: '📝' },
              { step: '03', title: 'Welcome Home', desc: 'Get approved and bring your new best friend home!', icon: '🏡' },
            ].map((item) => (
              <div key={item.step} className="bg-white p-6 rounded-2xl shadow-sm text-center">
                <div className="text-4xl mb-3">{item.icon}</div>
                <div className="text-xs font-bold text-indigo-400 mb-1">STEP {item.step}</div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
