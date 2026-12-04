
import {
  ATTENDANCE_CATEGORIES,
  type AttendanceCategory,
  type AttendanceEvent,
  type AttendanceEventSummary,
  type AttendanceMemberSummary,
  type AttendanceRecord,
} from "./attendanceTypes";

export function getCategoryLabel(
  category: AttendanceCategory,
  language: "en" | "si" = "en"
) {
  const item = ATTENDANCE_CATEGORIES.find(
    (categoryItem) => categoryItem.value === category
  );

  if (!item) return category;

  return language === "si" ? item.labelSi : item.label;
}

export function formatAttendanceDate(
  date: string | null | undefined,
  language: "en" | "si" = "en"
) {
  if (!date) return "—";

  const parsed = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString(
    language === "si" ? "si-LK" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

export function getAttendancePercentage(
  present: number,
  total: number
) {
  if (total <= 0) return 0;

  return Math.round((present / total) * 100);
}

export function getEventSummary(
  event: AttendanceEvent,
  records: AttendanceRecord[]
): AttendanceEventSummary {
  const eventRecords = records.filter(
    (record) => record.event_id === event.id
  );

  const totalMembers = eventRecords.length;

  const presentCount = eventRecords.filter(
    (record) => record.is_present
  ).length;

  const absentCount = totalMembers - presentCount;

  return {
    eventId: event.id,
    title: event.title,
    category: event.category,
    eventDate: event.event_date,
    totalMembers,
    presentCount,
    absentCount,
    attendancePercentage: getAttendancePercentage(
      presentCount,
      totalMembers
    ),
  };
}

export function getMemberSummary(
  records: AttendanceRecord[]
): AttendanceMemberSummary[] {
  const memberMap = new Map<
    string,
    {
      memberId: string;
      memberName: string;
      totalEvents: number;
      presentCount: number;
    }
  >();

  records.forEach((record) => {
    if (!record.member_id) return;

    const existing = memberMap.get(record.member_id);

    if (existing) {
      existing.totalEvents += 1;

      if (record.is_present) {
        existing.presentCount += 1;
      }
    } else {
      memberMap.set(record.member_id, {
        memberId: record.member_id,
        memberName: record.member_name,
        totalEvents: 1,
        presentCount: record.is_present ? 1 : 0,
      });
    }
  });

  return Array.from(memberMap.values())
    .map((member) => ({
      ...member,
      absentCount: member.totalEvents - member.presentCount,
      attendancePercentage: getAttendancePercentage(
        member.presentCount,
        member.totalEvents
      ),
    }))
    .sort((a, b) => b.attendancePercentage - a.attendancePercentage);
}

export function getThisMonthEvents(
  events: AttendanceEvent[]
) {
  const now = new Date();

  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  return events.filter((event) => {
    const date = new Date(`${event.event_date}T00:00:00`);

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  }).length;
}

export function getOverallAttendanceStats(
  events: AttendanceEvent[],
  records: AttendanceRecord[]
) {
  const totalEvents = events.length;

  const thisMonthEvents = getThisMonthEvents(events);

  const totalPresent = records.filter(
    (record) => record.is_present
  ).length;

  const totalRecords = records.length;

  const averageAttendance = getAttendancePercentage(
    totalPresent,
    totalRecords
  );

  return {
    totalEvents,
    thisMonthEvents,
    totalPresent,
    averageAttendance,
  };
}

export function filterAttendanceRecords(
  records: AttendanceRecord[],
  filters: {
    startDate?: string;
    endDate?: string;
    memberId?: string;
    category?: AttendanceCategory | "all";
  },
  events: AttendanceEvent[]
) {
  const eventMap = new Map(
    events.map((event) => [event.id, event])
  );

  return records.filter((record) => {
    const event = eventMap.get(record.event_id);

    if (!event) return false;

    if (
      filters.startDate &&
      event.event_date < filters.startDate
    ) {
      return false;
    }

    if (
      filters.endDate &&
      event.event_date > filters.endDate
    ) {
      return false;
    }

    if (
      filters.memberId &&
      record.member_id !== filters.memberId
    ) {
      return false;
    }

    if (
      filters.category &&
      filters.category !== "all" &&
      event.category !== filters.category
    ) {
      return false;
    }

    return true;
  });
}
