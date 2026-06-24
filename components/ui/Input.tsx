import { InputHTMLAttributes, ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: ReactNode
}

export function Input({ label, error, icon, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-white/60 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
            {icon}
          </span>
        )}
        <input
          {...props}
          className={`
            w-full bg-white/5 border border-white/10 rounded-xl
            ${icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 text-sm text-white
            placeholder:text-white/30
            focus:outline-none focus:border-[#1A56F0] focus:bg-white/8
            transition-all duration-150
            ${error ? 'border-red-500/50 focus:border-red-500' : ''}
            ${className}
          `}
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
}

export function Select({ label, error, options, className = '', ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-white/60 uppercase tracking-wider">
          {label}
        </label>
      )}
      <select
        {...props}
        className={`
          w-full bg-white/5 border border-white/10 rounded-xl
          px-4 py-2.5 text-sm text-white
          focus:outline-none focus:border-[#1A56F0] focus:bg-white/8
          transition-all duration-150
          ${error ? 'border-red-500/50' : ''}
          ${className}
        `}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[#0B1B33]">
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
