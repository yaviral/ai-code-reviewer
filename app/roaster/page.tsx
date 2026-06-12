'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { CodeEditor } from '@/components/code-editor'
import { RoastOutput } from '@/components/roast-output'
import { useRouter } from 'next/navigation'

export default function RoasterPage() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [roast, setRoast] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [supabase, setSupabase] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const initSupabase = async () => {
      try {
        const { createClient } = await import('@/lib/supabase/client')
        setSupabase(createClient())
      } catch (error) {
        console.log('Could not initialize Supabase')
      }
    }
    initSupabase()
  }, [])

  const handleRoast = async () => {
    if (!code.trim()) {
      alert('Please paste some code first!')
      return
    }

    if (!supabase) {
      alert('Supabase not initialized')
      return
    }

    setIsLoading(true)
    setRoast('')

    try {
      // Check if user is authenticated
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      const response = await fetch('/api/roast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get roast')
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No reader available')

      const decoder = new TextDecoder()
      let result = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        result += chunk
        setRoast(result)
      }

      // Save the review
      await supabase.from('reviews').insert({
        user_id: user.id,
        code,
        language,
        roast: result,
      })
    } catch (error) {
      console.error('Error:', error)
      setRoast('Error generating roast. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <div className="h-[calc(100vh-65px)] flex flex-col">
        {/* Hero section */}
        <div className="border-b border-border px-6 py-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Your code deserves{' '}
            <span className="text-primary">brutal</span> honesty
          </h1>
          <p className="text-muted-foreground">
            Paste your code below, select the language, and click the button for AI-powered roasts
          </p>
        </div>

        {/* Editor and output panels */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left panel: Editor */}
          <div className="flex-1 flex flex-col">
            <CodeEditor
              code={code}
              language={language}
              onCodeChange={setCode}
              onLanguageChange={setLanguage}
            />
          </div>

          {/* Center: Roast button */}
          <div className="flex items-center justify-center px-4">
            <button
              onClick={handleRoast}
              disabled={isLoading}
              className="px-8 py-3 bg-primary hover:bg-red-600 disabled:opacity-50 text-primary-foreground font-bold font-mono text-sm transition-colors whitespace-nowrap shadow-lg hover:shadow-xl"
            >
              {isLoading ? 'Roasting...' : '🔥 Roast'}
            </button>
          </div>

          {/* Right panel: Output */}
          <div className="flex-1 flex flex-col">
            <RoastOutput roast={roast} isLoading={isLoading} />
          </div>
        </div>
      </div>
    </>
  )
}
