"use client";
import { useEffect } from "react";

export default function InviteRedirect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    if (
      ["invite", "recovery"].includes(params.get("type") ?? "") ||
      params.has("error_code")
    ) {
      window.location.replace("/admin/convite" + window.location.hash);
    }
  }, []);
  return null;
}
