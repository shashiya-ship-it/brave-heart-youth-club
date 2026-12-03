
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { SavedReport, ReportStatus } from "../lib/reportTypes";

export function useReports() {
  const supabase = useMemo(() => createClient(), []);

  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("club_reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setReports((data || []) as SavedReport[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const saveReport = async (
    reportId: string | null,
    payload: Record<string, unknown>,
    status: ReportStatus
  ) => {
    setSaving(true);
    setError(null);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please sign in again.");

      const reportPayload = {
        ...payload,
        status,
      };

      let savedId = reportId;

      if (reportId) {
        const { data, error: updateError } = await supabase
          .from("club_reports")
          .update(reportPayload)
          .eq("id", reportId)
          .select("id")
          .single();

        if (updateError) throw updateError;
        savedId = data.id;
      } else {
        const { data, error: insertError } = await supabase
          .from("club_reports")
          .insert({
            ...reportPayload,
            created_by: user.id,
          })
          .select("id")
          .single();

        if (insertError) throw insertError;
        savedId = data.id;
      }

      await loadReports();

      return { success: true, id: savedId, error: null };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save report.";

      setError(message);

      return { success: false, id: null, error: message };
    } finally {
      setSaving(false);
    }
  };

  const deleteReport = async (reportId: string) => {
    setError(null);

    const { error: deleteError } = await supabase
      .from("club_reports")
      .delete()
      .eq("id", reportId);

    if (deleteError) {
      setError(deleteError.message);
      return false;
    }

    await loadReports();
    return true;
  };

  return {
    reports,
    loading,
    saving,
    error,
    loadReports,
    saveReport,
    deleteReport,
  };
}
