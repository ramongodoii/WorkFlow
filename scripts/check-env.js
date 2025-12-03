/**
 * Script de diagnóstico para verificar variáveis de ambiente
 * Execute: node scripts/check-env.js
 */

const fs = require('fs');
const path = require('path');

console.log('=== DIAGNÓSTICO DE VARIÁVEIS DE AMBIENTE ===\n');

// 1. Verificar se .env.local existe
const envLocalPath = path.join(process.cwd(), '.env.local');
console.log('1. Verificando arquivo .env.local:');
if (fs.existsSync(envLocalPath)) {
  console.log('   ✓ Arquivo .env.local existe');
  const content = fs.readFileSync(envLocalPath, 'utf-8');
  const lines = content.split('\n');
  console.log(`   ✓ Tamanho: ${content.length} caracteres`);
  console.log(`   ✓ Linhas: ${lines.length}`);
  
  // Verificar variáveis NEXT_PUBLIC_*
  console.log('\n2. Variáveis NEXT_PUBLIC_* no arquivo:');
  const nextPublicVars = lines.filter(line => line.trim().startsWith('NEXT_PUBLIC_'));
  nextPublicVars.forEach(line => {
    const [key, ...valueParts] = line.split('=');
    const value = valueParts.join('=').trim();
    if (value && value.length > 0) {
      console.log(`   ✓ ${key}=${value.substring(0, 30)}...`);
    } else {
      console.log(`   ✗ ${key}= (VAZIA!)`);
    }
  });
} else {
  console.log('   ✗ Arquivo .env.local NÃO existe!');
  console.log('   💡 Crie o arquivo .env.local na raiz do projeto');
  process.exit(1);
}

// 2. Verificar variáveis no process.env
console.log('\n3. Variáveis no process.env (Node.js):');
const requiredVars = [
  'NEXT_PUBLIC_APPWRITE_ENDPOINT',
  'NEXT_PUBLIC_APPWRITE_PROJECT_ID'
];

requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (value && value.trim().length > 0) {
    console.log(`   ✓ ${varName}=${value.substring(0, 30)}...`);
  } else {
    console.log(`   ✗ ${varName}= (não encontrada)`);
    console.log(`      ⚠️  O Next.js ainda não carregou esta variável`);
    console.log(`      💡 Isso é normal se executado fora do Next.js`);
  }
});

console.log('\n=== CONCLUSÃO ===');
console.log('Se as variáveis aparecem no arquivo mas não no process.env,');
console.log('isso significa que o Next.js precisa carregá-las.');
console.log('\nPara resolver:');
console.log('1. Pare o servidor Next.js (Ctrl+C)');
console.log('2. Limpe o cache: Remove-Item -Recurse -Force .next');
console.log('3. Reinicie: npm run dev');
console.log('\nO Next.js carregará automaticamente as variáveis NEXT_PUBLIC_* do .env.local');

