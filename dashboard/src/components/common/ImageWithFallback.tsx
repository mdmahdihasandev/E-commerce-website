import React, { useState } from 'react'
import { Package } from 'lucide-react'

interface ImageWithFallbackProps {
  src?: string
  alt: string
  className?: string
  fallbackLabel?: string
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = 'w-10 h-10 object-cover rounded-lg',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-slate-400 border border-slate-200 ${className}`}
        title={alt}
      >
        {fallbackLabel ? (
          <span className="text-[10px] font-semibold uppercase tracking-wide px-1 text-center truncate">
            {fallbackLabel}
          </span>
        ) : (
          <Package className="w-4 h-4 shrink-0" />
        )}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
