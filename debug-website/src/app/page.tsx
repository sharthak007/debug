'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import { Code, Github, Upload, Bug, CheckCircle, Zap, Shield } from 'lucide-react'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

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
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-gray-900 to-green-200">
      {/* Header */}
      <header className="bg-gray-800/90 shadow-lg border-b border-green-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Code className="h-8 w-8 text-green-300 animate-pulse" />
              <h1 className="ml-2 text-xl font-semibold text-white">Code Debugger</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/login"
                className="text-green-200 hover:text-green-100 px-3 py-2 rounded-lg hover:bg-green-700/30 transition-all duration-300 transform hover:scale-105"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-green-400/25"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
            Debug Your Code
            <span className="text-green-300 animate-pulse"> Online</span>
          </h1>
          <p className="text-xl text-green-200 mb-8 max-w-3xl mx-auto animate-slide-up">
            A powerful online code debugging platform with GitHub integration, 
            file upload support, and real-time syntax checking. Debug your code 
            from anywhere, anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-bounce-in">
            <Link
              href="/signup"
              className="bg-green-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-600 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-green-400/50"
            >
              Start Debugging
            </Link>
            <Link
              href="/login"
              className="border-2 border-green-300 text-green-300 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-300 hover:text-gray-900 transition-all duration-300 transform hover:scale-110"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-gray-800/60 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-green-400/40 hover:border-green-300 transition-all duration-300 transform hover:scale-105 hover:shadow-green-400/25">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4 animate-pulse">
              <Code className="h-6 w-6 text-green-300" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Code Editor</h3>
            <p className="text-green-200">
              Powerful Monaco editor with syntax highlighting, auto-completion, 
              and real-time error detection for multiple programming languages.
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-green-400/40 hover:border-green-300 transition-all duration-300 transform hover:scale-105 hover:shadow-green-400/25">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4 animate-pulse">
              <Github className="h-6 w-6 text-green-300" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">GitHub Integration</h3>
            <p className="text-green-200">
              Connect your GitHub account to browse and debug code directly 
              from your repositories. Support for both public and private repos.
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-green-400/40 hover:border-green-300 transition-all duration-300 transform hover:scale-105 hover:shadow-green-400/25">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4 animate-pulse">
              <Upload className="h-6 w-6 text-green-300" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">File Upload</h3>
            <p className="text-green-200">
              Upload your local code files directly to the platform. 
              Support for 20+ programming languages with drag-and-drop interface.
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-green-400/40 hover:border-green-300 transition-all duration-300 transform hover:scale-105 hover:shadow-green-400/25">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4 animate-pulse">
              <Bug className="h-6 w-6 text-green-300" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Smart Debugging</h3>
            <p className="text-green-200">
              Advanced syntax checking, error detection, and debugging tools 
              to help you identify and fix issues in your code quickly.
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-green-400/40 hover:border-green-300 transition-all duration-300 transform hover:scale-105 hover:shadow-green-400/25">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4 animate-pulse">
              <Zap className="h-6 w-6 text-green-300" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Real-time Analysis</h3>
            <p className="text-green-200">
              Get instant feedback on your code with real-time syntax checking 
              and performance analysis as you type.
            </p>
          </div>

          <div className="bg-gray-800/60 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-green-400/40 hover:border-green-300 transition-all duration-300 transform hover:scale-105 hover:shadow-green-400/25">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4 animate-pulse">
              <Shield className="h-6 w-6 text-green-300" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Secure & Private</h3>
            <p className="text-green-200">
              Your code is secure and private. All sessions are encrypted and 
              you have full control over your data and debug sessions.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-8 md:p-12 text-center text-white shadow-2xl border border-green-300/40">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 animate-pulse">
            Ready to Debug Your Code?
          </h2>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Join thousands of developers who are already using our platform 
            to debug their code more efficiently.
          </p>
          <Link
            href="/signup"
            className="bg-gray-800 text-green-300 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-300 hover:text-gray-900 transition-all duration-300 transform hover:scale-110 inline-flex items-center shadow-lg hover:shadow-green-300/50"
          >
            <CheckCircle className="h-5 w-5 mr-2" />
            Get Started Free
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12 mt-20 border-t border-green-400/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Code className="h-8 w-8 text-green-300 animate-pulse" />
              <h3 className="ml-2 text-xl font-semibold">Code Debugger</h3>
            </div>
            <p className="text-green-200 mb-4">
              Debug your code online with ease. Built with Next.js and React.
            </p>
            <p className="text-green-400 text-sm">
              © 2024 Code Debugger. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}