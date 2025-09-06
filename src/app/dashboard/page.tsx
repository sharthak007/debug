'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { Code, Github, Upload, LogOut, Plus, FileText, Trash2 } from 'lucide-react'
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Code className="h-8 w-8 text-indigo-600" />
              <h1 className="ml-2 text-xl font-semibold text-gray-900">Code Debugger</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">Welcome, {user?.name || user?.email}</span>
              <button
                onClick={handleLogout}
                className="flex items-center px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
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
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Debug Sessions</h2>
              
              {/* Tab Navigation */}
              <div className="space-y-2 mb-6">
                <button
                  onClick={() => setActiveTab('editor')}
                  className={`w-full flex items-center px-3 py-2 text-sm rounded-lg ${
                    activeTab === 'editor'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Code className="h-4 w-4 mr-2" />
                  Code Editor
                </button>
                <button
                  onClick={() => setActiveTab('github')}
                  className={`w-full flex items-center px-3 py-2 text-sm rounded-lg ${
                    activeTab === 'github'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Github className="h-4 w-4 mr-2" />
                  GitHub Repos
                </button>
                <button
                  onClick={() => setActiveTab('upload')}
                  className={`w-full flex items-center px-3 py-2 text-sm rounded-lg ${
                    activeTab === 'upload'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Files
                </button>
              </div>

              {/* Saved Sessions */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-700">Recent Sessions</h3>
                {debugSessions.length === 0 ? (
                  <p className="text-sm text-gray-500">No saved sessions yet</p>
                ) : (
                  debugSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer"
                      onClick={() => loadDebugSession(session)}
                    >
                      <div className="flex items-center flex-1 min-w-0">
                        <FileText className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {session.title}
                          </p>
                          <p className="text-xs text-gray-500">{session.language}</p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteDebugSession(session.id)
                        }}
                        className="p-1 text-gray-400 hover:text-red-600"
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
            <div className="bg-white rounded-lg shadow-sm h-full">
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
