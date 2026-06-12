'use client'

import dynamic from 'next/dynamic'
import { useState, useCallback } from 'react'

const MonacoEditor = dynamic(() => import('react-monaco-editor').then(mod => mod.default), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-card flex items-center justify-center text-muted-foreground">Loading editor...</div>,
})

const languages = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
]

interface CodeEditorProps {
  code: string
  language: string
  onCodeChange: (code: string) => void
  onLanguageChange: (language: string) => void
}

export function CodeEditor({
  code,
  language,
  onCodeChange,
  onLanguageChange,
}: CodeEditorProps) {
  const editorRef = useCallback((editor: any) => {
    if (editor) {
      // Set editor theme and options
      editor.updateOptions({
        theme: 'vs-dark',
      })
    }
  }, [])

  return (
    <div className="flex flex-col h-full border-r border-border">
      {/* Language selector */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <span className="text-xs font-mono text-muted-foreground">Code</span>
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="bg-background border border-border rounded-none px-2 py-1 text-sm font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {languages.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <MonacoEditor
          language={language}
          value={code}
          onChange={(value) => onCodeChange(value || '')}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            wordWrap: 'on',
            fontSize: 13,
            fontFamily: 'Fira Code, monospace',
            fontLigatures: true,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
          }}
          onEditorDidMount={editorRef}
        />
      </div>
    </div>
  )
}
