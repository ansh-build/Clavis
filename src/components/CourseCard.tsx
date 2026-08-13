import { motion } from 'framer-motion';
import { Lock, Unlock, Clock, Star, Heart } from 'lucide-react';
import { useStore, type Course } from '../store/useStore';

interface CourseCardProps {
  course: Course;
  index: number;
  onOpen: (course: Course) => void;
}

export default function CourseCard({ course, index, onOpen }: CourseCardProps) {
  const { currentUser, toggleFavorite } = useStore();
  const isFavorited = currentUser?.favorites.includes(course.id) ?? false;
  const progress = currentUser?.progress[course.id] ?? 0;

  const canAccess = !course.locked || (currentUser?.isPremium ?? false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.1, ease: [0.32, 0.72, 0, 1] }}
      className="group"
    >
      {/* Outer Shell (Double Bezel) */}
      <div className={`p-1.5 rounded-[2rem] transition-fluid ${
        canAccess ? 'bg-white/5 hover:bg-white/10' : 'bg-white/[0.02]'
      }`}>
        {/* Inner Core */}
        <div className={`relative h-full bg-[#080808] rounded-[calc(2rem-0.375rem)] shadow-inner-glow overflow-hidden flex flex-col transition-fluid ${
          !canAccess ? 'opacity-70' : ''
        }`}>
          
          <div className="relative aspect-[4/3] w-full overflow-hidden">
            <img
              src={course.thumbnail}
              alt={course.title}
              className={`w-full h-full object-cover transition-fluid duration-1000 group-hover:scale-105 ${
                !canAccess ? 'blur-md opacity-50' : 'opacity-80 group-hover:opacity-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent opacity-80" />

            {!canAccess && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center border border-white/10">
                  <Lock strokeWidth={1.25} className="w-5 h-5 text-white/40" />
                </div>
              </div>
            )}

            {course.featured && (
              <div className="absolute top-4 left-4 px-3 py-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-[10px] tracking-widest uppercase font-medium text-gold flex items-center gap-1.5">
                <Star strokeWidth={1.5} className="w-3 h-3 fill-gold/20" />
                Featured
              </div>
            )}

            <div className="absolute top-4 right-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(course.id);
                }}
                className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 hover:bg-white/10 transition-colors"
              >
                <Heart strokeWidth={1.25} className={`w-4 h-4 ${isFavorited ? 'text-red-400 fill-red-400' : 'text-white/60'}`} />
              </button>
            </div>
          </div>

          <div className="p-6 flex flex-col flex-grow">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[10px] uppercase tracking-widest text-gold/80 border border-gold/20 px-2 py-0.5 rounded-full">
                {course.level}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-white/40">
                <Clock strokeWidth={1.25} className="w-3.5 h-3.5" />
                {course.duration}
              </span>
            </div>

            <h3 className="text-white font-medium text-lg mb-2 leading-snug">{course.title}</h3>
            <p className="text-white/40 text-sm font-light mb-6 line-clamp-2 leading-relaxed">{course.description}</p>

            <div className="mt-auto">
              {canAccess && progress > 0 && (
                <div className="mb-5">
                  <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/40 mb-2">
                    <span>Progress</span>
                    <span className="text-white/60">{progress}%</span>
                  </div>
                  <div className="h-0.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gold rounded-full" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              <button
                onClick={() => onOpen(course)}
                disabled={!canAccess}
                className={`w-full group/btn relative flex items-center justify-between p-1.5 rounded-full transition-fluid ${
                  canAccess
                    ? 'bg-white/5 hover:bg-white/10 active:scale-[0.98]'
                    : 'bg-white/[0.02] cursor-not-allowed'
                }`}
              >
                <span className={`pl-4 text-xs tracking-widest uppercase font-medium ${canAccess ? 'text-white' : 'text-white/30'}`}>
                  {canAccess ? 'Open Course' : 'Locked'}
                </span>
                
                {/* Nested Island Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-fluid ${
                  canAccess ? 'bg-gold text-black group-hover/btn:scale-105 group-hover/btn:translate-x-[-2px]' : 'bg-white/5 text-white/30'
                }`}>
                  {canAccess ? (
                    <Unlock strokeWidth={1.5} className="w-4 h-4" />
                  ) : (
                    <Lock strokeWidth={1.5} className="w-4 h-4" />
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
