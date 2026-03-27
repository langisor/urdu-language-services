export function successResponse<T>(data: T, message?: string) {
  return Response.json({
    success: true,
    data,
    message: message || null,
    timestamp: new Date().toISOString(),
  });
}

export function errorResponse(message: string, status: number = 400) {
  return Response.json(
    {
      success: false,
      error: message,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}

export function notFoundResponse(resource: string) {
  return errorResponse(`${resource} not found`, 404);
}

export function validateRequiredFields(body: Record<string, unknown>, fields: string[]): string | null {
  const missing = fields.filter((field) => !body[field]);
  if (missing.length > 0) {
    return `Missing required fields: ${missing.join(', ')}`;
  }
  return null;
}
