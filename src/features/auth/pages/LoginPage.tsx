import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate } from "react-router";
import axios from "axios";

import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const {
    login,
    isAuthenticated,
    isLoggingIn,
    user,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoggingIn) return;

    setError("");

    try {
      await login({
        email: email.trim(),
        password,
      });

      setPassword("");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (status === 401) {
          setError("Invalid email or password.");
        } else if (status === 403) {
          setError("Your account cannot access the dashboard.");
        } else if (status === 429) {
          setError("Too many attempts. Please try again later.");
        } else if (!error.response) {
          setError("Unable to connect to the server.");
        } else {
          setError("Login failed. Please try again.");
        }
      } else if (
        error instanceof Error &&
        error.message === "Dashboard access denied"
      ) {
        setError("Dashboard access denied.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  }

  if (isAuthenticated && user) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl border p-8"
      >
        <div>
          <h1 className="text-2xl font-bold">Zeina Dashboard</h1>
          <p className="mt-2 text-sm text-gray-500">
            Sign in to your account
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>

          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoggingIn}
            required
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>

          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isLoggingIn}
            required
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoggingIn}
          className="w-full rounded-lg bg-black px-4 py-3 text-white disabled:opacity-50"
        >
          {isLoggingIn ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
