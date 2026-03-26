import type { ReviewResponse } from "../services/aiService";

type ReviewResultProps = {
  result: ReviewResponse;
};

function ReviewResult({ result }: ReviewResultProps) {
  return (
    <section className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">✅ Score</h2>
        <p className="mt-1 text-2xl font-bold text-indigo-600">
          {result.score.toFixed(1)} / 10
        </p>
      </div>

      <div>
        <h3 className="text-base font-semibold text-gray-900">
          🛠 Improvements
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
          {result.improvements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-base font-semibold text-gray-900">
          👍 Positive Feedback
        </h3>
        <p className="mt-1 text-sm text-gray-700">{result.positive}</p>
      </div>

      {result.refactored_code && (
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            🔁 Refactored Code
          </h3>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-gray-900 p-4 text-sm text-gray-100">
            <code>{result.refactored_code}</code>
          </pre>
        </div>
      )}
    </section>
  );
}

export default ReviewResult;
