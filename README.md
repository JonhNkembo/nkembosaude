# MediPass 2.1 — guia de configuração

**Novo na 2.1:** ecrã de abertura animado, ícone novo, menu flutuante, transições, deslizar entre secções,
perfis com avatar, anel de progresso das doses, painéis que se fecham arrastando, avisos próprios e QR ampliado.
A base de dados não mudou. Quem já tinha a app instalada pode precisar de a remover e instalar de novo para ver o ícone novo.
A vibração depende do telemóvel (não funciona no iPhone). Os atalhos ao manter o ícone premido dependem do sistema.

Siga os passos pela ordem. Requer Node.js 20.9 ou superior.

## 1. Supabase
1. Crie um projeto em https://supabase.com
2. **SQL Editor**: execute `supabase/schema.sql`. Se já o executou na versão 1, **não repita** (a base de dados não mudou).
3. Copie `.env.example` para `.env.local` e preencha o URL e a chave **publishable**. Nunca use a chave `secret`.

## 2. Servidor de email (obrigatório para o código chegar)
O email incluído no Supabase **só envia para membros da equipa do projeto** (cerca de 2 por hora).
1. Crie conta num serviço de email (ex.: Brevo, Resend, Amazon SES, Postmark) e verifique o remetente ou domínio, como o serviço exigir.
2. No Supabase, em **Authentication**, abra as definições de **SMTP**, ative o SMTP próprio e preencha servidor, porta, utilizador, palavra-passe e remetente.
3. O limite inicial é de 30 emails por hora; pode ajustar em **Rate Limits**.

## 3. Código de confirmação
1. Em **Authentication → Sign In / Providers → Email**: ative o provedor e **Confirm email**.
   Defina o tamanho do código para 6 dígitos (a aplicação aceita de 6 a 10).
2. Em **Authentication → Email Templates**:
   - **Confirm signup**: assunto `O seu código MediPass`, corpo de `supabase/email-templates/confirmar-conta.html`
   - **Reset password**: assunto `Recuperar acesso MediPass`, corpo de `supabase/email-templates/recuperar-acesso.html`

O importante é o `{{ .Token }}`. Sem ele, o email leva um link em vez do código.

## 4. Continuar com Google
1. Em https://console.cloud.google.com crie um projeto e abra **Google Auth Platform**.
2. Preencha **Branding** e **Audience**. Em modo de teste, só os utilizadores de teste entram: publique a app para abrir a todos.
3. Em **Data Access**, use apenas `openid`, `userinfo.email` e `userinfo.profile`.
4. Em **Clients**, crie um cliente **Web application**:
   - Authorized JavaScript origins: `http://localhost:3000` e o domínio publicado
   - Authorized redirect URIs: o **Callback URL** mostrado no Supabase, na página do provedor Google
5. No Supabase, ative o provedor **Google** e cole o Client ID e o Client Secret.
   O secret fica só no Supabase, nunca no código.

Quem entra com Google não recebe código: o Google já confirmou o email.

## 5. Endereços
Em **Authentication → URL Configuration**:
- Site URL: o domínio publicado (durante os testes, `http://localhost:3000`)
- Redirect URLs: `http://localhost:3000/**` e `https://o-seu-dominio/**`

## 6. Correr no computador
    npm install
    npm run dev
Antes de publicar, confirme que `npm run build` termina sem erros.

## 7. Publicar (necessário para instalar no telemóvel)
1. Envie o projeto para um repositório no GitHub (o `.env.local` não é enviado).
2. Em https://vercel.com importe o repositório.
3. Adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e faça o deploy.
4. Junte o domínio obtido aos passos 4 e 5.

## 8. Instalar no telemóvel
- **Android (Chrome):** abra o site → **Instalar app** (ou menu ⋮ → Instalar app).
- **iPhone (Safari):** abra o site → Partilhar → **Adicionar ao ecrã principal**.

É uma aplicação web instalável (PWA). Não é um APK nem está na Play Store ou App Store.
Para usar sem internet, abra-a uma vez com internet e sessão iniciada. Offline é só de leitura.

## Lista de testes no telemóvel
- [ ] Criar conta com um email que **não** seja da equipa Supabase e receber o código
- [ ] Código errado é recusado; reenviar funciona
- [ ] Recuperar a palavra-passe
- [ ] Continuar com Google, no browser e na app instalada
- [ ] Criar e editar perfil; confirmar dose; enviar, abrir e apagar documento
- [ ] Ler o QR code; imprimir o resumo
- [ ] Modo de avião: o cartão SOS abre
- [ ] Com uma segunda conta, não aparecem dados da primeira

## Ainda não incluído
Notificações (push, SMS, email de lembretes), partilha de perfis entre contas,
assistente com IA e eliminação da conta pela própria aplicação.

## Antes de usar com dados reais
- São dados de saúde: confirme as obrigações legais (em Angola, Lei n.º 22/11) e publique uma política de privacidade.
- A cópia offline não é cifrada. Use bloqueio de ecrã e termine sessão em aparelhos partilhados.
- Quem ler o QR code vê os dados do cartão.
- As respostas do assistente devem ser revistas por um profissional de saúde.
- Considere ativar CAPTCHA no Supabase quando abrir o registo ao público (exige adaptar o formulário).
