import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { supabase, translateAuthError } from '../lib/supabaseClient';

type AuthMode = 'login' | 'register';

interface AuthModalProps {
  isOpen: boolean;
  reason?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ isOpen, reason, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetMessages = () => {
    setErrorMessage(null);
    setInfoMessage(null);
  };

  const handleSwitchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    resetMessages();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Podaj poprawny adres e-mail.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Hasło musi mieć co najmniej 6 znaków.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage(translateAuthError(error.message));
          return;
        }
        setPassword('');
        onSuccess();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage(translateAuthError(error.message));
          return;
        }
        if (data.session) {
          setPassword('');
          onSuccess();
        } else {
          setInfoMessage(
            'Konto zostało utworzone. Sprawdź swoją skrzynkę e-mail, aby potwierdzić adres i zalogować się.'
          );
          setPassword('');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setErrorMessage(translateAuthError(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Logowanie' : 'Rejestracja'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E4E4DF] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E4E4DF] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#18181B]">
              {mode === 'login' ? 'Zaloguj się' : 'Utwórz konto'}
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              {reason || 'Aby potwierdzać zamówienia i przeglądać historię.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij okno logowania"
            className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E4E4DF] text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F2EE] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 pt-5">
          <div
            className="grid grid-cols-2 gap-1 p-1 bg-[#F2F2EE] rounded-lg"
            role="tablist"
            aria-label="Wybór logowania lub rejestracji"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => handleSwitchMode('login')}
              className={`py-2 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#18181B] shadow-sm'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Zaloguj
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => handleSwitchMode('register')}
              className={`py-2 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#18181B] shadow-sm'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Zarejestruj
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-[#52525B] mb-1.5"
            >
              Adres e-mail
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jan@example.pl"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E4E4DF] rounded-lg text-[#18181B] focus:outline-none focus:border-[#1B4332]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-[#52525B] mb-1.5"
            >
              Hasło
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 znaków"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E4E4DF] rounded-lg text-[#18181B] focus:outline-none focus:border-[#1B4332]"
              required
              minLength={6}
            />
          </div>

          {errorMessage && (
            <div
              className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div
              className="p-3 rounded-lg bg-[#E8F1EC] border border-[#C6DFD1] flex items-start gap-2 text-xs text-[#1B4332]"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{infoMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 min-h-[44px] rounded-lg bg-[#1B4332] text-white text-sm font-medium hover:bg-[#143326] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{mode === 'login' ? 'Zaloguj się' : 'Zarejestruj się'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
