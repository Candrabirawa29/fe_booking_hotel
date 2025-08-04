// src/types/user.d.ts

/**
 * Interface for a User entity.
 */
export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string; // Laravel default timestamp
  created_at: string;         // ISO 8601 string format (e.g., "2025-07-30T10:00:00.000000Z")
  updated_at: string;         // ISO 8601 string format
  // Anda bisa menambahkan properti lain dari model User di sini
  roles: {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
  }[];
}