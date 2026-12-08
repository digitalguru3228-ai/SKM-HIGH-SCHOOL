import React, { useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type ImageUploadFieldProps = {
  name: string;
  label: string;
  folder: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  isDark?: boolean;
  required?: boolean;
  helpText?: string;
};

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  name,
  label,
  folder,
  defaultValue = '',
  value,
  onChange,
  isDark = false,
  required = false,
  helpText = 'JPG, PNG, WebP or GIF · Maximum 8 MB',
}) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [localValue, setLocalValue] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);
  const controlled = typeof onChange === 'function';
  const currentValue = controlled ? (value || '') : localValue;
  const inputClass = `w-full min-w-0 p-2.5 rounded-xl border text-sm ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`;

  const updateValue = (next: string) => {
    setPreviewFailed(false);
    if (controlled) onChange?.(next);
    else setLocalValue(next);
  };

  const uploadFile = async (file?: File) => {
    if (!file) return;
    setError('');
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError('Use a JPG, PNG, WebP, GIF or AVIF image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('Image is larger than 8 MB. Compress it and try again.');
      return;
    }
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'image';
    const uniqueId = typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const path = `${folder}/${uniqueId}-${safeName}`;
    setUploading(true);
    try {
      const { error: uploadError } = await supabase.storage
        .from('school-images')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('school-images').getPublicUrl(path);
      if (!data?.publicUrl) throw new Error('Upload completed, but the public image URL could not be created.');
      updateValue(data.publicUrl);
    } catch (err: any) {
      setError(err?.message || 'Image upload failed. Check the Storage bucket and admin permissions.');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-bold text-slate-500 mb-1">{label}{required ? ' *' : ''}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          name={name}
          type="url"
          value={currentValue}
          required={required}
          onChange={(event) => updateValue(event.target.value)}
          placeholder="Paste an image URL or upload a file"
          className={inputClass}
        />
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(event) => uploadFile(event.target.files?.[0])}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInput.current?.click()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? 'Uploading…' : 'Upload image'}
        </button>
      </div>
      <p className="text-[11px] text-slate-500">{helpText}</p>
      {currentValue && !previewFailed && (
        <div className={`relative flex items-center gap-3 rounded-xl border p-2 ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-white'}`}>
          <img src={currentValue} alt={`${label} preview`} onError={() => setPreviewFailed(true)} className="h-16 w-20 rounded-lg object-cover bg-slate-100" />
          <span className="min-w-0 flex-1 break-all text-[11px] text-slate-500">Image preview</span>
          <button type="button" onClick={() => updateValue('')} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={`Remove ${label}`}>
            <X size={16} />
          </button>
        </div>
      )}
      {currentValue && previewFailed && (
        <p className="text-[11px] text-amber-600">The image preview could not be loaded. Check the URL or upload another image.</p>
      )}
      {error && <p role="alert" className="text-xs font-semibold text-red-500">{error}</p>}
    </div>
  );
};
