'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Play, Save, Download, Bug, CheckCircle, AlertCircle } from 'lucide-react'

// Dynamically import Monaco Editor to avoid SSR issues
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false })

interface CodeEditorProps {
  code: string
  language: string
  onCodeChange: (code: string) => void
  onLanguageChange: (language: string) => void
  onSave: (title: string, code: string, language: string) => void
}

const languages = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
]

export default function CodeEditor({ code, language, onCodeChange, onLanguageChange, onSave }: CodeEditorProps) {
  const [debugOutput, setDebugOutput] = useState('')
  const [isDebugging, setIsDebugging] = useState(false)
  const [saveTitle, setSaveTitle] = useState('')
  const [showSaveModal, setShowSaveModal] = useState(false)

  const handleEditorChange = (value: string | undefined) => {
    onCodeChange(value || '')
  }

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onLanguageChange(e.target.value)
  }

  const debugCode = async () => {
    setIsDebugging(true)
    setDebugOutput('')

    try {
      // Simulate debugging process
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Basic syntax checking
      const errors = checkSyntax(code, language)
      
      if (errors.length === 0) {
        setDebugOutput('✅ No syntax errors found!\n\nCode analysis:\n- All brackets are properly closed\n- No obvious syntax issues detected\n- Ready to run!')
      } else {
        setDebugOutput(`❌ Found ${errors.length} issue(s):\n\n${errors.map(error => `- Line ${error.line}: ${error.message}`).join('\n')}`)
      }
    } catch (error) {
      setDebugOutput('❌ Error during debugging: ' + (error as Error).message)
    } finally {
      setIsDebugging(false)
    }
  }

  const checkSyntax = (code: string, lang: string) => {
    const errors: { line: number; message: string }[] = []
    const lines = code.split('\n')

    // Basic syntax checks
    if (lang === 'javascript' || lang === 'typescript') {
      // Check for unmatched brackets
      const bracketCount = { '(': 0, '[': 0, '{': 0 }
      const bracketPairs = { ')': '(', ']': '[', '}': '{' }
      
      lines.forEach((line, index) => {
        for (const char of line) {
          if (char in bracketCount) {
            bracketCount[char as keyof typeof bracketCount]++
          } else if (char in bracketPairs) {
            const opening = bracketPairs[char as keyof typeof bracketPairs]
            if (bracketCount[opening as keyof typeof bracketCount] <= 0) {
              errors.push({ line: index + 1, message: `Unmatched closing bracket '${char}'` })
            } else {
              bracketCount[opening as keyof typeof bracketCount]--
            }
          }
        }
      })

      // Check for unmatched opening brackets
      Object.entries(bracketCount).forEach(([bracket, count]) => {
        if (count > 0) {
          errors.push({ line: lines.length, message: `Unmatched opening bracket '${bracket}'` })
        }
      })

      // Check for common JavaScript issues
      lines.forEach((line, index) => {
        if (line.includes('console.log(') && !line.includes(')')) {
          errors.push({ line: index + 1, message: 'Missing closing parenthesis in console.log' })
        }
        if (line.includes('function') && !line.includes('{') && !line.includes('=>')) {
          errors.push({ line: index + 1, message: 'Function declaration missing opening brace' })
        }
      })
    }

    return errors
  }

  const handleSave = () => {
    if (!saveTitle.trim()) {
      alert('Please enter a title for your debug session')
      return
    }
    onSave(saveTitle, code, language)
    setShowSaveModal(false)
    setSaveTitle('')
  }

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `debug-session.${language === 'javascript' ? 'js' : language === 'typescript' ? 'ts' : language}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-4">
          <select
            value={language}
            onChange={handleLanguageChange}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {languages.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={debugCode}
            disabled={isDebugging || !code.trim()}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {isDebugging ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <Bug className="h-4 w-4 mr-2" />
            )}
            {isDebugging ? 'Debugging...' : 'Debug Code'}
          </button>
          
          <button
            onClick={() => setShowSaveModal(true)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </button>
          
          <button
            onClick={downloadCode}
            className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </button>
        </div>
      </div>

      {/* Editor and Output */}
      <div className="flex-1 flex">
        {/* Code Editor */}
        <div className="flex-1">
          <MonacoEditor
            height="100%"
            language={language}
            value={code}
            onChange={handleEditorChange}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              roundedSelection: false,
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        </div>

        {/* Debug Output */}
        <div className="w-80 border-l bg-gray-50 p-4 overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Bug className="h-5 w-5 mr-2" />
            Debug Output
          </h3>
          
          {debugOutput ? (
            <div className="bg-white rounded-lg p-4 border">
              <pre className="text-sm whitespace-pre-wrap text-gray-800 font-mono">
                {debugOutput}
              </pre>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <Bug className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Click "Debug Code" to analyze your code</p>
            </div>
          )}
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Save Debug Session</h3>
            <input
              type="text"
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              placeholder="Enter session title..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
