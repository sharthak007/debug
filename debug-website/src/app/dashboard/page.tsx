'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { Code, Github, Upload, LogOut, FileText, Trash2 } from 'lucide-react'
import CodeEditor from '@/components/CodeEditor'
import GitHubIntegration from '@/components/GitHubIntegration'
import FileUpload from '@/components/FileUpload'

interface DebugSession {
  id: string
  title: string
  code: string
  language: string
  createdAt: string
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'editor' | 'github' | 'upload'>('editor')
  const [debugSessions, setDebugSessions] = useState<DebugSession[]>([])
  const [currentCode, setCurrentCode] = useState('')
  const [currentLanguage, setCurrentLanguage] = useState('javascript')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    fetchDebugSessions()
  }, [user, router])

  const fetchDebugSessions = async () => {
    try {
      const response = await fetch('/api/debug-sessions')
      if (response.ok) {
        const sessions = await response.json()
        setDebugSessions(sessions)
      }
    } catch (error) {
      console.error('Failed to fetch debug sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  const saveDebugSession = async (title: string, code: string, language: string) => {
    try {
      const response = await fetch('/api/debug-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, code, language }),
      })

      if (response.ok) {
        fetchDebugSessions()
      }
    } catch (error) {
      console.error('Failed to save debug session:', error)
    }
  }

  const deleteDebugSession = async (id: string) => {
    try {
      const response = await fetch(`/api/debug-sessions/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchDebugSessions()
      }
    } catch (error) {
      console.error('Failed to delete debug session:', error)
    }
  }

  const loadDebugSession = (session: DebugSession) => {
    setCurrentCode(session.code)
    setCurrentLanguage(session.language)
    setActiveTab('editor')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800/90 backdrop-blur-sm shadow-lg border-b border-green-400/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Code className="h-8 w-8 text-green-300 animate-pulse" />
              <h1 className="ml-2 text-xl font-semibold text-white">Code Debugger</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-green-200">Welcome, {user?.name || user?.email}</span>
              <button
                onClick={handleLogout}
                className="flex items-center px-3 py-2 text-sm text-green-200 hover:text-green-100 hover:bg-green-700/30 rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800/60 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-green-400/40">
              <h2 className="text-lg font-semibold text-white mb-4">Debug Sessions</h2>
              
              {/* Tab Navigation */}
              <div className="space-y-2 mb-6">
                <button
                  onClick={() => setActiveTab('editor')}
                  className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-all duration-300 transform hover:scale-105 ${
                    activeTab === 'editor'
                      ? 'bg-green-500 text-white'
                      : 'text-green-200 hover:bg-green-700/30 hover:text-green-100'
                  }`}
                >
                  <Code className="h-4 w-4 mr-2" />
                  Code Editor
                </button>
                <button
                  onClick={() => setActiveTab('github')}
                  className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-all duration-300 transform hover:scale-105 ${
                    activeTab === 'github'
                      ? 'bg-green-500 text-white'
                      : 'text-green-200 hover:bg-green-700/30 hover:text-green-100'
                  }`}
                >
                  <Github className="h-4 w-4 mr-2" />
                  GitHub Repos
                </button>
                <button
                  onClick={() => setActiveTab('upload')}
                  className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-all duration-300 transform hover:scale-105 ${
                    activeTab === 'upload'
                      ? 'bg-green-500 text-white'
                      : 'text-green-200 hover:bg-green-700/30 hover:text-green-100'
                  }`}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Files
                </button>
              </div>

              {/* Saved Sessions */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-green-200">Recent Sessions</h3>
                {debugSessions.length === 0 ? (
                  <p className="text-sm text-green-400">No saved sessions yet</p>
                ) : (
                  debugSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-2 bg-green-500/10 rounded-lg hover:bg-green-500/20 cursor-pointer transition-all duration-300 transform hover:scale-105 border border-green-400/30"
                      onClick={() => loadDebugSession(session)}
                    >
                      <div className="flex items-center flex-1 min-w-0">
                        <FileText className="h-4 w-4 text-green-300 mr-2 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white truncate">
                            {session.title}
                          </p>
                          <p className="text-xs text-green-300">{session.language}</p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteDebugSession(session.id)
                        }}
                        className="p-1 text-green-300 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-gray-800/60 backdrop-blur-sm rounded-lg shadow-lg h-full border border-green-400/40">
              {activeTab === 'editor' && (
                <CodeEditor
                  code={currentCode}
                  language={currentLanguage}
                  onCodeChange={setCurrentCode}
                  onLanguageChange={setCurrentLanguage}
                  onSave={saveDebugSession}
                />
              )}
              {activeTab === 'github' && (
                <GitHubIntegration onCodeLoad={(code, language) => {
                  setCurrentCode(code)
                  setCurrentLanguage(language)
                  setActiveTab('editor')
                }} />
              )}
              {activeTab === 'upload' && (
                <FileUpload onCodeLoad={(code, language) => {
                  setCurrentCode(code)
                  setCurrentLanguage(language)
                  setActiveTab('editor')
                }} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
