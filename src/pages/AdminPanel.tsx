import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Users, BookOpen, DollarSign, BarChart3,
  Plus, Trash2, Edit2, Lock, Unlock, Star, Check, X,
  Shield, TrendingUp, Lock as LockIcon
} from 'lucide-react';
import { useStore, type Course } from '../store/useStore';

interface AdminPanelProps {
  onBack: () => void;
}

type AdminTab = 'dashboard' | 'courses' | 'users' | 'payments' | 'announcements';

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const {
    courses,
    users,
    paymentRequests,
    announcements,
    currentUser,
    addCourse,
    updateCourse,
    deleteCourse,
    toggleLock,
    updateUser,
    deleteUser,
    approvePayment,
    rejectPayment,
    addAnnouncement,
    deleteAnnouncement,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    level: 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced',
    tags: '',
    duration: '',
    thumbnail: '',
    locked: false,
    premiumOnly: false,
    googleDrive: '',
    oneDrive: '',
    telegram: '',
  });

  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '' });

  if (!currentUser?.isAdmin) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <p className="text-white/50">Unauthorized access</p>
      </div>
    );
  }

  const stats = {
    totalUsers: users.length,
    totalCourses: courses.length,
    lockedCourses: courses.filter((c) => c.locked).length,
    unlockedCourses: courses.filter((c) => !c.locked).length,
    pendingPayments: paymentRequests.filter((p) => p.status === 'pending').length,
    totalRevenue: paymentRequests.filter((p) => p.status === 'approved').length * 999,
  };

  const handleSaveCourse = () => {
    const tags = courseForm.tags.split(',').map((t) => t.trim()).filter(Boolean);
    const courseData = {
      title: courseForm.title,
      description: courseForm.description,
      category: courseForm.category,
      level: courseForm.level,
      tags,
      duration: courseForm.duration,
      thumbnail: courseForm.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop',
      locked: courseForm.locked,
      premiumOnly: courseForm.premiumOnly,
      links: {
        googleDrive: courseForm.googleDrive || undefined,
        oneDrive: courseForm.oneDrive || undefined,
        telegram: courseForm.telegram || undefined,
      },
    };

    if (editingCourse) {
      updateCourse(editingCourse.id, courseData);
    } else {
      addCourse(courseData);
    }

    setShowCourseForm(false);
    setEditingCourse(null);
    setCourseForm({
      title: '', description: '', category: '', level: 'Beginner',
      tags: '', duration: '', thumbnail: '', locked: false, premiumOnly: false,
      googleDrive: '', oneDrive: '', telegram: '',
    });
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      tags: course.tags.join(', '),
      duration: course.duration,
      thumbnail: course.thumbnail,
      locked: course.locked,
      premiumOnly: course.premiumOnly,
      googleDrive: course.links.googleDrive || '',
      oneDrive: course.links.oneDrive || '',
      telegram: course.links.telegram || '',
    });
    setShowCourseForm(true);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'payments', label: 'Payments', icon: DollarSign },
    { id: 'announcements', label: 'Announcements', icon: Star },
  ];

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

        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-7 h-7 text-gold" />
          <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm border transition-all ${
                activeTab === tab.id
                  ? 'border-gold/50 bg-gold/10 text-gold'
                  : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20'
              }`}
            >
              {(() => {
                const Icon = tab.icon as React.FC<{ className?: string }>;
                return <Icon className="w-4 h-4" />;
              })()}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                {[
                  { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-cyan' },
                  { label: 'Total Courses', value: stats.totalCourses, icon: BookOpen, color: 'text-gold' },
                  { label: 'Locked', value: stats.lockedCourses, icon: LockIcon, color: 'text-red-400' },
                  { label: 'Unlocked', value: stats.unlockedCourses, icon: Unlock, color: 'text-green-400' },
                  { label: 'Pending Payments', value: stats.pendingPayments, icon: DollarSign, color: 'text-yellow-400' },
                  { label: 'Revenue', value: `₹${stats.totalRevenue}`, icon: TrendingUp, color: 'text-gold' },
                ].map((stat) => (
                  <div key={stat.label} className="glass rounded-xl p-4 border border-white/10">
                    <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
                    <div className="text-xl font-bold text-white">{stat.value}</div>
                    <div className="text-xs text-white/50">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass rounded-xl p-6 border border-white/10">
                  <h3 className="text-lg font-semibold text-white mb-4">Course Distribution</h3>
                  <div className="space-y-3">
                    {['Beginner', 'Intermediate', 'Advanced'].map((level) => {
                      const count = courses.filter((c) => c.level === level).length;
                      const pct = stats.totalCourses > 0 ? (count / stats.totalCourses) * 100 : 0;
                      return (
                        <div key={level}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-white/70">{level}</span>
                            <span className="text-white/50">{count}</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-gold to-cyan rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="glass rounded-xl p-6 border border-white/10">
                  <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {users.slice(-5).reverse().map((user) => (
                      <div key={user.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold text-xs font-bold">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-white/80">{user.name}</div>
                            <div className="text-white/40 text-xs">{user.email}</div>
                          </div>
                        </div>
                        <span className={`text-xs ${user.isPremium ? 'text-gold' : 'text-white/40'}`}>
                          {user.isPremium ? 'Premium' : 'Free'}
                        </span>
                      </div>
                    ))}
                    {users.length === 0 && (
                      <p className="text-white/40 text-sm">No users yet</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'courses' && (
            <motion.div
              key="courses"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-white">Manage Courses</h2>
                <button
                  onClick={() => {
                    setEditingCourse(null);
                    setCourseForm({
                      title: '', description: '', category: '', level: 'Beginner',
                      tags: '', duration: '', thumbnail: '', locked: false, premiumOnly: false,
                      googleDrive: '', oneDrive: '', telegram: '',
                    });
                    setShowCourseForm(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-gold/20 border border-gold/40 rounded-lg text-gold text-sm hover:border-gold/70 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add Course
                </button>
              </div>

              {showCourseForm && (
                <div className="glass rounded-xl p-6 border border-gold/20 mb-6">
                  <h3 className="text-white font-semibold mb-4">
                    {editingCourse ? 'Edit Course' : 'Add New Course'}
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Course Title"
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Category"
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none"
                    />
                    <select
                      value={courseForm.level}
                      onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:border-gold/50 focus:outline-none"
                    >
                      <option value="Beginner" className="bg-navy">Beginner</option>
                      <option value="Intermediate" className="bg-navy">Intermediate</option>
                      <option value="Advanced" className="bg-navy">Advanced</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Duration (e.g. 8h 30m)"
                      value={courseForm.duration}
                      onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Thumbnail URL"
                      value={courseForm.thumbnail}
                      onChange={(e) => setCourseForm({ ...courseForm, thumbnail: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none md:col-span-2"
                    />
                    <textarea
                      placeholder="Description"
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none md:col-span-2 h-20 resize-none"
                    />
                    <input
                      type="text"
                      placeholder="Tags (comma separated)"
                      value={courseForm.tags}
                      onChange={(e) => setCourseForm({ ...courseForm, tags: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none md:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="Google Drive Link"
                      value={courseForm.googleDrive}
                      onChange={(e) => setCourseForm({ ...courseForm, googleDrive: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="OneDrive Link"
                      value={courseForm.oneDrive}
                      onChange={(e) => setCourseForm({ ...courseForm, oneDrive: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Telegram Link"
                      value={courseForm.telegram}
                      onChange={(e) => setCourseForm({ ...courseForm, telegram: e.target.value })}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none"
                    />
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-sm text-white/70">
                        <input
                          type="checkbox"
                          checked={courseForm.locked}
                          onChange={(e) => setCourseForm({ ...courseForm, locked: e.target.checked })}
                          className="rounded border-white/20"
                        />
                        Locked
                      </label>
                      <label className="flex items-center gap-2 text-sm text-white/70">
                        <input
                          type="checkbox"
                          checked={courseForm.premiumOnly}
                          onChange={(e) => setCourseForm({ ...courseForm, premiumOnly: e.target.checked })}
                          className="rounded border-white/20"
                        />
                        Premium Only
                      </label>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={handleSaveCourse}
                      className="px-6 py-2 bg-gold/20 border border-gold/40 rounded-lg text-gold text-sm hover:border-gold/70 transition-all"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setShowCourseForm(false)}
                      className="px-6 py-2 bg-white/5 border border-white/10 rounded-lg text-white/60 text-sm hover:border-white/20 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="glass rounded-xl p-4 border border-white/10 flex items-center gap-4"
                  >
                    <img src={course.thumbnail} alt={course.title} className="w-16 h-12 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-medium text-sm truncate">{course.title}</div>
                      <div className="text-white/40 text-xs">{course.category} · {course.level}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {course.locked && <Lock className="w-4 h-4 text-gold" />}
                      {course.featured && <Star className="w-4 h-4 text-gold fill-gold" />}
                      <button
                        onClick={() => handleEditCourse(course)}
                        className="p-2 text-white/40 hover:text-cyan transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleLock(course.id)}
                        className="p-2 text-white/40 hover:text-gold transition-colors"
                      >
                        {course.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => deleteCourse(course.id)}
                        className="p-2 text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <h2 className="text-lg font-semibold text-white mb-6">Manage Users</h2>
              <div className="space-y-3">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="glass rounded-xl p-4 border border-white/10 flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-medium text-sm">{user.name}</div>
                      <div className="text-white/40 text-xs">{user.email}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateUser(user.id, { isPremium: !user.isPremium })}
                        className={`px-3 py-1 rounded-lg text-xs border transition-all ${
                          user.isPremium
                            ? 'border-gold/50 bg-gold/10 text-gold'
                            : 'border-white/10 bg-white/5 text-white/40'
                        }`}
                      >
                        {user.isPremium ? 'Premium' : 'Free'}
                      </button>
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="p-2 text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {users.length === 0 && (
                  <p className="text-white/40 text-center py-8">No users registered yet</p>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'payments' && (
            <motion.div
              key="payments"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <h2 className="text-lg font-semibold text-white mb-6">Payment Requests</h2>
              <div className="space-y-3">
                {paymentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="glass rounded-xl p-4 border border-white/10 flex items-center gap-4"
                  >
                    <div className="flex-1">
                      <div className="text-white font-medium text-sm">{req.userName}</div>
                      <div className="text-white/40 text-xs">{req.userEmail} · {req.method} · ₹{req.amount}</div>
                      {req.transactionId && (
                        <div className="text-white/30 text-xs">TXN: {req.transactionId}</div>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded text-xs border ${
                      req.status === 'pending' ? 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10' :
                      req.status === 'approved' ? 'border-green-500/30 text-green-400 bg-green-500/10' :
                      'border-red-500/30 text-red-400 bg-red-500/10'
                    }`}>
                      {req.status}
                    </span>
                    {req.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => approvePayment(req.id)}
                          className="p-2 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => rejectPayment(req.id)}
                          className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {paymentRequests.length === 0 && (
                  <p className="text-white/40 text-center py-8">No payment requests</p>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'announcements' && (
            <motion.div
              key="announcements"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-white">Announcements</h2>
                <button
                  onClick={() => setShowAnnouncementForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-gold/20 border border-gold/40 rounded-lg text-gold text-sm hover:border-gold/70 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>

              {showAnnouncementForm && (
                <div className="glass rounded-xl p-6 border border-gold/20 mb-6">
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Announcement Title"
                      value={announcementForm.title}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none"
                    />
                    <textarea
                      placeholder="Content"
                      value={announcementForm.content}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none h-20 resize-none"
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          if (announcementForm.title && announcementForm.content) {
                            addAnnouncement(announcementForm);
                            setShowAnnouncementForm(false);
                            setAnnouncementForm({ title: '', content: '' });
                          }
                        }}
                        className="px-6 py-2 bg-gold/20 border border-gold/40 rounded-lg text-gold text-sm hover:border-gold/70 transition-all"
                      >
                        Post
                      </button>
                      <button
                        onClick={() => setShowAnnouncementForm(false)}
                        className="px-6 py-2 bg-white/5 border border-white/10 rounded-lg text-white/60 text-sm hover:border-white/20 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="glass rounded-xl p-4 border border-white/10 flex items-start gap-4"
                  >
                    <div className="flex-1">
                      <div className="text-white font-medium text-sm">{ann.title}</div>
                      <div className="text-white/50 text-xs mt-1">{ann.content}</div>
                      <div className="text-white/30 text-xs mt-2">
                        {new Date(ann.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteAnnouncement(ann.id)}
                      className="p-2 text-white/40 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {announcements.length === 0 && (
                  <p className="text-white/40 text-center py-8">No announcements</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
