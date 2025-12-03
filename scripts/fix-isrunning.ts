/**
 * Script para corrigir o atributo isRunning
 */

const endpoint = "https://nyc.cloud.appwrite.io/v1"
const projectId = "69283576000f1a4188a0"
const apiKey = "standard_8767bec829b9b998b801ab68ace9c0935863bb2333b5f333189bef71b0fb446a88e3fc5168f2c85166f9c2272bea3997c43bb578884ae5cbc5a64675780be5609c9cdcefdc3422d2dbf2182106884796d28d59e4f6c8d808def6d00d7dbeb94a4c4eca798850a343bafb23a493699a6f8a97cd1b76bb0d5ac2f81281765a6409"
const databaseId = "69283d800023a19a6e9f"

async function appwriteRequest(method: string, path: string, body?: any) {
  const url = `${endpoint}${path}`
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": projectId,
    "X-Appwrite-Key": apiKey,
  }

  const options: RequestInit = {
    method,
    headers,
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(url, options)
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}: ${JSON.stringify(data)}`)
  }
  
  return data
}

async function main() {
  try {
    // Criar o atributo isRunning como não obrigatório com valor padrão
    await appwriteRequest("POST", `/databases/${databaseId}/collections/time_entries/attributes/boolean`, {
      key: "isRunning",
      required: false,
      default: false,
    })
    console.log("✓ Atributo isRunning corrigido!")
  } catch (error: any) {
    if (error.message?.includes("409") || error.message?.includes("already exists")) {
      console.log("Atributo isRunning já existe")
    } else {
      console.error("Erro:", error.message)
    }
  }
}

main()

