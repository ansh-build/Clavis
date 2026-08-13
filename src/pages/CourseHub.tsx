import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Grid3X3, List, ArrowLeft, BookOpen } from 'lucide-react';
import { useStore, type Course } from '../store/useStore';
import CourseCard from '../components/CourseCard';
import SearchBar from '../components/SearchBar';
import CourseDetail from './CourseDetail';
import PaymentModal from '../components/PaymentModal';

export default function CourseHub() {
  const {
    courses,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    levelFilter,
    tagFilter,
    statusFilter,
    currentUser,
  } = useStore();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const filteredCourses = useMemo(() => {
    let result = courses;

    if (selectedCategory) {
      result = result.filter((c) => c.category === selectedCategory);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (levelFilter) {
      result = result.filter((c) => c.level === levelFilter);
    }

    if (tagFilter) {
      result = result.filter((c) => c.tags.includes(tagFilter));
    }

    if (statusFilter !== 'all') {
      const isLocked = statusFilter === 'locked';
      result = result.filter((c) =>
        isLocked ? c.locked && !currentUser?.isPremium : !c.locked || currentUser?.isPremium
      );
    }

    return result;
  }, [courses, selectedCategory, searchQuery, levelFilter, tagFilter, statusFilter, currentUser]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    categories.forEach((cat) => {
      counts[cat] = courses.filter((c) => c.category === cat).length;
    });
    return counts;
  }, [courses, categories]);

  const handleOpenCourse = (course: Course) => {
    const canAccess = !course.locked || (currentUser?.isPremium ?? false);
    if (canAccess) {
      setSelectedCourse(course);
    } else {
      setPaymentOpen(true);
    }
  };

  if (selectedCourse) {
    return (
      <CourseDetail
        course={selectedCourse}
        onBack={() => setSelectedCourse(null)}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
          className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 mb-6 border-b border-white/10 pb-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">02 // The Library</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-medium tracking-tight mb-4">
              Knowledge <span className="text-white/40 font-light">Network</span>
            </h1>
          </div>
          
          <div className="w-full md:w-96">
            <SearchBar />
          </div>
        </motion.div>

        {!selectedCategory && !searchQuery && !levelFilter && !tagFilter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mb-20"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.map((category, index) => (
                <motion.button
                  key={category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 + index * 0.05, ease: [0.32, 0.72, 0, 1] }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedCategory(category)}
                  className="group relative bg-white/5 p-1 rounded-3xl text-left transition-fluid hover:bg-white/10"
                >
                  <div className="bg-[#080808] rounded-[calc(1.5rem-0.25rem)] p-5 h-full border border-white/5 shadow-inner-glow transition-fluid group-hover:border-white/10">
                    <BookOpen strokeWidth={1.25} className="w-5 h-5 text-gold/60 mb-6 transition-fluid group-hover:text-gold" />
                    <div className="text-sm font-medium text-white/80 leading-tight mb-1">{category}</div>
                    <div className="text-[10px] uppercase tracking-widest text-white/30">{categoryCounts[category] || 0} courses</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-12 flex items-center gap-3"
          >
            <button
              onClick={() => setSelectedCategory(null)}
              className="flex items-center gap-2 text-white/40 hover:text-white text-xs uppercase tracking-widest transition-colors"
            >
              <ArrowLeft strokeWidth={1.25} className="w-4 h-4" />
              <span>All Categories</span>
            </button>
            <span className="text-white/20">/</span>
            <span className="text-gold text-xs uppercase tracking-widest">{selectedCategory}</span>
          </motion.div>
        )}

        <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
          <div className="text-[10px] uppercase tracking-widest text-white/40">
            {filteredCourses.length} Results
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-full transition-fluid ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}
            >
              <Grid3X3 strokeWidth={1.25} className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-full transition-fluid ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}
            >
              <List strokeWidth={1.25} className="w-4 h-4" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {filteredCourses.length > 0 ? (
            <motion.div
              key={`${viewMode}-${selectedCategory}-${searchQuery}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8'
                  : 'space-y-6'
              }
            >
              {filteredCourses.map((course, index) => (
                <div 
                  key={course.id}
                  className={viewMode === 'grid' && index === 0 && !searchQuery && !selectedCategory ? 'md:col-span-2 md:row-span-2' : ''}
                >
                  <CourseCard
                    course={course}
                    index={index}
                    onOpen={handleOpenCourse}
                  />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-32 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10">
                <BookOpen strokeWidth={1} className="w-8 h-8 text-white/20" />
              </div>
              <p className="text-white/40 font-light text-lg">No coordinates found for this query.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <PaymentModal isOpen={paymentOpen} onClose={() => setPaymentOpen(false)} />
    </div>
  );
}
