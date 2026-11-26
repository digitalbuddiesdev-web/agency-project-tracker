import React from 'react'

// Base props helper
const baseProps = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: '18',
  height: '18',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.75',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function IconFolder({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
  )
}

export function IconRocket({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </svg>
  )
}

export function IconClock({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

export function IconCalendar({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  )
}

export function IconTrendingUp({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  )
}

export function IconSearch({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

export function IconDownload({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  )
}

export function IconEye({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export function IconTrash({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  )
}

export function IconX({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

export function IconPlus({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}

export function IconLink({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  )
}

export function IconMaximize({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" x2="14" y1="3" y2="10" />
      <line x1="3" x2="10" y1="21" y2="14" />
    </svg>
  )
}

export function IconMinimize({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <polyline points="4 14 10 14 10 20" />
      <polyline points="20 10 14 10 14 4" />
      <line x1="14" x2="21" y1="10" y2="3" />
      <line x1="3" x2="10" y1="21" y2="14" />
    </svg>
  )
}

export function IconGrid({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  )
}

export function IconList({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <line x1="8" x2="21" y1="6" y2="6" />
      <line x1="8" x2="21" y1="12" y2="12" />
      <line x1="8" x2="21" y1="18" y2="18" />
      <line x1="3" x2="3.01" y1="6" y2="6" />
      <line x1="3" x2="3.01" y1="12" y2="12" />
      <line x1="3" x2="3.01" y1="18" y2="18" />
    </svg>
  )
}

export function IconUploadCloud({ size = 28, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <path d="M12 12v9" />
      <path d="m16 16-4-4-4 4" />
    </svg>
  )
}

export function IconFileText({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  )
}

export function IconFile({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </svg>
  )
}

export function IconImage({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  )
}

export function IconFileSpreadsheet({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M8 13h8" />
      <path d="M8 17h8" />
      <path d="M12 9v12" />
    </svg>
  )
}

export function IconPresentation({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M2 3h20" />
      <path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" />
      <path d="m7 21 5-5 5 5" />
    </svg>
  )
}

export function IconCode({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  )
}

export function IconMusic({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  )
}

export function IconVideo({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="m22 8-6 4 6 4V8Z" />
      <rect width="14" height="12" x="2" y="6" rx="2" />
    </svg>
  )
}

export function IconArchive({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <rect width="20" height="5" x="2" y="3" rx="1" />
      <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </svg>
  )
}

export function IconAlertTriangle({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" x2="12" y1="9" y2="13" />
      <line x1="12" x2="12.01" y1="17" y2="17" />
    </svg>
  )
}

export function IconInbox({ size = 32, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  )
}

export function IconLayers({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </svg>
  )
}

export function IconCopy({ size = 18, color, className = '', ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} stroke={color || 'currentColor'} className={`svg-icon ${className}`} {...props}>
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  )
}
