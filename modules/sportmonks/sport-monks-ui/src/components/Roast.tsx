const formatResponseJsonString = (response: unknown) => {
  try {
    return JSON.stringify(response, null, 2);
  } catch {
    return JSON.stringify({ message: String(response) }, null, 2);
  }
};

export const Roast = (p: { response: unknown }) => {
  return (
    <div className="border-destructive bg-destructive/10 rounded-md border p-4">
      <pre className="max-h-96 overflow-auto text-sm whitespace-pre-wrap">{formatResponseJsonString(p.response)}</pre>
    </div>
  );
};