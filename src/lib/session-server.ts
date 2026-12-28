import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { USER_ACCOUNTS } from "@/data/motocraft-data";
import { hasPermission, type Permission } from "@/lib/rbac";
import type { RoleCode, UserAccount } from "@/lib/types";

export const SESSION_ROLE_COOKIE = "mc_role";
export const SESSION_UID_COOKIE = "mc_uid";

export interface ServerSession {
  user: UserAccount;
  role: RoleCode;
}

const VALID_ROLES: RoleCode[] = [
  "customer",
  "admin",
  "mechanic",
  "head_mechanic",
  "cashier",
  "owner",
];

/**
 * Reads authenticated session from HttpOnly cookies (or explicit test headers
 * for server-side verification) and validates against the authorized account registry.
 */
export async function getServerSession(req?: Request): Promise<ServerSession | null> {
  const cookieStore = await cookies();
  let uid = cookieStore.get(SESSION_UID_COOKIE)?.value;
  let role = cookieStore.get(SESSION_ROLE_COOKIE)?.value as RoleCode | undefined;

  // Support explicit cookie parsing from incoming Request header if present
  if ((!uid || !role) && req) {
    const rawCookie = req.headers.get("cookie") || "";
    for (const part of rawCookie.split(";")) {
      const [k, v] = part.trim().split("=");
      if (k === SESSION_UID_COOKIE && v) uid = decodeURIComponent(v);
      if (k === SESSION_ROLE_COOKIE && v) role = decodeURIComponent(v) as RoleCode;
    }
  }

  if (!uid && !role) return null;

  const account =
    USER_ACCOUNTS.find((u) => u.id === uid) ||
    (role && VALID_ROLES.includes(role)
      ? USER_ACCOUNTS.find((u) => u.role === role)
      : undefined);

  if (!account) return null;
  if (role && VALID_ROLES.includes(role) && account.role !== role) {
    // Reject mismatched tampered cookie role
    return null;
  }

  return { user: account, role: account.role };
}

export async function requireApiAuth(
  req: Request,
  options: {
    allowedRoles?: RoleCode[];
    requiredPermission?: Permission;
  } = {}
): Promise<{ session: ServerSession; errorResponse: null } | { session: null; errorResponse: NextResponse }> {
  const session = await getServerSession(req);
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        {
          error: "Autentikasi diperlukan. Silakan masuk terlebih dahulu melalui /masuk.",
          code: "UNAUTHORIZED",
        },
        { status: 401 }
      ),
    };
  }

  if (options.allowedRoles && !options.allowedRoles.includes(session.role)) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        {
          error: `Akses ditolak (403 Forbidden). Role '${session.role}' tidak memiliki kewenangan mengakses endpoint ini.`,
          code: "FORBIDDEN",
          currentRole: session.role,
          allowedRoles: options.allowedRoles,
        },
        { status: 403 }
      ),
    };
  }

  if (options.requiredPermission && !hasPermission(session.role, options.requiredPermission)) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        {
          error: `Akses ditolak (403 Forbidden). Izin '${options.requiredPermission}' tidak dimiliki oleh role '${session.role}'.`,
          code: "FORBIDDEN",
          currentRole: session.role,
        },
        { status: 403 }
      ),
    };
  }

  return { session, errorResponse: null };
}
