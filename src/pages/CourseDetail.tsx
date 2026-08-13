import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, BarChart3, Tag, ExternalLink, Heart, Play, Lock, Crown } from 'lucide-react';
import { useStore, type Course } from '../store/useStore';
import PaymentModal from '../components/PaymentModal';

interface CourseDetailProps {
  course: Course;
  onBack: () => void;
}

export default function CourseDetail({ course, onBack }: CourseDetailProps) {
  const { currentUser, toggleFavorite, addRecentlyViewed, updateProgress } = useStore();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const isFavorited = currentUser?.favorites.includes(course.id) ?? false;
  const progress = currentUser?.progress[course.id] ?? 0;
  const canAccess = !course.locked || (currentUser?.isPremium ?? false);

  const levelColors = {
    Beginner: 'bg-green-500/20 text-green-400 border-green-500/30',
    Intermediate: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    Advanced: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const handleOpen = () => {
    addRecentlyViewed(course.id);
    if (progress === 0) updateProgress(course.id, 5);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="min-h-screen pt-20 pb-12 px-4"
    >
      <div className="max-w-5xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Courses</span>
        </button>

        <div className="glass rounded-2xl overflow-hidden border border-white/10">
          <div className="relative aspect-video md:aspect-[21/9]">
            <img
              src={course.thumbnail}
              alt={course.title}
              className={`w-full h-full object-cover ${!canAccess ? 'blur-md' : ''}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

            {!canAccess && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center border border-gold/30 mx-auto mb-3">
                    <Lock className="w-7 h-7 text-gold" />
                  </div>
                  <p className="text-white font-semibold">Premium Content</p>
                  <p className="text-white/50 text-sm">Unlock to access this course</p>
                </div>
              </div>
            )}

            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${levelColors[course.level]}`}>
                  {course.level}
                </span>
                <span className="flex items-center gap-1 text-sm text-white/70">
                  <Clock className="w-4 h-4" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1 text-sm text-white/70">
                  <BarChart3 className="w-4 h-4" />
                  {progress > 0 ? `${progress}% completed` : 'Not started'}
                </span>
              </div>
              <h1 className="text-2xl md:text-4xl font-bold text-white">{course.title}</h1>
            </div>

            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={() => toggleFavorite(course.id)}
                className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/10 hover:border-gold/30 transition-colors"
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'text-red-400 fill-red-400' : 'text-white/60'}`} />
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-white mb-2">About This Course</h2>
                  <p className="text-white/60 leading-relaxed">{course.description}</p>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-white mb-3">Tags</h2>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 bg-white/5 rounded-lg text-sm text-white/60 border border-white/10 flex items-center gap-1"
                      >
                        <Tag className="w-3 h-3" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {canAccess && (
                  <div>
                    <h2 className="text-lg font-semibold text-white mb-3">Course Links</h2>
                    <div className="space-y-2">
                      {course.links.googleDrive && (
                        <a
                          href={course.links.googleDrive}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 glass rounded-lg border border-white/10 hover:border-gold/30 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-gold" />
                          <span className="text-sm text-white/80">Google Drive</span>
                        </a>
                      )}
                      {course.links.oneDrive && (
                        <a
                          href={course.links.oneDrive}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 glass rounded-lg border border-white/10 hover:border-cyan/30 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-cyan" />
                          <span className="text-sm text-white/80">OneDrive</span>
                        </a>
                      )}
                      {course.links.telegram && (
                        <a
                          href={course.links.telegram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 glass rounded-lg border border-white/10 hover:border-gold/30 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-gold" />
                          <span className="text-sm text-white/80">Telegram Channel</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {canAccess ? (
                  <button
                    onClick={handleOpen}
                    className="w-full py-4 bg-gradient-to-r from-gold/20 to-cyan/20 border border-gold/40 rounded-xl text-white font-semibold hover:border-gold/70 transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5" />
                    Start Learning
                  </button>
                ) : (
                  <div className="glass rounded-xl p-6 border border-gold/20 text-center">
                    <Crown className="w-8 h-8 text-gold mx-auto mb-3" />
                    <h3 className="text-white font-semibold mb-1">Premium Access Required</h3>
                    <p className="text-white/50 text-sm mb-4">Unlock all premium courses and content</p>
                    <button
                      onClick={() => setPaymentOpen(true)}
                      className="w-full py-3 bg-gradient-to-r from-gold/20 to-gold/10 border border-gold/40 rounded-lg text-gold font-medium hover:border-gold/70 transition-all"
                    >
                      Upgrade to Premium
                    </button>
                  </div>
                )}

                <div className="glass rounded-xl p-4 border border-white/10">
                  <h3 className="text-sm font-medium text-white mb-3">Course Info</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-white/50">Category</span>
                      <span className="text-white">{course.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Level</span>
                      <span className="text-white">{course.level}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Duration</span>
                      <span className="text-white">{course.duration}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Status</span>
                      <span className={course.locked ? 'text-gold' : 'text-green-400'}>
                        {course.locked ? 'Premium' : 'Free'}
                      </span>
                    </div>
                  </div>
                </div>

                {progress > 0 && (
                  <div className="glass rounded-xl p-4 border border-white/10">
                    <h3 className="text-sm font-medium text-white mb-2">Your Progress</h3>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-2">
                      <div
                        className="h-full bg-gradient-to-r from-gold to-cyan rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-white/50 text-right">{progress}% completed</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PaymentModal isOpen={paymentOpen} onClose={() => setPaymentOpen(false)} />
    </motion.div>
  );
}
