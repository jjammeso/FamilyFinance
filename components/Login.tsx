'use client'

import { login } from '@/app/action/auth'
import { useActionState } from 'react'

export default function Login() {
    const [state, action, pending] = useActionState(login, undefined)

    return (
        <form
            action={action}
            className="w-full max-w-sm mx-auto bg-white shadow-md rounded-xl p-6 space-y-6"
        >
            <h2 className="text-2xl font-semibold text-center text-gray-800">Login</h2>

            <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                />
            </div>

            {state?.errors?.password && (
                <div className="text-sm text-red-600">
                    <p className="font-medium">Password must:</p>
                    <ul className="list-disc list-inside">
                        {state.errors.password.map((error) => (
                            <li key={error}>- {error}</li>
                        ))}
                    </ul>
                </div>
            )}

            <button
                type="submit"
                disabled={pending}
                className={`w-full py-2 px-4 rounded-lg font-medium text-white transition-colors ${
                    pending
                        ? 'bg-indigo-300 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
            >
                {pending ? 'Authenticating...' : 'Authenticate'}
            </button>
        </form>
    )
}
