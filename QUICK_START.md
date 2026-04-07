# 🚀 QUICK START - Colocar seu Portfolio NO AR em 3 Passos!

> **Seu site está 100% pronto para hospedagem. Aqui está como fazer deploy em minutos.**

---

## ⚡ 3 Passos Rápidos

### 1️⃣ Prepare o Build (Terminal)

```bash
# Windows
./deploy.bat

# macOS / Linux
./deploy.sh

# Ou manualmente:
npm install
npm run build
```

✅ Isso vai criar uma pasta `dist/` com tudo pronto.

---

### 2️⃣ Escolha Sua Plataforma

| Plataforma | Dificuldade | Tempo |
|-----------|-----------|-------|
| **Netlify** ⚡ | Muito Fácil | 30 seg |
| **Vercel** | Fácil | 2 min |
| **GitHub Pages** | Média | 5 min |
| **Hosting Tradicional** | Difícil | 15 min |

---

### 3️⃣ Faça Upload (Escolha uma)

#### 🟢 **NETLIFY** (Mais Fácil)
1. Abra [netlify.com](https://netlify.com)
2. **"Add new site"** → **"Deploy manually"**
3. **Arraste a pasta `dist/`** para a janela
4. **✅ Pronto! Seu site está NO AR!** 🎉

**URL do seu site**: `https://seu-site.netlify.app`

---

#### 🔵 **VERCEL**
1. Abra [vercel.com](https://vercel.com)
2. **"New Project"**
3. Importe seu repositório GitHub
4. Clique **"Deploy"** (Vercel faz automaticamente)

---

#### 🐙 **GITHUB PAGES**
1. Faça `git push` do seu projeto
2. Em **Settings** → **Pages**
3. Em **Source** escolha **GitHub Actions**
4. Aguarde o build automático

---

## 📋 Checklist

- [ ] Instalou Node.js? (https://nodejs.org)
- [ ] Rodou `npm install`?
- [ ] Rodou `npm run build`?
- [ ] Escolheu uma plataforma?
- [ ] Fez upload da pasta `dist/`?

---

## 🎯 O que você vai ter

```
✅ Site em produção
✅ Domínio próprio (ou subdomain grátis)
✅ HTTPS automático (seguro)
✅ CDN global (rápido em todo mundo)
✅ Atualizações em tempo real
✅ Firebase conectado (projects, skills dinâmicas)
```

---

## 🆘 Algo deu errado?

**"npm command not found"**
- Instale Node.js: https://nodejs.org

**"Build falha"**
```bash
npm run clean
npm install
npm run build
```

**"Página branca após deploy"**
- Verifique se `dist/index.html` existe
- Verifique logs no painel da plataforma

---

## 📚 Leia também

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Guia completo e detalhado
- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - Estrutura do projeto

---

## 💡 Dicas Pro

✨ **Para updates automáticos:**
- Use GitHub push + Vercel/Netlify
- Cada commit = novo deploy automático

✨ **Para domínio personalizado:**
- Compre em GoDaddy, Namecheap, etc.
- Configure no painel da plataforma (5 min)
- Exemplo: `seu-dominio.com` em vez de `netlify.app`

---

**Seu site está pronto! 🚀 Boa sorte!**
