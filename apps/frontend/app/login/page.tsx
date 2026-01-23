'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

const AUTH_ROLE_KEY = 'auth_role';

type Role = 'matcher' | 'screener';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>('matcher');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter email and password.');
      return;
    }

    localStorage.setItem(AUTH_ROLE_KEY, role);
    setError(null);
    if (role === 'screener') {
      router.push('/screener');
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-[#F0F0E8] flex items-center justify-center px-4"
      style={{
        backgroundImage:
          'linear-gradient(rgba(29, 78, 216, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(29, 78, 216, 0.1) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      <div className="w-full max-w-lg border border-black bg-[#F0F0E8] shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
        <div className="border-b border-black p-8">
          <h1 className="font-serif text-4xl md:text-5xl text-black tracking-tight leading-[0.95]">
            LOGIN
          </h1>
          <p className="mt-4 text-sm font-mono text-blue-700 uppercase tracking-wide font-bold">
            {'// SELECT MODULE'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wide text-gray-700 mb-2">
              Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('matcher')}
                className={`border border-black px-4 py-3 font-mono text-xs uppercase tracking-wide font-bold transition-all ${
                  role === 'matcher'
                    ? 'bg-blue-700 text-white'
                    : 'bg-white text-black hover:bg-blue-50'
                }`}
              >
                Resume Matcher
              </button>
              <button
                type="button"
                onClick={() => setRole('screener')}
                className={`border border-black px-4 py-3 font-mono text-xs uppercase tracking-wide font-bold transition-all ${
                  role === 'screener'
                    ? 'bg-blue-700 text-white'
                    : 'bg-white text-black hover:bg-blue-50'
                }`}
              >
                Resume Screener
              </button>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wide text-gray-700 mb-2">
              Email
            </label>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full border border-black bg-white px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-700"
              type="email"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wide text-gray-700 mb-2">
              Password
            </label>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full border border-black bg-white px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-700"
              type="password"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="font-mono text-xs text-red-600">{error}</p>}

          <Button
            type="submit"
            className="w-full rounded-none border-2 border-black bg-blue-700 text-white shadow-[4px_4px_0px_0px_#000000] hover:bg-blue-800 hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-none transition-all"
          >
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}
