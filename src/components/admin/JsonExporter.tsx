import { useState } from 'react';
import { Download } from 'lucide-react';
import { useCourseStore } from '../../store/courseStore';

export default function JsonExporter() {
  const { courses } = useCourseStore();

  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    // Yield thread to allow UI to update
    setTimeout(() => {
      try {
        // Strip generated IDs and timestamps so the export is clean for re-import elsewhere
        const cleanData = courses.map(({ id, createdAt, updatedAt, ...rest }) => rest);
        
        const blob = new Blob([JSON.stringify(cleanData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `clavis_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } finally {
        setIsExporting(false);
      }
    }, 50);
  };

  return (
    <div className="p-6 border border-white/10 bg-white/5 rounded-xl flex items-center justify-between">
      <div>
        <h3 className="text-white font-medium mb-1">Export JSON Backup</h3>
        <p className="text-sm text-white/40">Download all current courses as a valid JSON file.</p>
      </div>
      <button onClick={handleExport} className="btn-secondary">
        <Download size={16} /> Export Backup
      </button>
    </div>
  );
}
