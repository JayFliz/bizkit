"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { getUsers } from "@/services/users";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export async function login(_prevState: { error: string } | null, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const user = db.query.users.findFirst({
    where: eq(users.email, email),
  }).sync();

  if (!user) {
    return { error: "Invalid email or password" };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return { error: "Invalid email or password" };
  }

  // Credentials live in SQLite, but records reference the API's user ids,
  // which are assigned independently. Match the two on email.
  const [apiUser] = await getUsers({ where: { email: user.email } });
  if (!apiUser) {
    return { error: "This account is not set up in the Bizkit API" };
  }

  const session = await getSession();
  session.userId = apiUser.id;
  session.email = user.email;
  session.name = user.name;
  session.role = user.role as "admin" | "staff";
  session.isLoggedIn = true;
  await session.save();

  redirect("/");
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}
