import { useState, useRef } from 'react';
import { Upload, FileJson, AlertCircle, CheckCircle2 } from 'lucide-react';
import { validateCourseImport, SAMPLE_JSON_TEMPLATE, Course } from '../../data/courseSchema';

interface JsonImporterProps {
  onImport: (courses: Course[], strategy: 'append' | 'replace') => void;
  onCancel: () => void;
}

export default function JsonImporter({ onImport, onCancel }: JsonImporterProps) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<{ valid: Course[], invalid: any[] } | null>(null);
  const [strategy, setStrategy] = useState<'append' | 'replace'>('append');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isParsing, setIsParsing] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    if (!file.name.endsWith('.json')) {
      setError('Please select a valid JSON file.');
      return;
    }

    setIsParsing(true);
    try {
      const text = await file.text();
      
      // Yield thread to allow UI to show parsing state
      setTimeout(() => {
        try {
          const json = JSON.parse(text);
          if (!Array.isArray(json)) {
            setError('JSON must be an array of course objects.');
            setIsParsing(false);
            return;
          }

          const result = validateCourseImport(json);
          setParsedData(result);
          setIsParsing(false);
        } catch (err) {
          setError('Failed to parse JSON file. Ensure it is valid JSON.');
          setIsParsing(false);
        }
      }, 50);
    } catch (err) {
      setError('Failed to read file.');
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([SAMPLE_JSON_TEMPLATE], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'clavis_course_template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {!parsedData ? (
        <>
          <div className="flex justify-between items-end">
            <div>
              <h3 className="text-lg font-medium text-white mb-2">Import Courses (JSON)</h3>
              <p className="text-sm text-white/40">Upload a JSON file containing an array of course objects.</p>
            </div>
            <button onClick={downloadTemplate} className="btn-ghost text-sm">
              <FileJson size={14} /> Download Template
            </button>
          </div>

          <div
            className={`json-importer ${dragOver ? 'json-importer--dragover' : ''} ${isParsing ? 'opacity-50 pointer-events-none' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !isParsing && fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef}
              onChange={e => e.target.files?.length && handleFile(e.target.files[0])}
            />
            {isParsing ? (
              <div className="json-importer__text text-gold animate-pulse">Parsing & Validating JSON...</div>
            ) : (
              <>
                <Upload className="json-importer__icon" />
                <div className="json-importer__text">Click to browse or drag JSON file here</div>
                <div className="json-importer__hint">Only .json files are accepted</div>
              </>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3 text-red-400 text-sm">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>{error}</div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-white flex items-center gap-2">
              <CheckCircle2 className="text-green-400" /> Validation Complete
            </h3>
            <button onClick={() => setParsedData(null)} className="text-sm text-cyan">Start Over</button>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="text-2xl font-bold text-green-400 mb-1">{parsedData.valid.length}</div>
              <div className="text-xs text-white/50 uppercase tracking-wider">Valid Courses</div>
            </div>
            <div className={`p-4 rounded-lg border ${parsedData.invalid.length > 0 ? 'bg-red-500/10 border-red-500/20' : 'bg-white/5 border-white/10'}`}>
              <div className={`text-2xl font-bold mb-1 ${parsedData.invalid.length > 0 ? 'text-red-400' : 'text-white/40'}`}>
                {parsedData.invalid.length}
              </div>
              <div className="text-xs text-white/50 uppercase tracking-wider">Invalid Entries</div>
            </div>
          </div>

          {parsedData.invalid.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm text-red-400 mb-2">Errors (These will be skipped):</h4>
              <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-3 text-xs text-white/60 space-y-2 max-h-32 overflow-y-auto">
                {parsedData.invalid.slice(0, 10).map((inv, i) => (
                  <div key={i}>
                    <strong>Index {inv.index}:</strong> {inv.errors.map((e: any) => e.message).join(', ')}
                  </div>
                ))}
                {parsedData.invalid.length > 10 && <div>...and {parsedData.invalid.length - 10} more.</div>}
              </div>
            </div>
          )}

          {parsedData.valid.length > 0 && (
            <>
              <div className="flex gap-6 border-y border-white/10 py-4 mb-6">
                <label className="form-checkbox">
                  <input
                    type="radio"
                    name="strategy"
                    checked={strategy === 'append'}
                    onChange={() => setStrategy('append')}
                  />
                  Append (Skip duplicates)
                </label>
                <label className="form-checkbox">
                  <input
                    type="radio"
                    name="strategy"
                    checked={strategy === 'replace'}
                    onChange={() => setStrategy('replace')}
                  />
                  Replace All (Destructive)
                </label>
              </div>
              
              <div className="flex items-center gap-4">
                <button onClick={onCancel} className="btn-ghost">Cancel</button>
                <button 
                  onClick={() => onImport(parsedData.valid, strategy)} 
                  className={strategy === 'replace' ? 'btn-gold-outline !bg-red-500/20 !border-red-500/50 !text-red-400' : 'btn-gold-outline'}
                >
                  Confirm Import {strategy === 'replace' ? '(Warning)' : ''}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
