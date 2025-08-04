// src/types/api.d.ts

import type { User } from "./user";

/**
 * Interface for detailed error messages, often used for validation errors.
 */
export type ErrorDetail = {
  field?: string; // Optional: The field that caused the error (e.g., 'email', 'password')
  message: string; // The error message for that field
  code?: string;  // Optional: A specific error code
}

export interface AuthData {
  user: User;      // Objek user yang sudah didefinisikan di user.d.ts
  token: string;   // Token autentikasi dari server
  roles?: string[]; // Peran user, opsional
}

/**
 * Interface for pagination metadata returned by the API.
 */
export type PaginationMeta = {
  total: number;        // Total number of items
  per_page: number;     // Number of items per page
  current_page: number; // The current page number
  last_page: number;    // The last page number
  from: number;         // Starting item number on the current page
  to: number;           // Ending item number on the current page
  // You might also add 'links' array if Laravel's paginator sends it
  // links?: { url: string | null; label: string; active: boolean; }[];
}

/**
 * Generic interface for all API responses.
 * @template T The type of the actual data payload.
 */
export type ApiResponse<T> = {
  data: T | null;           // The actual data payload (e.g., User, User[], Product, etc.)
  message?: string;         // An optional general success or failure message
  error: string | null;     // A general error message if an error occurred (e.g., "Validation Failed", "Authentication Required")
  errors?: ErrorDetail[];   // Optional: Detailed error messages, typically for validation errors
  status: number;           // The HTTP status code of the response (e.g., 200, 401, 422)
  meta?: PaginationMeta;    // Optional: Pagination metadata, present only for paginated data
}