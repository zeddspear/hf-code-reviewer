type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
};

function CodeInput({ value, onChange }: CodeInputProps) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
      <label
        htmlFor="code-input"
        className="mb-2 block text-sm font-semibold text-gray-800"
      >
        Code Input
      </label>
      <textarea
        id="code-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste your code here..."
        className="h-80 w-full resize-y rounded-xl border border-gray-300 bg-gray-50 p-4 font-mono text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />
    </section>
  );
}

export default CodeInput;
