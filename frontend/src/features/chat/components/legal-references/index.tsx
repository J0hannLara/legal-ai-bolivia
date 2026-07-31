import { useState } from 'react'
import type { LegalReference } from '../../types'

interface LegalReferencesProps {
  references: LegalReference[]
}

export function LegalReferences({ references }: LegalReferencesProps): JSX.Element | null {
  const [isExpanded, setIsExpanded] = useState(false)

  if (references.length === 0) return null

  return (
    <div className="mt-4 rounded-xl border border-secondary-200 bg-secondary-50 p-3">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-xs font-medium text-primary-800 hover:text-primary-700 transition-colors duration-150"
        aria-expanded={isExpanded}
      >
        <svg
          className={`h-3.5 w-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        Referencias legales ({references.length})
      </button>
      {isExpanded && (
        <ul className="mt-3 space-y-2">
          {references.map((ref) => (
            <li key={ref.id} className="rounded-lg bg-white p-2.5 text-xs text-secondary-600">
              <span className="font-medium text-secondary-900">{ref.name}</span>
              {ref.articleNumber && <span> - {ref.articleNumber}</span>}
              {ref.description && (
                <p className="mt-1 text-secondary-500">{ref.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
