import type { NextRequest } from "next/server"
import { xai } from "@ai-sdk/openai"
import { generateText } from "ai"

export async function POST(request: NextRequest) {
  console.log("API route called")

  try {
    const body = await request.json()
    console.log("Request body:", body)

    const { messages } = body

    if (!messages || !Array.isArray(messages)) {
      console.log("Invalid messages array")
      return new Response(
        JSON.stringify({
          content: "Messages array is required",
          role: "assistant",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    // Get the latest user message
    const lastMessage = messages[messages.length - 1]
    const userPrompt = lastMessage.content

    console.log("User prompt:", userPrompt)

    let aiResponse: string
    try {
      aiResponse = await callGeminiAPIWithRetry(userPrompt)
      console.log("Gemini response:", aiResponse)
    } catch (geminiError) {
      console.log("Gemini failed, falling back to Grok:", geminiError)
      aiResponse = await callGrokAPI(userPrompt)
      console.log("Grok response:", aiResponse)
    }

    const response = {
      content: aiResponse,
      role: "assistant",
    }

    console.log("Sending response:", response)

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
      },
    })
  } catch (error) {
    console.error("Error in AI API:", error)
    return new Response(
      JSON.stringify({
        content: "I'm experiencing technical difficulties right now. Please try again in a few moments.",
        role: "assistant",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}

async function callGrokAPI(prompt: string): Promise<string> {
  try {
    const { text } = await generateText({
      model: xai("grok-4", { apiKey: process.env.XAI_API_KEY }),
      prompt: prompt,
      temperature: 0.7,
      maxTokens: 1024,
    })
    return text
  } catch (error) {
    console.error("Error calling Grok API:", error)
    throw new Error("Both Gemini and Grok services are currently unavailable")
  }
}

async function callGeminiAPIWithRetry(prompt: string, maxRetries = 2): Promise<string> {
  const models = ["gemini-1.5-flash-latest", "gemini-1.5-flash"]

  for (let modelIndex = 0; modelIndex < models.length; modelIndex++) {
    const model = models[modelIndex]

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        console.log(`Attempting ${model}, try ${attempt + 1}/${maxRetries}`)
        return await callGeminiAPI(prompt, model)
      } catch (error: any) {
        const isOverloaded =
          error.message.includes("503") || error.message.includes("overloaded") || error.message.includes("UNAVAILABLE")

        if (isOverloaded && (attempt < maxRetries - 1 || modelIndex < models.length - 1)) {
          const delay = Math.pow(2, attempt) * 500 + Math.random() * 500 // Reduced delay for faster fallback
          console.log(`Model ${model} overloaded, waiting ${delay}ms before retry...`)
          await new Promise((resolve) => setTimeout(resolve, delay))

          if (attempt === maxRetries - 1) {
            console.log(`Max retries reached for ${model}, trying next model...`)
            break // Try next model
          }
        } else {
          throw error // Re-throw non-503 errors or final attempt
        }
      }
    }
  }

  throw new Error("All Gemini models are currently overloaded")
}

async function callGeminiAPI(prompt: string, model = "gemini-1.5-flash-latest"): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set")
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    },
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Gemini API error for ${model}:`, response.status, errorText)
      throw new Error(`Gemini API error: ${response.status} ${errorText}`)
    }

    const data = await response.json()

    // Extract the generated text from Gemini's response format
    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
      return data.candidates[0].content.parts[0].text
    } else {
      console.error("Unexpected Gemini response format:", data)
      throw new Error("Unexpected response format from Gemini API")
    }
  } catch (error) {
    console.error(`Error calling Gemini API with ${model}:`, error)
    throw error
  }
}
