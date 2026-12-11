import { z } from 'zod';

/** Map a ZodError to `{ field: firstMessage }`. */
export function fieldErrors<T>(error: z.ZodError): Partial<Record<keyof T, string>> {
  const result: Partial<Record<keyof T, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof T | undefined;
    if (key !== undefined && !result[key]) result[key] = issue.message;
  }
  return result;
}
