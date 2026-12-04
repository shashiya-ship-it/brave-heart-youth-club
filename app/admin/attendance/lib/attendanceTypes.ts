
export type AttendanceCategory =
  | "monthly_meeting"
  | "community_work"
  | "other";

export type AttendanceReportType =
  | "events"
  | "members"
  | "summary";

export type AttendanceEvent = {
  id: string;
  title: string;
  category: AttendanceCategory;
  event_date: string;
  description: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  records?: AttendanceRecord[];
};

export type AttendanceRecord = {
  id: string;
  event_id: string;
  member_id: string | null;
  member_name: string;
  is_present: boolean;
  created_at: string;
  updated_at: string;
};

export type AttendanceMember = {
  id: string;
  full_name: string;
  is_present: boolean;
  record_id?: string;
};

export type AttendanceEventFormData = {
  title: string;
  category: AttendanceCategory;
  event_date: string;
  description: string;
};

export type AttendanceStatsData = {
  totalEvents: number;
  thisMonthEvents: number;
  totalPresent: number;
  averageAttendance: number;
};

export type AttendanceReportFilters = {
  startDate: string;
  endDate: string;
  category: AttendanceCategory | "all";
  memberId: string;
  reportType?: AttendanceReportType;
  eventId?: string;
};

export type AttendanceEventSummary = {
  eventId: string;
  title: string;
  category: AttendanceCategory;
  eventDate: string;
  totalMembers: number;
  presentCount: number;
  absentCount: number;
  attendancePercentage: number;
};

export type AttendanceMemberSummary = {
  memberId: string;
  memberName: string;
  totalEvents: number;
  presentCount: number;
  absentCount: number;
  attendancePercentage: number;
};

export const ATTENDANCE_CATEGORIES: {
  value: AttendanceCategory;
  label: string;
  labelSi: string;
}[] = [
  {
    value: "monthly_meeting",
    label: "Monthly Committee Meeting",
    labelSi: "මාසික සමිති රැස්වීම",
  },
  {
    value: "community_work",
    label: "Community Work",
    labelSi: "පොදු වැඩ / ශ්‍රමදාන",
  },
  {
    value: "other",
    label: "Other Activities",
    labelSi: "වෙනත් වැඩසටහන්",
  },
];
