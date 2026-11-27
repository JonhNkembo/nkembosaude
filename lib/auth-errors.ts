const messages: Record<string, string> = {
  invalid_credentials: "Email ou palavra-passe incorretos.",
  email_not_confirmed: "O email ainda não foi confirmado.",
  otp_expired: "Código errado ou expirado. Confirme os números ou peça um novo.",
  over_email_send_rate_limit: "Foram pedidos demasiados emails. Aguarde e tente novamente.",
  over_request_rate_limit: "Demasiadas tentativas. Aguarde um momento.",
  weak_password: "Palavra-passe fraca. Use uma mais longa, com letras e números.",
  same_password: "A nova palavra-passe tem de ser diferente da anterior.",
  user_already_exists: "Já existe uma conta com este email. Inicie sessão.",
  email_address_not_authorized: "O servidor de email ainda não está configurado para este endereço (SMTP).",
};

export function authError(e: { code?: string; message: string }) {
  return messages[e.code ?? ""] ?? e.message;
}
