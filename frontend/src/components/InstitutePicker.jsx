import React from 'react'
import { INDIAN_INSTITUTIONS } from '../data/indianInstitutions'

const OPTIONS_ID = 'indian-university-institute-options'

export default function InstitutePicker({ value, onChange, className = '', labelClassName = '', required = false, id = 'institute', name = 'institute' }) {
  return (
    <label htmlFor={id} className={labelClassName}>
      University or institute
      <input
        id={id}
        name={name}
        type="text"
        list={OPTIONS_ID}
        required={required}
        autoComplete="organization"
        value={value || ''}
        onChange={onChange}
        className={className}
        placeholder="Search or type your university / institute"
      />
      <datalist id={OPTIONS_ID}>
        {INDIAN_INSTITUTIONS.map((institution) => <option key={institution} value={institution} />)}
      </datalist>
      <span className="mt-1 block text-xs font-normal text-slate-500">Start typing to search. If it is not listed, enter the official name.</span>
    </label>
  )
}
