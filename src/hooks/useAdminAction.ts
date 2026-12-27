"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "./useToast";
import type { ActionResult } from "@/types";

export function useAdminAction() {
  const router = useRouter();
  const { success, error } = useToast();
  const [loading, setLoading] = useState(false);

  const run = useCallback(
    async <T,>(
      action: () => Promise<ActionResult<T>>,
      successMessage: string,
      onSuccess?: (data: T) => void,
    ): Promise<boolean> => {
      setLoading(true);
      try {
        const result = await action();
        if (!result.ok) {
          error(result.error);
          return false;
        }
        success(successMessage);
        onSuccess?.(result.data);
        router.refresh();
        return true;
      } catch {
        error("An unexpected error occurred");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [error, success, router],
  );

  return { run, loading };
}
