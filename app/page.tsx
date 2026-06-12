'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/navbar'

export default function Page() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        router.push('/roaster')
      }
    }

    checkAuth()
  }, [router, supabase.auth])

  return (
    <>
      <Navbar />
      <main className="flex min-h-[calc(100vh-65px)] flex-col items-center justify-center px-6">
        <div className="text-center max-w-2xl">
          <h1 className="text-5xl font-bold text-foreground mb-4">
            RoastMyCode
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Get brutally honest, AI-powered code reviews. Because your code deserves{' '}
            <span className="text-primary">brutal honesty</span>.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/auth/signup"
              className="px-8 py-3 bg-primary text-primary-foreground font-bold font-mono text-base hover:bg-red-600 transition-colors"
            >
              Get Started
            </a>
            <a
              href="/auth/login"
              className="px-8 py-3 border border-border text-foreground font-bold font-mono text-base hover:bg-card transition-colors"
            >
              Sign In
            </a>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-left">
              <h3 className="text-lg font-bold text-foreground mb-2">Brutally Honest</h3>
              <p className="text-muted-foreground">
                No sugar-coating. Get real feedback on bugs, bad practices, and performance issues.
              </p>
            </div>
            <div className="text-left">
              <h3 className="text-lg font-bold text-foreground mb-2">AI-Powered</h3>
              <p className="text-muted-foreground">
                Claude AI analyzes your code and delivers insights in plain English with personality.
              </p>
            </div>
            <div className="text-left">
              <h3 className="text-lg font-bold text-foreground mb-2">Multi-Language</h3>
              <p className="text-muted-foreground">
                JavaScript, Python, Go, Rust, Java, C#, C++, PHP, Ruby and more.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
