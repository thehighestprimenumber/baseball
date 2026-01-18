type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

type ChatCompletionsResponse = {
  choices?: Array<{
    message?: { content?: string }
  }>
}

export async function generatePlayerDescription(args: {
  playerName: string
  position: string | null
  hits: number | null
  homeRun: number | null
  stats: Record<string, unknown>
}): Promise<string> {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('GITHUB_TOKEN is not set')

  const model = process.env.GITHUB_MODELS_MODEL || 'meta/meta-llama-3.1-8b-instruct'

  // Keep this simple and schema-loose: iterate the stats object.
  const statsPairs = Object.entries(args.stats)
    .filter(([k, v]) => {
      if (v === undefined || v === null || v === '') return false
      // Avoid repeating identity / canonical fields we already pass explicitly.
      if (k === 'Player name' || k === 'position' || k === 'Hits' || k === 'home run') return false
      return true
    })
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}: ${String(v)}`)

  const statsLine = [
    args.position ? `Position: ${args.position}` : null,
    args.hits !== null ? `Hits: ${args.hits}` : null,
    args.homeRun !== null ? `HR: ${args.homeRun}` : null,
    ...statsPairs,
  ]
    .filter(Boolean)
    .join(', ')

  const messages: ChatMessage[] = [
    {
      role: 'system',
      content:
        'You are writing a concise, neutral description of a baseball player based on their stats. Do not invent facts beyond the provided stats. Keep it to 2-4 sentences.',
    },
    {
      role: 'user',
      content: `Write a short description for ${args.playerName}.\n\nStats: ${statsLine}`,
    },
  ]

  const res = await fetch('https://models.github.ai/inference/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.6,
      max_tokens: 180,
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`GitHub Models error: ${res.status} ${text}`)
  }

  const json = (await res.json()) as ChatCompletionsResponse
  const content = json.choices?.[0]?.message?.content?.trim()
  if (!content) throw new Error('GitHub Models returned empty content')
  return content
}

