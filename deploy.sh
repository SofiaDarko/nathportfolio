#!/bin/bash

# Script para preparar o portfolio para hospedagem

echo "🚀 Nath Portfolio - Deployment Helper"
echo "======================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado!"
    echo "   Download: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js: $(node --version)"
echo "✅ npm: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Instalando dependências..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Erro ao instalar dependências"
    exit 1
fi

echo "✅ Dependências instaladas!"
echo ""

# Build
echo "🔨 Gerando build de produção..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Erro ao fazer build"
    exit 1
fi

echo "✅ Build completo!"
echo ""

# Summary
echo "======================================"
echo "🎉 Seu site está pronto para deploy!"
echo ""
echo "📁 Pasta a enviar: ./dist/"
echo ""
echo "✨ Próximos passos:"
echo "   1. Acesse https://netlify.com ou https://vercel.com"
echo "   2. Arraste a pasta 'dist' para fazer upload"
echo "   3. Seu site estará NO AR em minutos!"
echo ""
echo "📖 Leia DEPLOYMENT.md para mais detalhes"
