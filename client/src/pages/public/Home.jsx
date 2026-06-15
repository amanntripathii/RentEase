import { Link } from 'react-router-dom';
import { ArrowRightIcon, CheckCircleIcon, StarIcon, TruckIcon, ShieldCheckIcon, CurrencyRupeeIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from 'react';
import { productService } from '../../services/product.service';
import ProductCard from '../../components/product/ProductCard';
import { SkeletonCard } from '../../components/common/Skeleton';

const FEATURES = [
  { icon: CurrencyRupeeIcon, title: 'Affordable Monthly Plans', desc: 'Pay only for what you need. No huge upfront costs.', color: 'primary' },
  { icon: TruckIcon, title: 'Free Delivery & Setup', desc: 'We deliver, install and set up everything at your doorstep.', color: 'accent' },
  { icon: ArrowPathIcon, title: 'Flexible Returns', desc: 'Return anytime or extend your rental period with ease.', color: 'success' },
  { icon: ShieldCheckIcon, title: 'Quality Guaranteed', desc: 'Every item is inspected, cleaned and certified before delivery.', color: 'warning' },
];

const HERO_STATS = [
  { label: 'Happy Customers', value: '50,000+' },
  { label: 'Products Available', value: '500+' },
  { label: 'Cities Covered', value: '25+' },
];

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'RentEase — Affordable Furniture & Appliance Rentals';
    productService.getAll({ limit: 6, available: 'true', sortBy: 'created_at', sortOrder: 'DESC' })
      .then((res) => setFeaturedProducts(res.data.data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* BG decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-500/8 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-900/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full text-primary-400 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                Trusted by 50,000+ customers across India
              </div>
              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-dark-50 leading-tight mb-6">
                Rent Furniture &
                <span className="text-gradient block">Appliances</span>
                Without the Burden
              </h1>
              <p className="text-dark-400 text-lg leading-relaxed mb-8 max-w-lg">
                Students, professionals, and city-movers — get premium furniture and appliances 
                delivered and set up at your doorstep. Monthly plans, zero commitment.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <Link to="/products" className="btn-primary btn-lg gap-2">
                  Browse Products <ArrowRightIcon className="w-5 h-5" />
                </Link>
                <Link to="/register" className="btn-secondary btn-lg">
                  Start Free Today
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-8 pt-6 border-t border-dark-800/60 mb-8">
                {HERO_STATS.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-2xl font-bold text-dark-50 font-display">{stat.value}</p>
                    <p className="text-dark-500 text-xs mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Free Delivery Card (Moved) */}
              <div className="inline-flex glass-card p-4 shadow-xl hover:scale-105 transition-transform duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-success-500/20 rounded-lg flex items-center justify-center">
                    <CheckCircleIcon className="w-5 h-5 text-success-400" />
                  </div>
                  <div>
                    <p className="text-dark-50 font-semibold text-sm">Free Delivery</p>
                    <p className="text-dark-500 text-xs">On all orders</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Image Grid */}
            <div className="relative hidden lg:block animate-slide-up">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="glass-card overflow-hidden aspect-[4/3] rounded-2xl">
                    <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400" alt="Sofa" className="w-full h-full object-cover" />
                  </div>
                  <div className="glass-card overflow-hidden aspect-square rounded-2xl">
                    <img src="https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400" alt="Refrigerator" className="w-full h-full object-cover" />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="glass-card overflow-hidden aspect-square rounded-2xl">
                    <img src="https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400" alt="TV" className="w-full h-full object-cover" />
                  </div>
                  <div className="glass-card overflow-hidden aspect-[4/3] rounded-2xl">
                    <img src="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400" alt="Bed" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-dark-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="section-header text-3xl sm:text-4xl mb-4">Why Choose <span className="text-gradient">RentEase?</span></h2>
            <p className="text-dark-400 max-w-xl mx-auto">Everything you need to set up your home without the financial stress of buying.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="glass-card p-6 hover:border-primary-500/20 transition-all duration-300 group">
                <div className={`w-12 h-12 bg-${feature.color}-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color === 'primary' ? 'primary' : feature.color}-400`} />
                </div>
                <h3 className="font-semibold text-dark-100 mb-2">{feature.title}</h3>
                <p className="text-dark-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <h2 className="section-header text-2xl sm:text-3xl">Shop by <span className="text-gradient">Category</span></h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { cat: 'furniture', label: 'Furniture', desc: 'Beds, sofas, tables, chairs & more', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700', count: '15+ products' },
              { cat: 'appliances', label: 'Appliances', desc: 'ACs, refrigerators, washing machines & more', img: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=700', count: '15+ products' },
            ].map((item) => (
              <Link key={item.cat} to={`/products?category=${item.cat}`}
                className="relative overflow-hidden rounded-2xl h-64 group block"
              >
                <img src={item.img} alt={item.label} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950/90 via-dark-950/40 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6">
                  <p className="text-primary-400 text-sm font-medium mb-1">{item.count}</p>
                  <h3 className="text-dark-50 text-2xl font-bold font-display mb-1">{item.label}</h3>
                  <p className="text-dark-400 text-sm">{item.desc}</p>
                </div>
                <div className="absolute top-4 right-4 p-2 bg-dark-950/60 backdrop-blur-sm rounded-lg text-dark-300 group-hover:text-primary-400 transition-colors">
                  <ArrowRightIcon className="w-5 h-5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 border-t border-dark-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <h2 className="section-header text-2xl sm:text-3xl">Featured <span className="text-gradient">Products</span></h2>
            <Link to="/products" className="btn-ghost text-sm gap-1">View all <ArrowRightIcon className="w-4 h-4" /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)
            }
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden glass-card p-10 sm:p-16 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 via-transparent to-accent-500/10" />
            <div className="relative">
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-dark-50 mb-4">
                Ready to set up your <span className="text-gradient">dream home?</span>
              </h2>
              <p className="text-dark-400 mb-8 max-w-lg mx-auto">
                Join thousands of students and professionals who rent smarter with RentEase.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="btn-primary btn-lg">Get Started — It's Free</Link>
                <Link to="/products" className="btn-secondary btn-lg">Browse Products</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
