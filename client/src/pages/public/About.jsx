import { useEffect } from 'react';

export default function About() {
  useEffect(() => { document.title = 'About — RentEase'; }, []);
  return (
    <div className="page-container max-w-4xl">
      <div className="text-center mb-14">
        <h1 className="font-display font-bold text-4xl text-dark-50 mb-4">About <span className="text-gradient">RentEase</span></h1>
        <p className="text-dark-400 text-lg max-w-2xl mx-auto">We're on a mission to make quality living accessible to everyone — without the financial burden of buying.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {[
          { year: '2021', label: 'Founded', desc: 'Started in Bangalore with just 50 products' },
          { year: '50K+', label: 'Customers', desc: 'Happy renters across 25+ cities' },
          { year: '500+', label: 'Products', desc: 'Curated furniture & appliances' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-6 text-center">
            <p className="text-3xl font-bold text-gradient font-display mb-1">{stat.year}</p>
            <p className="font-semibold text-dark-200 mb-1">{stat.label}</p>
            <p className="text-dark-500 text-sm">{stat.desc}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-8 mb-8">
        <h2 className="font-display font-bold text-2xl text-dark-100 mb-4">Our Story</h2>
        <div className="space-y-4 text-dark-400 leading-relaxed">
          <p>RentEase was born out of a simple observation: millions of Indians relocate every year for jobs, education, or family — and they're stuck either buying expensive furniture they'll have to sell in 6 months, or living in bare apartments.</p>
          <p>We set out to solve this with a simple, honest rental model: pay monthly, return when you're ready, and let us handle the rest. No hidden fees, no complicated contracts, no deposit nightmares.</p>
          <p>Today, we serve students in Pune, IT professionals in Bangalore, and families moving to new cities across India. Our fleet of 500+ quality-inspected products makes setting up your next home fast, affordable, and stress-free.</p>
        </div>
      </div>

      <div className="glass-card p-8">
        <h2 className="font-display font-bold text-2xl text-dark-100 mb-6">Our Values</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { emoji: '🏠', title: 'Accessibility', desc: 'Quality living should not be a luxury.' },
            { emoji: '♻️', title: 'Sustainability', desc: 'Reuse over replace. Better for your wallet and the planet.' },
            { emoji: '🤝', title: 'Trust', desc: 'Transparent pricing, no hidden charges, ever.' },
            { emoji: '⚡', title: 'Speed', desc: 'Delivered and set up within 48 hours of confirmation.' },
          ].map((v) => (
            <div key={v.title} className="flex gap-4 p-4 bg-dark-800/50 rounded-xl">
              <span className="text-2xl">{v.emoji}</span>
              <div>
                <p className="font-semibold text-dark-100 mb-0.5">{v.title}</p>
                <p className="text-dark-500 text-sm">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
