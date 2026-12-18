import React, { useRef, useState } from 'react'
import { ImagePlus, Upload, X } from 'lucide-react'
import { prepareImageForUpload } from '../../utils/imageOptimization'

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })

interface ImagePickerFieldProps {
  value: string
  onChange: (value: string) => void
  /** Tailwind height class for the preview box, e.g. "h-40" */
  heightClass?: string
}

/** Single-image picker — clicking the box opens the device gallery / file browser. */
export const ImagePickerField: React.FC<ImagePickerFieldProps> = ({
  value,
  onChange,
  heightClass = 'h-40',
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    setError('')
    try {
      onChange(await prepareImageForUpload(await readAsDataUrl(file)))
    } catch {
      setError('Could not read the selected image.')
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
        }}
        className={`group relative w-full ${heightClass} rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-brand hover:bg-brand/5 transition-colors cursor-pointer overflow-hidden flex items-center justify-center`}
      >
        {value ? (
          <>
            <img
              src={value}
              alt="Selected"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors">
              <span className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow">
                <Upload className="w-3.5 h-3.5" /> Change image
              </span>
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-1.5 px-4 text-center text-slate-400">
            <ImagePlus className="w-6 h-6" />
            <span className="text-xs font-medium">Click to choose an image</span>
            <span className="text-[11px]">Opens your device gallery</span>
          </span>
        )}
      </div>

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="mt-1.5 text-[11px] font-medium text-red-600 hover:underline cursor-pointer"
        >
          Remove image
        </button>
      )}
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}

interface GalleryImageFieldProps {
  values: string[]
  onChange: (values: string[]) => void
}

/** Multiple-image picker — each click opens the gallery and appends the chosen images. */
export const GalleryImageField: React.FC<GalleryImageFieldProps> = ({ values, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const picked = Array.from(files)
    if (picked.some((f) => !f.type.startsWith('image/'))) {
      setError('Only image files can be added.')
      return
    }
    setError('')
    try {
      const dataUrls = await Promise.all(picked.map(async (file) =>
        prepareImageForUpload(await readAsDataUrl(file))
      ))
      onChange([...values, ...dataUrls])
    } catch {
      setError('Could not read the selected image.')
    }
  }

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {values.map((url, idx) => (
          <div
            key={`${idx}-${url.slice(0, 24)}`}
            className="relative group aspect-square rounded-lg overflow-hidden border border-slate-200"
          >
            <img
              src={url}
              alt={`Gallery ${idx + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== idx))}
              className="absolute top-1 right-1 p-0.5 rounded-md bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="aspect-square rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 hover:border-brand hover:bg-brand/5 flex flex-col items-center justify-center gap-1 text-slate-400 cursor-pointer"
        >
          <ImagePlus className="w-5 h-5" />
          <span className="text-[10px] font-medium">Add</span>
        </button>
      </div>
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}
