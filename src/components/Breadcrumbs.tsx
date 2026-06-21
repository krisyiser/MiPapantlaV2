'use client'

import Link from 'next/link'
import { House, CaretRight } from '@phosphor-icons/react'

export interface BreadcrumbStep {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  steps: BreadcrumbStep[]
}

export default function Breadcrumbs({ steps }: BreadcrumbsProps) {
  return (
    <nav 
      aria-label="Breadcrumb" 
      className="flex items-center flex-wrap gap-2 text-xs md:text-sm text-gray-500 font-medium py-2 px-1 select-none"
    >
      {/* Home link */}
      <Link
        href="/"
        className="flex items-center gap-1.5 hover:text-[#bb904d] transition-colors duration-200 text-gray-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#bb904d] rounded-sm"
      >
        <House size={16} weight="regular" className="shrink-0" />
        <span>Inicio</span>
      </Link>

      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1
        return (
          <div key={`${step.label}-${idx}`} className="flex items-center gap-2">
            <CaretRight size={12} weight="bold" className="text-gray-400 shrink-0" />
            
            {isLast || !step.href ? (
              <span 
                className="text-gray-800 font-semibold truncate max-w-[150px] sm:max-w-[300px]" 
                aria-current="page"
                title={step.label}
              >
                {step.label}
              </span>
            ) : (
              <Link
                href={step.href}
                className="hover:text-[#bb904d] transition-colors duration-200 text-gray-600 truncate max-w-[120px] sm:max-w-[200px]"
                title={step.label}
              >
                {step.label}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}
