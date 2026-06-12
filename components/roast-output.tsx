'use client'

import { useEffect, useRef } from 'react'

interface RoastOutputProps {
  roast: string
  isLoading: boolean
}

export function RoastOutput({ roast, isLoading }: RoastOutputProps) {
  const outputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [roast])

  // Parse roast content to highlight severity tags
  const parseRoast = (text: string) => {
    const lines = text.split('\n')
    return lines.map((line, idx) => {
      let displayLine = line
      let color = 'text-[#a0ada0]' // Default green-ish for normal text

      if (line.includes('[CRITICAL]')) {
        color = 'text-[#ef4444]' // Red
        displayLine = line.replace('[CRITICAL]', '<span class="text-[#ef4444] font-semibold">[CRITICAL]</span>')
      } else if (line.includes('[WARNING]')) {
        color = 'text-[#fbbf24]' // Amber
        displayLine = line.replace('[WARNING]', '<span class="text-[#fbbf24] font-semibold">[WARNING]</span>')
      } else if (line.includes('[SUGGESTION]')) {
        color = 'text-[#3b82f6]' // Blue
        displayLine = line.replace('[SUGGESTION]', '<span class="text-[#3b82f6] font-semibold">[SUGGESTION]</span>')
      }

      return (
        <div key={idx} className={`${color} font-mono text-sm`}>
          {displayLine}
        </div>
      )
    })
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <span className="text-xs font-mono text-muted-foreground">Roast Output</span>
        {isLoading && (
          <span className="text-xs text-primary animate-pulse">Roasting...</span>
        )}
      </div>

      {/* Output area */}
      <div
        ref={outputRef}
        className="flex-1 overflow-auto p-4 bg-background text-[#a0ada0] font-mono text-sm leading-relaxed"
      >
        {roast ? (
          <div className="space-y-1">
            {parseRoast(roast)}
            {isLoading && (
              <div className="inline-block w-2 h-5 bg-[#a0ada0] animate-pulse ml-1" />
            )}
          </div>
        ) : (
          <div className="text-muted-foreground italic">
            {isLoading
              ? 'Your code is being roasted...'
              : 'Paste some code and click "Roast My Code" to get started.'}
          </div>
        )}
      </div>
    </div>
  )
}
