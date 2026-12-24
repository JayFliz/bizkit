import { apiFetchById, apiList } from "@/lib/apiClient";
import type { User } from "@/types/user";

// The API returns password hashes unless told which fields to send.
const USER_FIELDS = { id: true, email: true, name: true, role: true };

export async function getUsers(f?: object) {
  return apiList<User>("/users", { ...f, fields: USER_FIELDS });
}

export async function getUserById(id: number) {
  return apiFetchById<User>("/users", id, { fields: USER_FIELDS });
}
