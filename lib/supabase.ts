import { createBrowserClient } from "@supabase/ssr";

// A chave publishable pode estar no browser: quem protege os dados é a RLS.
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
