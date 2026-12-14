import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://lebivzzrhrwxynlqzeze.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_IQ9-SKaWWkRlkLr-vCYyyA_F6sOc_67';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export function translateAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes('invalid login credentials')) {
    return 'Nieprawidłowy adres e-mail lub hasło.';
  }
  if (normalized.includes('email not confirmed')) {
    return 'Adres e-mail nie został jeszcze potwierdzony. Sprawdź swoją skrzynkę pocztową.';
  }
  if (normalized.includes('user already registered') || normalized.includes('already exists')) {
    return 'Konto z tym adresem e-mail już istnieje.';
  }
  if (normalized.includes('password should be at least')) {
    return 'Hasło musi mieć co najmniej 6 znaków.';
  }
  if (normalized.includes('invalid email') || normalized.includes('unable to validate email')) {
    return 'Podaj poprawny adres e-mail.';
  }
  if (normalized.includes('rate limit') || normalized.includes('too many requests')) {
    return 'Zbyt wiele prób. Odczekaj chwilę i spróbuj ponownie.';
  }
  if (normalized.includes('invalid api key') || normalized.includes('api key')) {
    return 'Nieprawidłowy klucz API Supabase. Uzupełnij klucz publishable w pliku src/lib/supabaseClient.ts.';
  }
  if (normalized.includes('network') || normalized.includes('failed to fetch')) {
    return 'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.';
  }

  return message || 'Wystąpił błąd podczas uwierzytelniania. Spróbuj ponownie.';
}
