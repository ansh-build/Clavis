import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SearchBar() {
  const {
    searchQuery,
    setSearchQuery,
    levelFilter,
    setLevelFilter,
    tagFilter,
    setTagFilter,
    statusFilter,
    setStatusFilter,
    courses,
  } = useStore();

  const [showFilters, setShowFilters] = useState(false);

  const allTags = Array.from(new Set(courses.flatMap((c) => c.tags)));

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search courses, categories, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-10 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:border-gold/50 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-3 rounded-xl border transition-all flex items-center gap-2 ${
            showFilters ? 'border-gold/50 bg-gold/10 text-gold' : 'border-white/10 bg-white/5 text-white/60'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline text-sm">Filters</span>
        </button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 overflow-hidden"
          >
            <div className="glass rounded-xl p-4 border border-white/10 space-y-4">
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">Level</label>
                <div className="flex flex-wrap gap-2">
                  {['Beginner', 'Intermediate', 'Advanced'].map((level) => (
                    <button
                      key={level}
                      onClick={() => setLevelFilter(levelFilter === level ? null : level)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                        levelFilter === level
                          ? 'border-gold/50 bg-gold/10 text-gold'
                          : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {allTags.slice(0, 12).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                        tagFilter === tag
                          ? 'border-cyan/50 bg-cyan/10 text-cyan'
                          : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">Status</label>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'unlocked', 'locked'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-all capitalize ${
                        statusFilter === status
                          ? 'border-gold/50 bg-gold/10 text-gold'
                          : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
