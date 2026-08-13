import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Zap, TrendingUp, Users, Award } from 'lucide-react';
import Portal3D from '../components/Portal3D';

interface LandingPageProps {
  onEnterVault: () => void;
}

function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        size: Math.random() * 1.5 + 0.5,
        color: Math.random() > 0.5 ? '#d4af37' : '#ffffff',
        alpha: Math.random() * 0.3 + 0.1,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }} />;
}

export default function LandingPage({ onEnterVault }: LandingPageProps) {
  const [entering, setEntering] = useState(false);

  const handleEnter = () => {
    setEntering(true);
    setTimeout(() => {
      onEnterVault();
    }, 2000);
  };

  return (
    <div className="relative min-h-[100dvh] bg-noise overflow-hidden flex items-center">
      <ParticleBackground />

      <AnimatePresence>
        {entering && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 50, opacity: 1 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="fixed inset-0 z-[200] bg-black"
            style={{ borderRadius: '50%', transformOrigin: 'center center' }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center py-20 lg:py-0">
        
        {/* Left Side: Typography & CTA */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-start pt-12 lg:pt-0"
        >
          <div className="inline-flex items-center gap-2 mb-8 border-b border-gold/30 pb-2">
            <span className="text-xs uppercase tracking-widest text-gold font-medium">01 // Access Granted</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-[5rem] font-medium mb-6 leading-[1.05] tracking-tight">
            Premium<br/>
            knowledge<br/>
            vault.
          </h1>
          
          <p className="text-white/60 text-lg md:text-xl mb-12 max-w-md font-light leading-relaxed">
            Unlock the systems, AI automation workflows, and design skills used by top engineers. No generic advice.
          </p>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            onClick={handleEnter}
            disabled={entering}
            className="group px-8 py-4 bg-white text-black text-lg flex items-center gap-3 hover:bg-gold transition-colors duration-300"
          >
            <span className="font-medium">Enter the Vault</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>

          {/* Asymmetrical Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="mt-20 grid grid-cols-2 gap-x-12 gap-y-8"
          >
            {[
              { icon: Zap, label: 'AI Automation', value: '12+' },
              { icon: TrendingUp, label: 'Business Systems', value: '8+' },
              { icon: Users, label: 'Active Learners', value: '2.5K' },
              { icon: Award, label: 'Premium Courses', value: '50+' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + i * 0.1, duration: 0.8 }}
                className="flex flex-col border-l border-white/10 pl-4"
              >
                <div className="text-2xl font-light text-white mb-1">{stat.value}</div>
                <div className="text-xs text-white/40 tracking-wide uppercase">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Side: 3D Portal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full relative lg:translate-x-12"
        >
          <div className="absolute inset-0 bg-gold/5 blur-[100px] rounded-full pointer-events-none" />
          <Portal3D />
        </motion.div>
      </div>
    </div>
  );
}
