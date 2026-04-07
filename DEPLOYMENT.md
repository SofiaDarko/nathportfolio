# 🚀 Guia Completo de Deployment

Seu portfolio está pronto para ser hospedado! Siga os passos abaixo.

## ⚙️ Pré-requisitos

1. **Node.js** (v18+) instalado - [Download aqui](https://nodejs.org/)
2. **Git** (opcional, mas recomendado)
3. Conta em um serviço de hospedagem (**Netlify**, **Vercel**, **GitHub Pages** ou similar)

## 📦 Passo 1: Preparar o Build

```bash
# 1. Abra o terminal na pasta do projeto
cd seu-portfolio

# 2. Instale as dependências
npm install

# 3. Faça o build de produção
npm run build
```

✅ Isso vai criar uma pasta `dist/` com todos os arquivos prontos para hospedagem.

---

## 🌐 Opções de Hospedagem (Escolha 1)

### ✨ **Opção 1: Netlify (RECOMENDADO - Mais Fácil)**

1. Acesse [netlify.com](https://netlify.com)
2. Clique em **"Add new site"** → **"Deploy manually"**
3. Arraste a pasta `dist/` para a área de upload
4. Pronto! Seu site está NO AR em segundos 🎉

**Ou use Git (automático):**
- Faça um `git push` do seu projeto
- Conecte seu repositório no Netlify
- Cada push = deploy automático

---

### ✏️ **Opção 2: Vercel (Excelente para React)**

1. Acesse [vercel.com](https://vercel.com)
2. Clique em **"New Project"**
3. Importe seu repositório GitHub/GitLab
4. Clique em **"Deploy"** (Vercel detecta automaticamente que é Vite)

---

### 🐙 **Opção 3: GitHub Pages**

1. Crie um repositório no [github.com](https://github.com)
2. Use `git push` para enviar seu código
3. Vá em **Settings** → **Pages**
4. Configure **Source** para **GitHub Actions**
5. Pressione **Deploy** - o build acontece automaticamente

---

### 📁 **Opção 4: Hospedagem Tradicional (Hosting/Servidor)**

Se você tem acesso FTP:
1. Faça o build: `npm run build`
2. Conecte via FTP (FileZilla, WinSCP, etc.)
3. Envie **todo conteúdo da pasta `dist/`** para a raiz do servidor

---

## 🔧 Configurações Importantes

### ⚡ Firebase
Seu site usa **Firebase Firestore** para dados dinâmicos (projetos, skills, experiências). Isso **funciona automaticamente** depois do deploy porque:
- ✅ O Firebase é um serviço online
- ✅ O site se conecta via JavaScript (seguro com rules configuradas)
- ✅ Nenhuma configuração adicional necessária

### 🌍 Domínio Personalizado
- **Netlify**: Vá em **Custom domain** nas settings
- **Vercel**: Vá em **Domains** nas settings  
- **GitHub Pages**: Setup em **Settings** → **Pages**

---

## 📋 Checklist de Deploy

- [ ] Instalou Node.js?
- [ ] Rodou `npm install`?
- [ ] Rodou `npm run build`?
- [ ] Testou localmente com `npm run preview`?
- [ ] Escolheu uma plataforma de hospedagem?
- [ ] Fez upload da pasta `dist/`?
- [ ] Configurou domínio personalizado (opcional)?
- [ ] Atualizou URLs do Firebase (se necessário)?

---

## 🧪 Testar Localmente Antes de Deploy

```bash
# Build de produção
npm run build

# Visualizar o build localmente
npm run preview
```

Depois acesse `http://localhost:4173` no navegador.

---

## 🛠️ Troubleshooting

**"Erro ao carregar dados" ou "Firebase não funciona"**
- Verifique se `firebase-applet-config.json` está correto
- Confirme que Firebase Rules permitem leitura/escrita

**"Página branca" após deploy**
- Verifique se a pasta `dist/` foi completamente enviada
- Verifique logs do servidor/Netlify

**"Build falha"**
```bash
# Limpe cache
npm run clean
npm install
npm run build
```

---

## 📞 Suporte

Se tiver problemas:
1. Verifique o console do navegador (F12)
2. Veja os logs da plataforma de hospedagem
3. Certifique-se de que `dist/index.html` existe e é o ponto de entrada

---

**Seu site está 100% pronto para ir ao ar! 🚀**
