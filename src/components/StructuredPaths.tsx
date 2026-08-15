import { ArrowRight, Layers, Target, Compass } from 'lucide-react';

export default function StructuredPaths() {
  const paths = [
    {
      id: 1,
      title: 'Agency Founder',
      desc: 'Build, launch, and scale a profitable B2B agency from scratch.',
      icon: <Layers className="w-6 h-6" />,
      courses: 4,
      duration: '45 hours',
    },
    {
      id: 2,
      title: 'Digital Creator',
      desc: 'Monetize your audience with digital products and cohort courses.',
      icon: <Target className="w-6 h-6" />,
      courses: 3,
      duration: '28 hours',
    },
    {
      id: 3,
      title: 'Automation Expert',
      desc: 'Master Make.com, Zapier, and AI APIs to automate workflows.',
      icon: <Compass className="w-6 h-6" />,
      courses: 5,
      duration: '60 hours',
    },
  ];

  return (
    <section id="paths" className="section relative border-t border-white/5">
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>
      
      <div className="section__inner">
        <div className="paths-section__header">
          <div className="paths-section__header-left">
            <span className="paths-section__eyebrow">LEARN. BUILD. SCALE. /</span>
            <h2 className="paths-section__title">Structured Paths to Mastery</h2>
          </div>
          <button className="paths-section__view-all">
            View All Paths <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {paths.map(path => (
            <div 
              key={path.id} 
              className="bg-[#0a0a0c] border border-white/5 rounded-2xl p-8 hover:border-white/15 transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 mb-6 group-hover:text-gold group-hover:border-gold/30 transition-colors">
                {path.icon}
              </div>
              <h3 className="text-xl font-medium text-white mb-3 group-hover:text-gold transition-colors">{path.title}</h3>
              <p className="text-sm text-white/40 leading-relaxed mb-8">{path.desc}</p>
              
              <div className="flex items-center justify-between border-t border-white/10 pt-6">
                <div className="text-xs text-white/30 tracking-wider uppercase font-medium">
                  {path.courses} Courses • {path.duration}
                </div>
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 group-hover:bg-gold group-hover:text-black transition-colors">
                  <ArrowRight size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
