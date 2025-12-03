import { readFileSync } from 'fs'
import { join } from 'path'

// Carregar variáveis de ambiente manualmente para garantir que estejam disponíveis
let envVars = {}
try {
  const envLocalPath = join(process.cwd(), '.env.local')
  const envContent = readFileSync(envLocalPath, 'utf-8')
  const lines = envContent.split(/\r?\n/)
  
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    
    const match = trimmed.match(/^([^=]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      const value = match[2].trim()
      if (key.startsWith('NEXT_PUBLIC_')) {
        envVars[key] = value
        // Também definir em process.env para garantir
        if (!process.env[key]) {
          process.env[key] = value
        }
      }
    }
  }
} catch (error) {
  // Ignorar erros - o Next.js deve carregar automaticamente
  console.warn('⚠️  Não foi possível carregar .env.local manualmente no next.config.mjs:', error instanceof Error ? error.message : String(error))
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Otimização de imagens habilitada para melhor performance
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Garantir que variáveis de ambiente sejam carregadas corretamente
  env: {
    // Forçar carregamento explícito das variáveis NEXT_PUBLIC_*
    // Isso ajuda o Turbopack a carregar corretamente
    NEXT_PUBLIC_APPWRITE_ENDPOINT: envVars.NEXT_PUBLIC_APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT,
    NEXT_PUBLIC_APPWRITE_PROJECT_ID: envVars.NEXT_PUBLIC_APPWRITE_PROJECT_ID || process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID,
  },
}

export default nextConfig