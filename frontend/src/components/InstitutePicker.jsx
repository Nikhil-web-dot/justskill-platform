import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { INDIAN_DEGREES, INDIAN_DEPARTMENTS, INDIAN_INSTITUTIONS, SESSION_BATCHES } from '../data/indianInstitutions'

function SearchableDropdown({
  id,
  name,
  label,
  value,
  onChange,
  options,
  placeholder,
  required = false,
  className = '',
  labelClassName = '',
  helperText = '',
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value || '')
  const containerRef = useRef(null)

  useEffect(() => {
    setQuery(value || '')
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options.slice(0, 60)
    return options.filter((opt) => opt.toLowerCase().includes(q)).slice(0, 60)
  }, [options, query])

  const emitChange = (nextValue) => {
    onChange?.({ target: { name, value: nextValue } })
  }

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className={labelClassName}>{label}</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c8a82]" />
        <input
          id={id}
          name={name}
          type="text"
          required={required}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            emitChange(e.target.value)
            setOpen(true)
          }}
          className={`${className} pl-9 pr-8`}
          placeholder={placeholder}
          autoComplete="off"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setOpen((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8c8a82] hover:text-[#13161c]"
          aria-label={`Toggle ${label} list`}
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 max-h-56 w-full overflow-y-auto rounded-2xl border border-[#dcdad2] bg-white p-1.5 shadow-xl">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-xs text-[#6e6c65]">
              No exact match — using "{query}"
            </div>
          ) : (
            filtered.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setQuery(opt)
                  emitChange(opt)
                  setOpen(false)
                }}
                className={`block w-full rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                  opt === value
                    ? 'bg-[#fff1ec] font-bold text-[#c2410c]'
                    : 'text-[#13161c] hover:bg-[#f6f5f0]'
                }`}
              >
                {opt}
              </button>
            ))
          )}
        </div>
      )}
      {helperText && <span className="mt-1 block text-[11px] font-normal text-[#6e6c65]">{helperText}</span>}
    </div>
  )
}

export default function InstitutePicker({
  value,
  onChange,
  className = '',
  labelClassName = '',
  required = false,
  id = 'institute',
  name = 'institute',
}) {
  return (
    <SearchableDropdown
      id={id}
      name={name}
      label="College or University"
      value={value}
      onChange={onChange}
      options={INDIAN_INSTITUTIONS}
      placeholder="Search IIT, NIT, IIM, IIIT, GFTI, or University..."
      required={required}
      className={className}
      labelClassName={labelClassName}
      helperText="Search all IITs, NITs, IIMs, IIITs, GFTIs & Indian universities."
    />
  )
}

export function DepartmentPicker({
  value,
  onChange,
  className = '',
  labelClassName = '',
  required = false,
  id = 'department',
  name = 'department',
}) {
  return (
    <SearchableDropdown
      id={id}
      name={name}
      label="Department"
      value={value}
      onChange={onChange}
      options={INDIAN_DEPARTMENTS}
      placeholder="Search department (e.g. CSE, ECE, MBA, Law...)"
      required={required}
      className={className}
      labelClassName={labelClassName}
    />
  )
}

export function DegreePicker({
  value,
  onChange,
  className = '',
  labelClassName = '',
  required = false,
  id = 'degree',
  name = 'degree',
}) {
  return (
    <SearchableDropdown
      id={id}
      name={name}
      label="Degree"
      value={value}
      onChange={onChange}
      options={INDIAN_DEGREES}
      placeholder="Search degree (e.g. B.Tech, MBA, MBBS, LL.B...)"
      required={required}
      className={className}
      labelClassName={labelClassName}
    />
  )
}

export function SessionBatchPicker({
  value,
  onChange,
  className = '',
  labelClassName = '',
  required = false,
  id = 'batch',
  name = 'batch',
  label = 'Batch / Session (Start - End)',
}) {
  return (
    <SearchableDropdown
      id={id}
      name={name}
      label={label}
      value={value}
      onChange={onChange}
      options={SESSION_BATCHES}
      placeholder="e.g. 2023-2027"
      required={required}
      className={className}
      labelClassName={labelClassName}
    />
  )
}
