import { NextResponse } from "next/server";
import { z } from "zod";
import { USER_ACCOUNTS } from "@/data/motocraft-data";
import {
  getServerSession,
  SESSION_ROLE_COOKIE,
  SESSION_UID_COOKIE,
} from "@/lib/session-server";

const LoginSchema = z.object({
  userId: z.string().min(1),
});

export async function GET(req: Request) {
  const session = await getServerSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  return NextResponse.json(
    {
      authenticated: true,
      user: {
        id: session.user.id,
        fullName: session.user.fullName,
        email: session.user.email,
        role: session.role,
      },
    },
    { status: 200 }
  );
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = LoginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Payload autentikasi tidak valid." }, { status: 400 });
    }
    const account = USER_ACCOUNTS.find((u) => u.id === parsed.data.userId);
    if (!account) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
    }
    const res = NextResponse.json(
      {
        authenticated: true,
        user: {
          id: account.id,
          fullName: account.fullName,
          email: account.email,
          role: account.role,
        },
      },
      { status: 200 }
    );
    const cookieOpts = {
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    };
    res.cookies.set(SESSION_UID_COOKIE, account.id, cookieOpts);
    res.cookies.set(SESSION_ROLE_COOKIE, account.role, cookieOpts);
    return res;
  } catch {
    return NextResponse.json({ error: "Gagal memulai sesi." }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false, message: "Sesi diakhiri." }, { status: 200 });
  res.cookies.set(SESSION_UID_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set(SESSION_ROLE_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
