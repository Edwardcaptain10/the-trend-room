import { login } from '../actions';
import { input, btn } from '@/lib/ui';
export default function Login() {
  return (
    <div className="max-w-sm mx-auto mt-10">
      <h1 className="font-display text-3xl font-extrabold">Staff sign in</h1>
      <form action={login} className="mt-6 grid gap-4">
        <label className="text-sm">Email<input name="email" type="email" required autoComplete="username" className={input} /></label>
        <label className="text-sm">Password<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
        <button className={btn}>Sign in</button>
      </form>
    </div>
  );
}
