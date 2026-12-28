"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RoleGuard } from "@/components/RoleGuard";
import { useMotocraft } from "@/lib/store";
import { getRoleHomePath } from "@/lib/rbac";

function ManajemenRedirectInner() {
  const router = useRouter();
  const { currentUser } = useMotocraft();

  useEffect(() => {
    if (currentUser && currentUser.role !== "customer") {
      router.replace(getRoleHomePath(currentUser.role));
    }
  }, [currentUser, router]);

  return (
    <div className="min-h-screen flex items-center justify-center p-8 text-xs text-muted">
      Mengarahkan ke dashboard sesuai peran Anda...
    </div>
  );
}

export default function ManagementPortalRouterPage() {
  return (
    <RoleGuard
      allowedRoles={["admin", "mechanic", "head_mechanic", "cashier", "owner"]}
      resourceName="Portal Manajemen Bengkel"
    >
      <ManajemenRedirectInner />
    </RoleGuard>
  );
}
