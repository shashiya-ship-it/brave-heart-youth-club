
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

import type {
  AttendanceEvent,
  AttendanceEventFormData,
  AttendanceMember,
  AttendanceRecord,
} from "../lib/attendanceTypes";

export function useAttendance() {
  const [events, setEvents] = useState<AttendanceEvent[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [members, setMembers] = useState<AttendanceMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      // Verify logged-in user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please sign in to access Attendance.");
      }

      // Verify administrator account
      const { data: admin, error: adminError } = await supabase
        .from("shop_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminError || !admin) {
        throw new Error("You do not have permission to manage Attendance.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (
        profileError ||
        !profile ||
        !["admin", "creator"].includes(profile.role)
      ) {
        throw new Error("Administrator access is required.");
      }

      // Load approved members
      const {
        data: memberData,
        error: memberError,
      } = await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("role", "member")
        .eq("approval_status", "approved")
        .order("full_name", { ascending: true });

      if (memberError) throw memberError;

      setMembers(
        (memberData || []).map((member) => ({
          id: member.id,
          full_name: member.full_name || "Unnamed Member",
          is_present: false,
        }))
      );

      // Load attendance events
      const {
        data: eventData,
        error: eventError,
      } = await supabase
        .from("attendance_events")
        .select("*")
        .order("event_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (eventError) throw eventError;

      // Load attendance records
      const {
        data: recordData,
        error: recordError,
      } = await supabase
        .from("attendance_records")
        .select("*")
        .order("created_at", { ascending: true });

      if (recordError) throw recordError;

      setEvents((eventData || []) as AttendanceEvent[]);
      setRecords((recordData || []) as AttendanceRecord[]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load attendance data.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create event and generate member attendance snapshot
  const createEvent = useCallback(
    async (form: AttendanceEventFormData) => {
      setSaving(true);
      setError("");

      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("Please sign in again.");
        }

        if (!form.title.trim()) {
          throw new Error("Please enter an event name.");
        }

        if (!form.event_date) {
          throw new Error("Please select an event date.");
        }

        // Create event
        const { data: event, error: eventError } = await supabase
          .from("attendance_events")
          .insert({
            title: form.title.trim(),
            category: form.category,
            event_date: form.event_date,
            description: form.description.trim() || null,
            created_by: user.id,
          })
          .select("*")
          .single();

        if (eventError) throw eventError;

        // Load current approved members again
        const { data: approvedMembers, error: memberError } =
          await supabase
            .from("profiles")
            .select("id, full_name")
            .eq("role", "member")
            .eq("approval_status", "approved")
            .order("full_name", { ascending: true });

        if (memberError) {
          // Roll back event if member loading fails
          await supabase
            .from("attendance_events")
            .delete()
            .eq("id", event.id);

          throw memberError;
        }

        // Create one attendance record per approved member
        if (approvedMembers && approvedMembers.length > 0) {
          const snapshot = approvedMembers.map((member) => ({
            event_id: event.id,
            member_id: member.id,
            member_name: member.full_name || "Unnamed Member",
            is_present: false,
          }));

          const { error: snapshotError } = await supabase
            .from("attendance_records")
            .insert(snapshot);

          if (snapshotError) {
            // Roll back event if snapshot creation fails
            await supabase
              .from("attendance_events")
              .delete()
              .eq("id", event.id);

            throw snapshotError;
          }
        }

        await loadAttendance();

        return {
          success: true,
          eventId: event.id,
        };
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to create attendance event.";

        setError(message);

        return {
          success: false,
          error: message,
        };
      } finally {
        setSaving(false);
      }
    },
    [loadAttendance]
  );

  // Save attendance for an event
  const saveAttendance = useCallback(
    async (
      eventId: string,
      attendance: {
        member_id: string;
        is_present: boolean;
      }[]
    ) => {
      setSaving(true);
      setError("");

      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("Please sign in again.");
        }

        const updatedRecords = attendance.map((item) => ({
          event_id: eventId,
          member_id: item.member_id,
          is_present: item.is_present,
          updated_at: new Date().toISOString(),
        }));

        if (updatedRecords.length > 0) {
          const { error: updateError } = await supabase
            .from("attendance_records")
            .upsert(updatedRecords, {
              onConflict: "event_id,member_id",
            });

          if (updateError) throw updateError;
        }

        await loadAttendance();

        return { success: true };
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to save attendance.";

        setError(message);

        return {
          success: false,
          error: message,
        };
      } finally {
        setSaving(false);
      }
    },
    [loadAttendance]
  );

  // Delete event and its attendance records
  const deleteEvent = useCallback(
    async (eventId: string) => {
      setSaving(true);
      setError("");

      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("Please sign in again.");
        }

        const { error: deleteError } = await supabase
          .from("attendance_events")
          .delete()
          .eq("id", eventId);

        if (deleteError) throw deleteError;

        await loadAttendance();

        return { success: true };
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to delete attendance event.";

        setError(message);

        return {
          success: false,
          error: message,
        };
      } finally {
        setSaving(false);
      }
    },
    [loadAttendance]
  );

  // Load initial data
  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  return {
    events,
    records,
    members,
    loading,
    saving,
    error,
    loadAttendance,
    createEvent,
    saveAttendance,
    deleteEvent,
  };
}
