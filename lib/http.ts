export function errorResponse(error: unknown) {
  const status =
    typeof error === "object" && error !== null && "status" in error && typeof (error as { status: unknown }).status === "number"
      ? (error as { status: number }).status
      : 500;
  const message = error instanceof Error ? error.message : "Erreur interne";
  if (status >= 500) console.error("[ebat] erreur serveur:", error);
  return Response.json({ error: message }, { status });
}

export function noStore<T>(data: T, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
