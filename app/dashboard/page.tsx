'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/navbar'

interface Review {
  id: string
  code: string
  language: string
  roast: string
  created_at: string
}

export default function DashboardPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchReviews = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching reviews:', error)
      } else {
        setReviews(data || [])
      }
      setLoading(false)
    }

    fetchReviews()
  }, [router, supabase])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return

    const { error } = await supabase.from('reviews').delete().eq('id', id)

    if (error) {
      console.error('Error deleting review:', error)
    } else {
      setReviews(reviews.filter((r) => r.id !== id))
    }
  }

  return (
    <>
      <Navbar />
      <div className="min-h-[calc(100vh-65px)] bg-background">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold text-foreground mb-2">Your Roasts</h1>
          <p className="text-muted-foreground mb-8">
            History of all your code roasts. Review the brutal feedback anytime.
          </p>

          {loading ? (
            <div className="text-muted-foreground">Loading your reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                No reviews yet. Go roast some code!
              </p>
              <a
                href="/roaster"
                className="inline-block px-6 py-2 bg-primary text-primary-foreground font-bold font-mono hover:bg-red-600 transition-colors"
              >
                Start Roasting
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="border border-border bg-card p-6 hover:bg-opacity-75 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-mono text-foreground mb-1">
                        {review.language.toUpperCase()}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(review.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(review.id)}
                      className="px-3 py-1 text-sm border border-border text-destructive hover:bg-destructive hover:text-background transition-colors"
                    >
                      Delete
                    </button>
                  </div>

                  {/* Code preview */}
                  <div className="mb-4">
                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === review.id ? null : review.id
                        )
                      }
                      className="text-sm text-primary hover:underline mb-2"
                    >
                      {expandedId === review.id ? 'Hide' : 'Show'} Code
                    </button>
                    {expandedId === review.id && (
                      <pre className="bg-background p-4 rounded-none text-xs text-muted-foreground overflow-auto max-h-48 border border-border">
                        <code>{review.code}</code>
                      </pre>
                    )}
                  </div>

                  {/* Roast */}
                  <div className="bg-background p-4 rounded-none border border-border text-[#a0ada0] font-mono text-sm max-h-48 overflow-auto">
                    {review.roast}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
