import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const repo = searchParams.get('repo')
    const token = searchParams.get('token')

    if (!repo) {
      return NextResponse.json(
        { error: 'Repository is required' },
        { status: 400 }
      )
    }

    const headers: HeadersInit = {
      'Accept': 'application/vnd.github.v3+json',
    }

    if (token) {
      headers['Authorization'] = `token ${token}`
    }

    const response = await fetch(
      `https://api.github.com/repos/${repo}/contents`,
      { headers }
    )

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { error: 'Repository not found' },
          { status: 404 }
        )
      }
      if (response.status === 403) {
        return NextResponse.json(
          { error: 'Access denied or rate limit exceeded' },
          { status: 403 }
        )
      }
      throw new Error(`GitHub API error: ${response.status}`)
    }

    const contents = await response.json()

    // Filter for files only and get all files recursively
    const files = await getAllFiles(contents, repo, token)

    return NextResponse.json({ files })
  } catch (error) {
    console.error('GitHub API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch repository files' },
      { status: 500 }
    )
  }
}

async function getAllFiles(contents: any[], repo: string, token: string | null): Promise<any[]> {
  const files: any[] = []
  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3+json',
  }

  if (token) {
    headers['Authorization'] = `token ${token}`
  }

  for (const item of contents) {
    if (item.type === 'file') {
      files.push({
        name: item.name,
        path: item.path,
        download_url: item.download_url,
        type: item.type,
        size: item.size,
      })
    } else if (item.type === 'dir') {
      try {
        const response = await fetch(
          `https://api.github.com/repos/${repo}/contents/${item.path}`,
          { headers }
        )
        
        if (response.ok) {
          const dirContents = await response.json()
          const subFiles = await getAllFiles(dirContents, repo, token)
          files.push(...subFiles)
        }
      } catch (error) {
        console.error(`Failed to fetch directory ${item.path}:`, error)
      }
    }
  }

  return files
}
