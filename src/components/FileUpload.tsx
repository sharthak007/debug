'use client'

import { useState, useRef } from 'react'
import { Upload, FileText, X, AlertCircle, CheckCircle } from 'lucide-react'

interface FileUploadProps {
  onCodeLoad: (code: string, language: string) => void
}

const supportedLanguages = [
  { ext: 'js', name: 'JavaScript' },
  { ext: 'ts', name: 'TypeScript' },
  { ext: 'jsx', name: 'React JSX' },
  { ext: 'tsx', name: 'React TSX' },
  { ext: 'py', name: 'Python' },
  { ext: 'java', name: 'Java' },
  { ext: 'cpp', name: 'C++' },
  { ext: 'c', name: 'C' },
  { ext: 'cs', name: 'C#' },
  { ext: 'go', name: 'Go' },
  { ext: 'rs', name: 'Rust' },
  { ext: 'php', name: 'PHP' },
  { ext: 'rb', name: 'Ruby' },
  { ext: 'swift', name: 'Swift' },
  { ext: 'kt', name: 'Kotlin' },
  { ext: 'html', name: 'HTML' },
  { ext: 'css', name: 'CSS' },
  { ext: 'scss', name: 'SCSS' },
  { ext: 'json', name: 'JSON' },
  { ext: 'xml', name: 'XML' },
  { ext: 'yaml', name: 'YAML' },
  { ext: 'yml', name: 'YAML' },
  { ext: 'md', name: 'Markdown' },
]

export default function FileUpload({ onCodeLoad }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  const isSupportedFile = (filename: string): boolean => {
    const ext = filename.split('.').pop()?.toLowerCase()
    return supportedLanguages.some(lang => lang.ext === ext)
  }

  const handleFiles = (files: FileList | null) => {
    if (!files) return

    setError('')
    setSuccess('')

    const fileArray = Array.from(files)
    const validFiles = fileArray.filter(file => {
      if (!isSupportedFile(file.name)) {
        setError(`Unsupported file type: ${file.name}. Supported types: ${supportedLanguages.map(l => l.ext).join(', ')}`)
        return false
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError(`File too large: ${file.name}. Maximum size is 5MB.`)
        return false
      }
      return true
    })

    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles])
      setSuccess(`Successfully uploaded ${validFiles.length} file(s)`)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files)
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const loadFile = async (file: File) => {
    try {
      const content = await file.text()
      const language = getLanguageFromExtension(file.name)
      onCodeLoad(content, language)
      setSuccess(`Loaded ${file.name} successfully`)
    } catch (error) {
      setError(`Failed to load ${file.name}: ${(error as Error).message}`)
    }
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center">
          <Upload className="h-6 w-6 mr-2" />
          Upload Files
        </h2>
        <p className="text-gray-600">Upload your code files to debug them</p>
      </div>

      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={supportedLanguages.map(lang => `.${lang.ext}`).join(',')}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-4">
          <Upload className="h-12 w-12 mx-auto text-gray-400" />
          <div>
            <p className="text-lg font-medium text-gray-900">
              Drop files here or click to browse
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Supported formats: {supportedLanguages.map(lang => lang.ext).join(', ')}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Maximum file size: 5MB
            </p>
          </div>
          <button
            onClick={openFileDialog}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Choose Files
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
          <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
          <span className="text-green-700">{success}</span>
        </div>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Uploaded Files</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {uploadedFiles.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg"
              >
                <div className="flex items-center flex-1 min-w-0">
                  <FileText className="h-5 w-5 text-gray-400 mr-3 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024).toFixed(1)} KB • {getLanguageFromExtension(file.name)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => loadFile(file)}
                    className="px-3 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
                  >
                    Load
                  </button>
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Supported Languages Info */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Supported Languages</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {supportedLanguages.map((lang) => (
            <div key={lang.ext} className="text-xs text-blue-700">
              <span className="font-mono bg-blue-100 px-1 rounded">{lang.ext}</span> {lang.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
