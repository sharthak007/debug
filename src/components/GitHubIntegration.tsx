'use client'

import { useState } from 'react'
import { Github, Search, FileText, Download, AlertCircle } from 'lucide-react'

interface GitHubIntegrationProps {
  onCodeLoad: (code: string, language: string) => void
}

interface GitHubFile {
  name: string
  path: string
  download_url: string
  type: string
}

interface GitHubRepo {
  name: string
  full_name: string
  description: string
  html_url: string
  language: string
}

export default function GitHubIntegration({ onCodeLoad }: GitHubIntegrationProps) {
  const [username, setUsername] = useState('')
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null)
  const [files, setFiles] = useState<GitHubFile[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [accessToken, setAccessToken] = useState('')

  const getLanguageFromExtension = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase()
    const languageMap: { [key: string]: string } = {
      'js': 'javascript',
      'ts': 'typescript',
      'jsx': 'javascript',
      'tsx': 'typescript',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'cpp',
      'cs': 'csharp',
      'go': 'go',
      'rs': 'rust',
      'php': 'php',
      'rb': 'ruby',
      'swift': 'swift',
      'kt': 'kotlin',
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'json': 'json',
      'xml': 'xml',
      'yaml': 'yaml',
      'yml': 'yaml',
      'md': 'markdown',
    }
    return languageMap[ext || ''] || 'text'
  }

  const searchRepositories = async () => {
    if (!username.trim()) {
      setError('Please enter a GitHub username')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/github/repos?username=${encodeURIComponent(username)}&token=${encodeURIComponent(accessToken)}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch repositories')
      }

      const data = await response.json()
      setRepos(data.repos || [])
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const loadRepositoryFiles = async (repo: GitHubRepo) => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/github/files?repo=${encodeURIComponent(repo.full_name)}&token=${encodeURIComponent(accessToken)}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch repository files')
      }

      const data = await response.json()
      setFiles(data.files || [])
      setSelectedRepo(repo)
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const loadFileContent = async (file: GitHubFile) => {
    try {
      const response = await fetch(file.download_url)
      if (!response.ok) {
        throw new Error('Failed to fetch file content')
      }

      const content = await response.text()
      const language = getLanguageFromExtension(file.name)
      onCodeLoad(content, language)
    } catch (error) {
      setError('Failed to load file content: ' + (error as Error).message)
    }
  }

  const filteredFiles = files.filter(file => 
    file.type === 'file' && 
    !file.name.includes('node_modules') &&
    !file.name.includes('.git') &&
    !file.name.includes('package-lock.json') &&
    !file.name.includes('yarn.lock')
  )

  return (
    <div className="h-full flex flex-col p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center">
          <Github className="h-6 w-6 mr-2" />
          GitHub Integration
        </h2>
        <p className="text-gray-600">Browse and load code from your GitHub repositories</p>
      </div>

      {/* GitHub Token Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          GitHub Personal Access Token (Optional)
        </label>
        <input
          type="password"
          value={accessToken}
          onChange={(e) => setAccessToken(e.target.value)}
          placeholder="Enter your GitHub token for private repos (optional)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <p className="text-xs text-gray-500 mt-1">
          <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-500">
            Generate a token here
          </a> if you want to access private repositories
        </p>
      </div>

      {/* Username Search */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          GitHub Username
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter GitHub username"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            onKeyPress={(e) => e.key === 'Enter' && searchRepositories()}
          />
          <button
            onClick={searchRepositories}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Search className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Repositories List */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Repositories</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {repos.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Github className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Enter a username to search repositories</p>
              </div>
            ) : (
              repos.map((repo) => (
                <div
                  key={repo.full_name}
                  onClick={() => loadRepositoryFiles(repo)}
                  className={`p-4 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                    selectedRepo?.full_name === repo.full_name ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {repo.name}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {repo.description || 'No description'}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        <span className="text-xs text-gray-500">{repo.language || 'Unknown'}</span>
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-indigo-600 hover:text-indigo-500"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View on GitHub
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Files List */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Files {selectedRepo && `in ${selectedRepo.name}`}
          </h3>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {selectedRepo ? (
              filteredFiles.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No code files found</p>
                </div>
              ) : (
                filteredFiles.map((file) => (
                  <div
                    key={file.path}
                    onClick={() => loadFileContent(file)}
                    className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-indigo-300"
                  >
                    <FileText className="h-4 w-4 text-gray-400 mr-3 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {file.path}
                      </p>
                    </div>
                    <Download className="h-4 w-4 text-gray-400" />
                  </div>
                ))
              )
            ) : (
              <div className="text-center text-gray-500 py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Select a repository to view files</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
