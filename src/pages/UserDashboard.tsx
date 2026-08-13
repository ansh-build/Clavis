import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Clock, BookOpen, Crown, TrendingUp, Award } from 'lucide-react';
import { useStore } from '../store/useStore';
import CourseCard from '../components/CourseCard';
import { useState } from 'react';
import CourseDetail from './CourseDetail';
import PaymentModal from '../components/PaymentModal';

interface UserDashboardProps {
  onBack: () => void;
}

export default function UserDashboard({ onBack }: UserDashboardProps) {
  const { currentUser, courses } = useStore();
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);

  if (!currentUser) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <p className="text-white/50">Please sign in to view your dashboard</p>
      </div>
    );
  }

  const favoriteCourses = courses.filter((c) => currentUser.favorites.includes(c.id));
  const recentCourses = courses.filter((c) => currentUser.recentlyViewed.includes(c.id));
  const inProgressCourses = courses.filter((c) => (currentUser.progress[c.id] ?? 0) > 0);

  const totalProgress = Object.values(currentUser.progress).reduce((a, b) => a + b, 0);
  const avgProgress = Object.keys(currentUser.progress).length > 0
    ? Math.round(totalProgress / Object.keys(currentUser.progress).length)
    : 0;

  const course = selectedCourse ? courses.find((c) => c.id === selectedCourse) : null;
  if (course) {
    return <CourseDetail course={course} onBack={() => setSelectedCourse(null)} />;
  }

  return (
    <div className="min-h-screen pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold mb-1">
            <span className="text-white">Welcome, </span>
            <span className="gradient-text">{currentUser.name}</span>
          </h1>
          <p className="text-white/50">Track your learning journey</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { icon: BookOpen, label: 'Courses', value: courses.length, color: 'text-cyan' },
            { icon: Heart, label: 'Favorites', value: favoriteCourses.length, color: 'text-red-400' },
            { icon: TrendingUp, label: 'In Progress', value: inProgressCourses.length, color: 'text-green-400' },
            { icon: Award, label: 'Avg Progress', value: `${avgProgress}%`, color: 'text-gold' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-4 border border-white/10"
            >
              <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-xs text-white/50">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {!currentUser.isPremium && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-xl p-6 border border-gold/20 mb-10 bg-gradient-to-r from-gold/5 to-transparent"
          >
            <div className="flex items-center gap-3 mb-2">
              <Crown className="w-6 h-6 text-gold" />
              <h2 className="text-lg font-semibold text-gold">Upgrade to Premium</h2>
            </div>
            <p className="text-white/60 text-sm mb-4">
              Unlock all premium courses, exclusive content, and advanced learning paths.
            </p>
            <button
              onClick={() => setPaymentOpen(true)}
              className="px-8 py-3 bg-gradient-to-r from-gold/20 to-cyan/20 border border-gold/40 rounded-lg text-white text-sm font-medium hover:border-gold/70 transition-all"
            >
              Upgrade to Premium — ₹999
            </button>
          </motion.div>
        )}

        {inProgressCourses.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan" />
              Continue Watching
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {inProgressCourses.slice(0, 4).map((course, index) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  index={index}
                  onOpen={(c) => setSelectedCourse(c.id)}
                />
              ))}
            </div>
          </div>
        )}

        {recentCourses.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-gold" />
              Recently Viewed
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {recentCourses.slice(0, 4).map((course, index) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  index={index}
                  onOpen={(c) => setSelectedCourse(c.id)}
                />
              ))}
            </div>
          </div>
        )}

        {favoriteCourses.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-400" />
              Saved Courses
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favoriteCourses.map((course, index) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  index={index}
                  onOpen={(c) => setSelectedCourse(c.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <PaymentModal isOpen={paymentOpen} onClose={() => setPaymentOpen(false)} />
    </div>
  );
}
