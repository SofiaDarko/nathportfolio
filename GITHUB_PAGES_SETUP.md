# 🚀 GitHub Pages Setup - Nath Portfolio

## ✅ Configuração Já Realizada

### 1. GitHub Actions Workflow
Arquivo: `.github/workflows/deploy.yml`
- ✅ Auto-build ao fazer `git push`
- ✅ Deployment automático para GitHub Pages
- ✅ Roda em: `master` e `main`

### 2. Vite Base URL
Arquivo: `vite.config.ts`
- ✅ Base URL configurada para: `/nathportfolio/`
- ✅ Assets carregarão do caminho correto

---

## 📋 Próximos Passos

### Passo 1: Fazer Deploy
```bash
git add .
git commit -m "Configure GitHub Pages deployment with GitHub Actions"
git push origin master
```

### Passo 2: Ativar GitHub Pages (Uma Única Vez)
1. Acesse: https://github.com/SofiaDarko/nathportfolio
2. Vá em **Settings**
3. Na lateral esquerda, clique em **Pages**
4. Em "Source", escolha: **Deploy from a branch**
5. Em "Branch", escolha: **gh-pages** (será criado automaticamente após o primeiro build)
6. Clique em **Save**

### Passo 3: Aguarde o Deploy
- GitHub Actions vai rodar automaticamente
- Você verá um ✅ (verde) na aba "Actions"
- Seu site estará disponível em: `https://sofiadarko.github.io/nathportfolio/`

---

## 🌐 URLs Disponíveis

### GitHub Pages (Grátis, Ilimitado)
```
https://sofiadarko.github.io/nathportfolio/
```

### Domínio Personalizado (Opcional)
Se quiser usar seu próprio domínio (ex: `nath.com.br`):
1. Compre um domínio (GoDaddy, Namecheap, etc.)
2. Configure os DNS records
3. Em GitHub Pages Settings, adicione o domínio em "Custom domain"
4. GitHub ativa HTTPS automaticamente

---

## ⚡ Como Funciona

```
1. Você faz: git push
           ↓
2. GitHub Actions detecta
           ↓
3. Executa: npm install + npm run build
           ↓
4. Copia dist/ para branch gh-pages
           ↓
5. GitHub Pages publica automaticamente
           ↓
6. Seu site está NO AR! 🎉
```

---

## 📊 Status do Deploy

Para acompanhar:
1. Abra: https://github.com/SofiaDarko/nathportfolio
2. Clique em **Actions** (no topo)
3. Veja o últimobuild

---

## 🔧 Troubleshooting

### "Actions não rodou"
- Verifique se o commit foi feito corretamente
- Espere alguns segundos (GitHub demora um pouco)
- Atualize a página

### "Página branca após deploy"
- Verifique o console do navegador (F12)
- Veja se há erros de CORS no Firebase
- Confirme que a base URL está configurada

### "Erro no build"
```bash
npm run clean
npm install
npm run build
```

---

## ✨ Próximas Vezes

- **Editar conteúdo**: Edit → git push → Auto-deploy ✅
- **Atualizar projeto**: git push → GitHub Actions roda → Site atualiza 🚀

---

**Seu site estará online em minutos! 🎉**
