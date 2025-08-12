"use client"

import { CodeBlock } from "@/components/ui/code-block"
import type React from "react" // Import React to declare JSX

interface MarkdownRendererProps {
  content: string
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // Parse markdown content
  const parseMarkdown = (text: string) => {
    const elements: React.JSX.Element[] = [] // Use React.JSX.Element instead of JSX.Element
    const lines = text.split("\n")
    let currentIndex = 0

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]

      // Code blocks
      if (line.startsWith("```")) {
        const language = line.slice(3).trim() || "javascript"
        const codeLines: string[] = []
        i++ // Skip the opening \`\`\`

        while (i < lines.length && !lines[i].startsWith("```")) {
          codeLines.push(lines[i])
          i++
        }

        elements.push(<CodeBlock key={currentIndex++} code={codeLines.join("\n")} language={language} />)
        continue
      }

      // Headings
      if (line.startsWith("###")) {
        elements.push(
          <h3 key={currentIndex++} className="text-lg font-semibold mt-6 mb-3 text-gray-800">
            {line.slice(3).trim()}
          </h3>,
        )
        continue
      }

      if (line.startsWith("##")) {
        elements.push(
          <h2 key={currentIndex++} className="text-xl font-semibold mt-6 mb-3 text-gray-800">
            {line.slice(2).trim()}
          </h2>,
        )
        continue
      }

      if (line.startsWith("#")) {
        elements.push(
          <h1 key={currentIndex++} className="text-2xl font-bold mt-6 mb-4 text-gray-800">
            {line.slice(1).trim()}
          </h1>,
        )
        continue
      }

      // Empty lines
      if (line.trim() === "") {
        elements.push(<br key={currentIndex++} />)
        continue
      }

      // Regular paragraphs with bold text
      const processedLine = line
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>')

      elements.push(
        <p
          key={currentIndex++}
          className="mb-3 leading-relaxed text-gray-800"
          dangerouslySetInnerHTML={{ __html: processedLine }}
        />,
      )
    }

    return elements
  }

  return <div className="prose prose-sm max-w-none">{parseMarkdown(content)}</div>
}
