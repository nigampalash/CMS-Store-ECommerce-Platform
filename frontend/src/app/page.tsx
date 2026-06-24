import React from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  MapPin, 
  Ruler, 
  RotateCcw, 
  ShoppingBag, 
  ShieldCheck 
} from 'lucide-react';

export default function Home() {
  const categories = [
    { name: 'Uniforms Collection', slug: 'uniform', icon: '👕', desc: 'Summer & Winter uniforms, blazers, sweaters, ties, socks and sports sets.' },
    { name: 'Premium Backpacks', slug: 'bags', icon: '🎒', desc: 'Ergonomic, spacious bags with robust compartments and CMS crest prints.' },
    { name: 'Insulated Bottles', slug: 'bottles', icon: '🧪', desc: 'SS flask bottles keeping liquids cold or hot for campus convenience.' },
    { name: 'Stationery Kits', slug: 'stationery', icon: '✏️', desc: 'Graphite pencils, geometric scales, gel pens and canvas cases.' }
  ];

  return (
    <div className="font-sans pb-16 space-y-20 bg-gray-50/50">
      
      {/* 1. Hero Section */}
      <section className="bg-[#002954] text-white py-20 px-6 relative overflow-hidden">
        {/* Decorative subtle background gradients */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cmsBlue-light/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-cmsGold/5 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left relative z-10">
            <div className="inline-flex items-center gap-2 bg-cmsGold/10 border border-cmsGold/30 px-3.5 py-1.5 rounded-full">
              <Sparkles className="h-4 w-4 text-cmsGold" />
              <span className="text-xs font-bold text-cmsGold uppercase tracking-wider">CMS Store Lucknow</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-outfit leading-tight tracking-tight text-white">
              Official Store for <span className="text-cmsGold font-extrabold">CMS Lucknow</span> Uniforms & Stationery
            </h1>
            <p className="text-gray-300 text-sm sm:text-base font-medium max-w-lg leading-relaxed">
              Skip the long queues. Secure premium uniforms, bags, insulated water bottles, shoes, and textbooks online, fully backed by campus pickup counters.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link 
                href="/shop" 
                className="px-8 py-4 bg-cmsGold hover:bg-cmsGold-hover text-cmsBlue font-bold rounded-xl shadow-lg transition duration-200 transform hover:-translate-y-0.5"
              >
                Shop Collection
              </Link>
              <Link 
                href="/booking" 
                className="px-8 py-4 bg-transparent hover:bg-white/10 text-white font-bold rounded-xl border border-white/20 transition duration-200"
              >
                Book Sizing Appointment
              </Link>
            </div>
          </div>

          {/* Right Side: Collage representing Uniform, Bags, Bottles */}
          <div className="relative flex justify-center items-center lg:h-[400px]">
            <div className="grid grid-cols-2 gap-4 w-full max-w-md relative z-10">
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 text-center space-y-3">
                <span className="text-4xl block">👕</span>
                <p className="font-bold text-sm text-white">Girls Summer Set</p>
                <span className="text-xs text-cmsGold font-bold">Class 6-12</span>
              </div>
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 text-center space-y-3 mt-6">
                <span className="text-4xl block">🎒</span>
                <p className="font-bold text-sm text-white">CMS Premium Bag</p>
                <span className="text-xs text-cmsGold font-bold">Double Pocket</span>
              </div>
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 text-center space-y-3">
                <span className="text-4xl block">🧪</span>
                <p className="font-bold text-sm text-white">Insulated Flask</p>
                <span className="text-xs text-cmsGold font-bold">CMS Blue 750ml</span>
              </div>
              <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 text-center space-y-3 mt-6">
                <span className="text-4xl block">✏️</span>
                <p className="font-bold text-sm text-white">Stationery Kit</p>
                <span className="text-xs text-cmsGold font-bold">Complete Pack</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Value Props */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-6 font-sans">
        
        {/* Campus Pickup */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 flex items-start gap-4 shadow-sm">
          <div className="bg-blue-50 p-3 rounded-xl text-cmsBlue">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-outfit text-sm font-bold text-gray-800">Campus Pickup Counter</h4>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">Free packaging. Order pickup from chosen school campus within 48 hours.</p>
          </div>
        </div>

        {/* Size Guide */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 flex items-start gap-4 shadow-sm">
          <div className="bg-amber-50 p-3 rounded-xl text-cmsGold-dark">
            <Ruler className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-outfit text-sm font-bold text-gray-800">Smart Size Recommendation</h4>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">AI analyzes height, weight, and age to select corresponding XS to XL sets.</p>
          </div>
        </div>

        {/* Easy Returns */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 flex items-start gap-4 shadow-sm">
          <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
            <RotateCcw className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-outfit text-sm font-bold text-gray-800">7-Day Fit Guarantee</h4>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">Hassle-free size exchange at counters within 7 days of delivery.</p>
          </div>
        </div>

        {/* Security check */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 flex items-start gap-4 shadow-sm">
          <div className="bg-green-50 p-3 rounded-xl text-green-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-outfit text-sm font-bold text-gray-800">Official Authenticity</h4>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">Approved directly by City Montessori School central administration.</p>
          </div>
        </div>

      </section>

      {/* 3. Category Showcase Grid */}
      <section className="max-w-7xl mx-auto px-6 text-center space-y-10">
        <div>
          <h2 className="text-3xl font-black font-outfit text-cmsBlue">Explore Categories</h2>
          <p className="text-sm text-gray-500 mt-1">Direct access to uniforms, accessories, and essentials</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link 
              href={`/shop?category=${cat.slug}`} 
              key={cat.slug}
              className="bg-white p-8 rounded-2xl border border-gray-200 text-left hover:border-cmsBlue transition duration-300 shadow-sm hover:shadow-md flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <span className="text-4xl block group-hover:scale-110 transition-transform duration-300 w-max">{cat.icon}</span>
                <h3 className="font-outfit text-lg font-bold text-gray-800">{cat.name}</h3>
                <p className="text-xs text-gray-500 leading-relaxed font-medium">{cat.desc}</p>
              </div>
              <span className="text-cmsBlue text-xs font-bold flex items-center gap-1 mt-6">
                Browse Items <ShoppingBag className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Testimonials section */}
      <section className="bg-cmsBlue/5 border-y border-cmsBlue/10 py-16 px-6">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div>
            <h2 className="text-3xl font-black font-outfit text-cmsBlue">Parent Testimonials</h2>
            <p className="text-sm text-gray-500 mt-1">What CMS parents are saying about the online checkout counter</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-150 text-left space-y-4">
              <div className="text-cmsGold text-lg">★★★★★</div>
              <p className="text-xs text-gray-600 italic leading-relaxed font-medium">
                "Finding uniform sizes for my kids used to take hours at the local stores. The AI Size Recommender here got the fitting exactly right, and picking them up from the Gomti Nagar Campus took less than 2 minutes."
              </p>
              <h4 className="font-outfit text-xs font-bold text-gray-800">— S. K. Dwivedi, parent of Aarav (Class 7)</h4>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-150 text-left space-y-4">
              <div className="text-cmsGold text-lg">★★★★★</div>
              <p className="text-xs text-gray-600 italic leading-relaxed font-medium">
                "Excellent service. I purchased the CMS school bag and water bottle online. High-quality materials and official color matching. The integration with Razorpay UPI was instant."
              </p>
              <h4 className="font-outfit text-xs font-bold text-gray-800">— Dr. Preeti Sinha, parent of Anaya (Class 3)</h4>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-150 text-left space-y-4">
              <div className="text-cmsGold text-lg">★★★★★</div>
              <p className="text-xs text-gray-600 italic leading-relaxed font-medium">
                "The Uniform Trial booking feature is awesome. Scheduled measurement slots, visited the Aliganj counter, and completed billing seamlessly without queue standstills."
              </p>
              <h4 className="font-outfit text-xs font-bold text-gray-800">— Rohit Verma, parent of Kabir (Class 1)</h4>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
