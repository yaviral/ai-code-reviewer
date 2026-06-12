import { streamText } from 'ai'
import { anthropic } from '@ai-sdk/anthropic'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const { code, language } = await req.json()

    if (!code || !language) {
      return new Response('Missing code or language', { status: 400 })
    }

    // Verify user is authenticated
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const systemPrompt = `You are a brutally honest code reviewer with personality. Your reviews are:
- Direct and unfiltered (no sugar-coating)
- Actually useful (specific bugs, bad practices, performance issues)
- Funny but respectful
- Written in plain English

Format your review with these tags:
[CRITICAL] - for serious bugs or security issues
[WARNING] - for bad practices or performance problems  
[SUGGESTION] - for improvements

Be sarcastic, witty, and fun while still being genuinely helpful. The developer wants brutal honesty, not false politeness.`

    const userPrompt = `Review this ${language} code and roast it. Be honest about what's wrong, what's inefficient, and what could be improved:

\`\`\`${language}
${code}
\`\`\``

    const result = streamText({
      model: anthropic('claude-3-5-sonnet-20241022'),
      system: systemPrompt,
      prompt: userPrompt,
      maxTokens: 1024,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('Roast API error:', error)
    return new Response('Failed to generate roast', { status: 500 })
  }
}
