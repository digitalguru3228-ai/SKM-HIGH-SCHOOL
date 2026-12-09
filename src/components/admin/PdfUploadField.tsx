import React, { useRef, useState } from 'react';
import { FileText, Loader2, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type PdfUploadFieldProps = {
  isDark?: boolean;
  initialFileName?: string;
  initialFileSize?: string;
  initialFileUrl?: string;
  urlFieldName?: string;
  nameFieldName?: string;
  sizeFieldName?: string;
  label?: string;
  folder?: string;
};

const MAX_PDF_SIZE = 25 * 1024 * 1024;

const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const PdfUploadField: React.FC<PdfUploadFieldProps> = ({
  isDark = false,
  initialFileName = '',
  initialFileSize = '',
  initialFileUrl = '',
  urlFieldName = 'file_url',
  nameFieldName = 'file_name',
  sizeFieldName = 'file_size',
  label = 'Upload PDF',
  folder = 'documents',
}) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState(initialFileName || (initialFileUrl ? 'Previously uploaded PDF' : ''));
  const [fileSize, setFileSize] = useState(initialFileSize);
  const [fileUrl, setFileUrl] = useState(initialFileUrl === '#' ? '' : initialFileUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputClass = `w-full min-w-0 p-2.5 rounded-xl border text-sm ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`;

  const uploadFile = async (file?: File) => {
    if (!file) return;
    setError('');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Only PDF files are allowed.');
      return;
    }
    if (file.size > MAX_PDF_SIZE) {
      setError('PDF is larger than 25 MB. Compress it and try again.');
      return;
    }
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'document.pdf';
    const uniqueId = typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const path = `${folder}/${uniqueId}-${safeName}`;
    setUploading(true);
    try {
      const { error: uploadError } = await supabase.storage
        .from('school-images')
        .upload(path, file, { cacheControl: '3600', upsert: false, contentType: 'application/pdf' });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('school-images').getPublicUrl(path);
      if (!data?.publicUrl) throw new Error('Upload completed, but a public download URL could not be created.');
      setFileName(file.name);
      setFileSize(formatFileSize(file.size));
      setFileUrl(data.publicUrl);
    } catch (err: any) {
      setError(err?.message || 'PDF upload failed. Check the Storage bucket and admin permissions.');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      {nameFieldName && <input type="hidden" name={nameFieldName} value={fileName} />}
      {sizeFieldName && <input type="hidden" name={sizeFieldName} value={fileSize} />}
      <input type="hidden" name={urlFieldName} value={fileUrl} />
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border p-3 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
          <FileText className="shrink-0 text-rose-500" size={24} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{fileName || 'No PDF selected'}</p>
            <p className="text-xs text-slate-500">{fileSize || 'PDF · Maximum 25 MB'}</p>
          </div>
        </div>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(event) => uploadFile(event.target.files?.[0])} />
        <button type="button" disabled={uploading} onClick={() => fileInput.current?.click()} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60">
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? 'Uploading…' : fileUrl ? 'Replace PDF' : label}
        </button>
      </div>
      <div>
        <label className="mb-1 block font-bold text-slate-500">PDF URL (auto-filled after upload)</label>
        <input name={`${urlFieldName}_visible`} type="url" value={fileUrl} onChange={(event) => setFileUrl(event.target.value)} placeholder="Upload a PDF or paste its public URL" className={inputClass} />
      </div>
      <p className="text-[11px] text-slate-500">PDF only · Maximum 25 MB. File name and size are filled automatically after upload.</p>
      {error && <p role="alert" className="text-xs font-semibold text-red-500">{error}</p>}
    </div>
  );
};
