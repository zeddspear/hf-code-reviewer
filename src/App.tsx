import { useState } from "react";
import CodeInput from "./components/CodeInput";
import Loader from "./components/Loader";
import ReviewResult from "./components/ReviewResult";
import { reviewCode, type ReviewResponse } from "./services/aiService";

function App() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReviewResponse | null>(null);

  async function handleReview() {
    if (!code.trim() || loading) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await reviewCode(code);
      setResult(response);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while reviewing the code.";
      setError(message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <header className="space-y-2 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            🧠 Smart Code Reviewer
          </h1>
          <p className="text-sm text-gray-600">
            Paste your code and get an AI-powered review for readability,
            structure, maintainability, and best practices.
          </p>
          <a
            href="/smart-code-reviewer-guide.md"
            download="smart-code-reviewer-guide.md"
            className="mx-auto inline-flex min-h-10 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Download How It Works
          </a>
        </header>

        <CodeInput value={code} onChange={setCode} />

        <button
          type="button"
          onClick={handleReview}
          disabled={!code.trim() || loading}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
        >
          {loading ? <Loader /> : "Review Code"}
        </button>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {result && <ReviewResult result={result} />}
      </div>
    </main>
  );
}

export default App;
