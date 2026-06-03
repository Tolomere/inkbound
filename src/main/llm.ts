import { ipcMain } from 'electron'
import { getStore, decryptApiKey } from '../electron/store'

export function registerLLMIPCHandlers(): void {
  const RATE_LIMIT_WINDOW_MS = 60 * 1000 * 5 // 5 minutes
  const MAX_REQUESTS_PER_WINDOW = 20
  const requestTimestamps: number[] = []

  ipcMain.handle('llm:generate', async (_event, prompt: string) => {
    const now = Date.now()
    // Remove older timestamps
    while (requestTimestamps.length > 0 && now - requestTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
      requestTimestamps.shift()
    }

    if (requestTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
      throw new Error('Rate limit exceeded. Please wait a few minutes before trying again.')
    }

    requestTimestamps.push(now)

    const store = getStore()
    if (!store) {
      throw new Error('Store not initialized')
    }

    const settings = store.get('settings')
    if (!settings || !settings.llmProvider) {
      throw new Error('LLM Provider not configured')
    }

    const {
      llmProvider,
      anthropicApiKey,
      ollamaBaseUrl,
      ollamaModel,
      lmStudioBaseUrl,
      lmStudioModel,
      geminiApiKey,
      geminiModel,
      openaiApiKey,
      openaiBaseUrl,
      openaiModel,
      openrouterApiKey,
      openrouterModel
    } = settings

    try {
      if (llmProvider === 'anthropic') {
        const apiKey = decryptApiKey(anthropicApiKey || '')
        if (!apiKey) throw new Error('Anthropic API key is missing')

        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-latest',
            max_tokens: 1024,
            messages: [{ role: 'user', content: prompt }]
          })
        })

        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`Anthropic error: ${res.status} ${errText}`)
        }

        const data = await res.json()
        return data.content[0].text
      } else if (llmProvider === 'ollama') {
        const baseUrl = ollamaBaseUrl || 'http://localhost:11434'
        const model = ollamaModel || 'llama3'

        const res = await fetch(`${baseUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            prompt,
            stream: false
          })
        })

        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`Ollama error: ${res.status} ${errText}`)
        }

        const data = await res.json()
        return data.response
      } else if (llmProvider === 'lm-studio') {
        const baseUrl = lmStudioBaseUrl || 'http://localhost:1234'
        const model = lmStudioModel || 'local-model'

        const res = await fetch(`${baseUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }]
          })
        })

        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`LM Studio error: ${res.status} ${errText}`)
        }

        const data = await res.json()
        return data.choices[0].message.content
      } else if (llmProvider === 'gemini') {
        const apiKey = decryptApiKey(geminiApiKey || '')
        if (!apiKey) throw new Error('Gemini API key is missing')
        const model = geminiModel || 'gemini-2.5-flash'

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }]
            })
          }
        )

        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`Gemini error: ${res.status} ${errText}`)
        }

        const data = await res.json()
        if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
          throw new Error('Gemini returned an empty response or unexpected structure.')
        }
        return data.candidates[0].content.parts[0].text
      } else if (llmProvider === 'openai') {
        const apiKey = decryptApiKey(openaiApiKey || '')
        if (!apiKey) throw new Error('OpenAI API key is missing')
        const baseUrl = openaiBaseUrl || 'https://api.openai.com/v1'
        const model = openaiModel || 'gpt-4o-mini'

        const res = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }]
          })
        })

        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`OpenAI error: ${res.status} ${errText}`)
        }

        const data = await res.json()
        return data.choices[0].message.content
      } else if (llmProvider === 'openrouter') {
        const apiKey = decryptApiKey(openrouterApiKey || '')
        if (!apiKey) throw new Error('OpenRouter API key is missing')
        const model = openrouterModel || 'google/gemini-2.5-flash'

        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            'HTTP-Referer': 'https://github.com/inkbound/inkbound',
            'X-Title': 'Inkbound'
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }]
          })
        })

        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`OpenRouter error: ${res.status} ${errText}`)
        }

        const data = await res.json()
        return data.choices[0].message.content
      } else {
        throw new Error(`Unsupported LLM provider: ${llmProvider}`)
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      if (errorMsg.includes('API key is missing')) {
        console.warn('LLM Generation Warning:', errorMsg)
      } else {
        console.error('LLM Generation Error:', err)
      }
      throw new Error(`LLM Generation failed: ${errorMsg}`)
    }
  })

  ipcMain.handle(
    'llm:testConnection',
    async (
      _event,
      provider: 'anthropic' | 'ollama' | 'lm-studio' | 'gemini' | 'openai' | 'openrouter'
    ) => {
      const store = getStore()
      if (!store) throw new Error('Store not initialized')

      const settings = store.get('settings')
      if (!settings) throw new Error('Settings not found')

      try {
        if (provider === 'anthropic') {
          const apiKey = decryptApiKey(settings.anthropicApiKey || '')
          if (!apiKey) return { success: false, message: 'Anthropic API key is missing' }

          const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'x-api-key': apiKey,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json'
            },
            body: JSON.stringify({
              model: 'claude-3-5-sonnet-latest',
              max_tokens: 10,
              messages: [{ role: 'user', content: 'Say hello' }]
            })
          })

          if (!res.ok) {
            const errText = await res.text()
            return { success: false, message: `Anthropic error: ${res.status} ${errText}` }
          }
          return { success: true, message: 'Connection successful!' }
        } else if (provider === 'ollama') {
          const baseUrl = settings.ollamaBaseUrl || 'http://localhost:11434'
          const model = settings.ollamaModel || 'llama3'

          const res = await fetch(`${baseUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model,
              prompt: 'Say hello',
              stream: false
            })
          })

          if (!res.ok) {
            const errText = await res.text()
            return { success: false, message: `Ollama error: ${res.status} ${errText}` }
          }
          return { success: true, message: 'Connection successful!' }
        } else if (provider === 'lm-studio') {
          const baseUrl = settings.lmStudioBaseUrl || 'http://localhost:1234'
          const model = settings.lmStudioModel || 'local-model'

          const res = await fetch(`${baseUrl}/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model,
              messages: [{ role: 'user', content: 'Say hello' }]
            })
          })

          if (!res.ok) {
            const errText = await res.text()
            return { success: false, message: `LM Studio error: ${res.status} ${errText}` }
          }
          return { success: true, message: 'Connection successful!' }
        } else if (provider === 'gemini') {
          const apiKey = decryptApiKey(settings.geminiApiKey || '')
          if (!apiKey) return { success: false, message: 'Gemini API key is missing' }
          const model = settings.geminiModel || 'gemini-2.5-flash'

          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: 'Say hello' }] }],
                generationConfig: { maxOutputTokens: 10 }
              })
            }
          )

          if (!res.ok) {
            const errText = await res.text()
            return { success: false, message: `Gemini error: ${res.status} ${errText}` }
          }
          return { success: true, message: 'Connection successful!' }
        } else if (provider === 'openai') {
          const apiKey = decryptApiKey(settings.openaiApiKey || '')
          if (!apiKey) return { success: false, message: 'OpenAI API key is missing' }
          const baseUrl = settings.openaiBaseUrl || 'https://api.openai.com/v1'
          const model = settings.openaiModel || 'gpt-4o-mini'

          const res = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`
            },
            body: JSON.stringify({
              model,
              messages: [{ role: 'user', content: 'Say hello' }],
              max_tokens: 10
            })
          })

          if (!res.ok) {
            const errText = await res.text()
            return { success: false, message: `OpenAI error: ${res.status} ${errText}` }
          }
          return { success: true, message: 'Connection successful!' }
        } else if (provider === 'openrouter') {
          const apiKey = decryptApiKey(settings.openrouterApiKey || '')
          if (!apiKey) return { success: false, message: 'OpenRouter API key is missing' }
          const model = settings.openrouterModel || 'google/gemini-2.5-flash'

          const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
              'HTTP-Referer': 'https://github.com/inkbound/inkbound',
              'X-Title': 'Inkbound'
            },
            body: JSON.stringify({
              model,
              messages: [{ role: 'user', content: 'Say hello' }],
              max_tokens: 10
            })
          })

          if (!res.ok) {
            const errText = await res.text()
            return { success: false, message: `OpenRouter error: ${res.status} ${errText}` }
          }
          return { success: true, message: 'Connection successful!' }
        }
        return { success: false, message: `Unsupported provider: ${provider}` }
      } catch (err: unknown) {
        console.error('LLM Test Connection Error:', err)
        const errorMsg = err instanceof Error ? err.message : String(err)
        return { success: false, message: `Connection failed: ${errorMsg}` }
      }
    }
  )
}
