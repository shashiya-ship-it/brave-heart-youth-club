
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

  // LOAD REPORTS
  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please sign in again.");

      const { data, error: fetchError } = await supabase
        .from("club_reports")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setReports((data || []) as SavedReport[]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load reports.";

      setError(message);
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  // SAVE / UPDATE REPORT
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

      let savedId: string | null = reportId;

      if (reportId) {
        const { data, error: updateError } = await supabase
          .from("club_reports")
          .update(reportPayload)
          .eq("id", reportId)
          .eq("created_by", user.id)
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

      return {
        success: true,
        id: savedId,
        error: null,
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save report.";

      setError(message);

      return {
        success: false,
        id: null,
        error: message,
      };
    } finally {
      setSaving(false);
    }
  };

  // DELETE REPORT
  const deleteReport = async (reportId: string) => {
    setError(null);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please sign in again.");

      const { data, error: deleteError } = await supabase
        .from("club_reports")
        .delete()
        .eq("id", reportId)
        .eq("created_by", user.id)
        .select("id")
        .maybeSingle();

      if (deleteError) throw deleteError;

      if (!data) {
        throw new Error("Report not found or you do not have permission to delete it.");
      }

      await loadReports();
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not delete report.";

      setError(message);
      return false;
    }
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
