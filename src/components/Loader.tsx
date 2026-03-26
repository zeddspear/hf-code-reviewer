type LoaderProps = {
  label?: string;
};

function Loader({ label = "Reviewing..." }: LoaderProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
      <span>{label}</span>
    </span>
  );
}

export default Loader;
