
"use client";

import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

import type {
  AttendanceEvent,
  AttendanceRecord,
  AttendanceReportFilters,
  AttendanceReportType,
} from "../lib/attendanceTypes";

import {
  getCategoryLabel,
  formatAttendanceDate,
  getAttendancePercentage,
} from "../lib/attendanceHelpers";

Font.register({
  family: "NotoSinhala",
  src: "/fonts/NotoSansSinhala-Regular.ttf",
});

type Props = {
  events: AttendanceEvent[];
  records: AttendanceRecord[];
  filters: AttendanceReportFilters;
  logoUrl?: string;
};

type DetailedRecord = {
  record: AttendanceRecord;
  eventTitle: string;
  eventDate: string;
};

type EventRow = {
  event: AttendanceEvent;
  total: number;
  present: number;
  absent: number;
  percentage: number;
  records: AttendanceRecord[];
};

type MemberRow = {
  memberId: string;
  memberName: string;
  total: number;
  present: number;
  absent: number;
  percentage: number;
  records: DetailedRecord[];
};

type MonthRow = {
  month: string;
  events: number;
  total: number;
  present: number;
  absent: number;
  percentage: number;
  records: DetailedRecord[];
};

const gold = "#D9A441";

const styles = StyleSheet.create({
  page: {
    paddingTop: 35,
    paddingBottom: 65,
    paddingHorizontal: 35,
    backgroundColor: "#FFFFFF",
    fontFamily: "Helvetica",
    color: "#222222",
  },
  header: {
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: gold,
    paddingBottom: 18,
    marginBottom: 22,
  },
  logo: {
    width: 65,
    height: 65,
    objectFit: "contain",
    marginBottom: 10,
  },
  clubName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#111111",
    letterSpacing: 1,
  },
  sinhalaTitle: {
    marginTop: 13,
    fontSize: 17,
    fontFamily: "NotoSinhala",
    color: "#222222",
  },
  reportTitle: {
    marginTop: 5,
    fontSize: 12,
    color: gold,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  details: {
    backgroundColor: "#F7F7F7",
    borderLeftWidth: 3,
    borderLeftColor: gold,
    padding: 12,
    marginBottom: 20,
  },
  detailText: {
    fontSize: 9,
    marginBottom: 5,
    color: "#444444",
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#111111",
    marginTop: 15,
    marginBottom: 8,
  },
  table: {
    width: "100%",
    marginTop: 5,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#111111",
    paddingVertical: 9,
    paddingHorizontal: 7,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 9,
    paddingHorizontal: 7,
    borderBottomWidth: 0.5,
    borderBottomColor: "#DDDDDD",
  },
  cell: {
    fontSize: 8,
    color: "#333333",
  },
  headerCell: {
    fontSize: 8,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  nameColumn: { width: "34%" },
  dateColumn: { width: "20%" },
  countColumn: { width: "12%", textAlign: "center" },
  percentageColumn: {
    width: "22%",
    textAlign: "right",
  },
  categoryColumn: { width: "25%" },
  monthColumn: { width: "25%" },

  eventDetails: {
    marginTop: 5,
    marginBottom: 13,
    padding: 10,
    backgroundColor: "#F8F8F8",
    borderWidth: 0.5,
    borderColor: "#E5E5E5",
  },
  eventDetailsTitle: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#222222",
    marginBottom: 7,
  },
  nameLists: {
    flexDirection: "row",
    gap: 10,
  },
  nameListColumn: {
    width: "50%",
    padding: 8,
    borderWidth: 0.5,
    borderColor: "#DDDDDD",
    backgroundColor: "#FFFFFF",
  },
  presentHeading: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#16803D",
    marginBottom: 6,
  },
  absentHeading: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#C62828",
    marginBottom: 6,
  },
  presentName: {
    fontSize: 8,
    color: "#333333",
    marginBottom: 4,
  },
  absentName: {
    fontSize: 8,
    color: "#333333",
    marginBottom: 4,
  },
  noNames: {
    fontSize: 8,
    color: "#888888",
  },
  memberDetail: {
    padding: 9,
    backgroundColor: "#F8F8F8",
    borderBottomWidth: 0.5,
    borderBottomColor: "#DDDDDD",
  },
  memberDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: "#EEEEEE",
  },
  memberEventName: {
    width: "65%",
    fontSize: 8,
    color: "#333333",
  },
  statusPresent: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#16803D",
  },
  statusAbsent: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#C62828",
  },
  summary: {
    marginTop: 20,
    padding: 13,
    backgroundColor: "#F7F7F7",
    borderWidth: 0.5,
    borderColor: gold,
  },
  summaryTitle: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 9,
    color: "#111111",
  },
  summaryText: {
    fontSize: 9,
    marginBottom: 5,
    color: "#444444",
  },
  empty: {
    padding: 20,
    textAlign: "center",
    fontSize: 10,
    color: "#777777",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 35,
    right: 35,
    borderTopWidth: 1,
    borderTopColor: gold,
    paddingTop: 9,
    alignItems: "center",
  },
  tagline: {
    fontSize: 8,
    fontWeight: "bold",
    letterSpacing: 1.5,
    color: "#222222",
  },
  footerName: {
    marginTop: 4,
    fontSize: 8,
    color: "#777777",
  },
});

export default function AttendanceReportPDF({
  events,
  records,
  filters,
  logoUrl = "/club-logo.png",
}: Props) {
  const reportType: AttendanceReportType =
    filters.reportType ?? "events";

  // Filter events
  const filteredEvents = events.filter((event) => {
    if (filters.startDate && event.event_date < filters.startDate) {
      return false;
    }

    if (filters.endDate && event.event_date > filters.endDate) {
      return false;
    }

    if (
      filters.category !== "all" &&
      event.category !== filters.category
    ) {
      return false;
    }

    return true;
  });

  const filteredEventIds = new Set(
    filteredEvents.map((event) => event.id)
  );

  // Filter attendance records
  const filteredRecords = records.filter((record) => {
    if (!filteredEventIds.has(record.event_id)) return false;

    if (
      filters.memberId &&
      filters.memberId !== "all" &&
      record.member_id !== filters.memberId
    ) {
      return false;
    }

    return true;
  });

  // Event report data
  const eventRows: EventRow[] = filteredEvents.map((event) => {
    const eventRecords = filteredRecords.filter(
      (record) => record.event_id === event.id
    );

    const total = eventRecords.length;
    const present = eventRecords.filter(
      (record) => record.is_present
    ).length;

    return {
      event,
      total,
      present,
      absent: total - present,
      percentage: getAttendancePercentage(present, total),
      records: eventRecords,
    };
  });

  // Member report data
  const memberMap = new Map<string, MemberRow>();

  filteredRecords.forEach((record) => {
    if (!record.member_id) return;

    const event = filteredEvents.find(
      (item) => item.id === record.event_id
    );

    const existing = memberMap.get(record.member_id);

    const detail: DetailedRecord = {
      record,
      eventTitle: event?.title ?? "Unknown Event",
      eventDate: event?.event_date ?? record.created_at,
    };

    if (existing) {
      existing.total += 1;

      if (record.is_present) {
        existing.present += 1;
      }

      existing.records.push(detail);
    } else {
      memberMap.set(record.member_id, {
        memberId: record.member_id,
        memberName: record.member_name,
        total: 1,
        present: record.is_present ? 1 : 0,
        absent: 0,
        percentage: 0,
        records: [detail],
      });
    }
  });

  const memberRows: MemberRow[] = Array.from(
    memberMap.values()
  )
    .map((member) => ({
      ...member,
      absent: member.total - member.present,
      percentage: getAttendancePercentage(
        member.present,
        member.total
      ),
    }))
    .sort((a, b) => a.memberName.localeCompare(b.memberName));

  // Monthly report data
  const monthMap = new Map<string, MonthRow>();

  eventRows.forEach((row) => {
    const month = row.event.event_date.slice(0, 7);
    const existing = monthMap.get(month);

    const detailedRecords: DetailedRecord[] = row.records.map(
      (record) => ({
        record,
        eventTitle: row.event.title,
        eventDate: row.event.event_date,
      })
    );

    if (existing) {
      existing.events += 1;
      existing.total += row.total;
      existing.present += row.present;
      existing.absent += row.absent;
      existing.records.push(...detailedRecords);
    } else {
      monthMap.set(month, {
        month,
        events: 1,
        total: row.total,
        present: row.present,
        absent: row.absent,
        percentage: 0,
        records: detailedRecords,
      });
    }
  });

  const monthRows: MonthRow[] = Array.from(
    monthMap.values()
  )
    .map((row) => ({
      ...row,
      percentage: getAttendancePercentage(
        row.present,
        row.total
      ),
    }))
    .sort((a, b) => b.month.localeCompare(a.month));

  // Overall summary
  const totalRecords = filteredRecords.length;

  const totalPresent = filteredRecords.filter(
    (record) => record.is_present
  ).length;

  const totalAbsent = totalRecords - totalPresent;

  const overallPercentage = getAttendancePercentage(
    totalPresent,
    totalRecords
  );

  const period =
    filters.startDate || filters.endDate
      ? `${filters.startDate || "All dates"} - ${filters.endDate || "Present"}`
      : "All Attendance Records";

  const reportName =
    reportType === "members"
      ? "MEMBER ATTENDANCE REPORT"
      : reportType === "summary"
        ? "MONTHLY ATTENDANCE SUMMARY"
        : "EVENT ATTENDANCE REPORT";

  // Present and absent member names
  function renderAttendanceNames(
    attendanceRecords: AttendanceRecord[]
  ) {
    const presentRecords = attendanceRecords.filter(
      (record) => record.is_present
    );

    const absentRecords = attendanceRecords.filter(
      (record) => !record.is_present
    );

    return (
      <View style={styles.nameLists}>
        <View style={styles.nameListColumn}>
          <Text style={styles.presentHeading}>
            PRESENT MEMBERS ({presentRecords.length})
          </Text>

          {presentRecords.length > 0 ? (
            presentRecords.map((record) => (
              <Text
                key={record.id}
                style={styles.presentName}
              >
                • {record.member_name}
              </Text>
            ))
          ) : (
            <Text style={styles.noNames}>
              No members present.
            </Text>
          )}
        </View>

        <View style={styles.nameListColumn}>
          <Text style={styles.absentHeading}>
            ABSENT MEMBERS ({absentRecords.length})
          </Text>

          {absentRecords.length > 0 ? (
            absentRecords.map((record) => (
              <Text
                key={record.id}
                style={styles.absentName}
              >
                • {record.member_name}
              </Text>
            ))
          ) : (
            <Text style={styles.noNames}>
              No absent members.
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.header}>
          <Image src={logoUrl} style={styles.logo} />

          <Text style={styles.clubName}>
            BRAVE HEART YOUTH CLUB
          </Text>

          <Text style={styles.sinhalaTitle}>
            පැමිණීමේ වාර්තාව
          </Text>

          <Text style={styles.reportTitle}>
            {reportName}
          </Text>
        </View>

        <View style={styles.details}>
          <Text style={styles.detailText}>
            Report Period: {period}
          </Text>

          <Text style={styles.detailText}>
            Category:{" "}
            {filters.category === "all"
              ? "All Categories"
              : getCategoryLabel(filters.category)}
          </Text>

          <Text style={styles.detailText}>
            Generated Date: {new Date().toLocaleDateString("en-GB")}
          </Text>
        </View>

        {/* EVENT REPORT */}
        {reportType === "events" && (
          <View>
            {eventRows.length === 0 ? (
              <Text style={styles.empty}>
                No attendance records found.
              </Text>
            ) : (
              eventRows.map((row) => (
                <View key={row.event.id} wrap>
                  <Text style={styles.sectionTitle}>
                    {row.event.title}
                  </Text>

                  <View style={styles.table}>
                    <View style={styles.tableHeader}>
                      <Text style={[styles.headerCell, styles.dateColumn]}>
                        Date
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Total
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Present
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Absent
                      </Text>
                      <Text style={[styles.headerCell, styles.percentageColumn]}>
                        Rate
                      </Text>
                    </View>

                    <View style={styles.tableRow} wrap={false}>
                      <Text style={[styles.cell, styles.dateColumn]}>
                        {formatAttendanceDate(row.event.event_date)}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.total}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.present}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.absent}
                      </Text>
                      <Text style={[styles.cell, styles.percentageColumn]}>
                        {row.percentage}%
                      </Text>
                    </View>
                  </View>

                  <View style={styles.eventDetails}>
                    <Text style={styles.eventDetailsTitle}>
                      MEMBER ATTENDANCE DETAILS
                    </Text>

                    {renderAttendanceNames(row.records)}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* MEMBER REPORT */}
        {reportType === "members" && (
          <View>
            {memberRows.length === 0 ? (
              <Text style={styles.empty}>
                No member attendance records found.
              </Text>
            ) : (
              memberRows.map((row) => (
                <View key={row.memberId} wrap>
                  <View style={styles.table}>
                    <View style={styles.tableHeader}>
                      <Text style={[styles.headerCell, styles.nameColumn]}>
                        Member Name
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Events
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Present
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Absent
                      </Text>
                      <Text style={[styles.headerCell, styles.percentageColumn]}>
                        Rate
                      </Text>
                    </View>

                    <View style={styles.tableRow} wrap={false}>
                      <Text style={[styles.cell, styles.nameColumn]}>
                        {row.memberName}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.total}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.present}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.absent}
                      </Text>
                      <Text style={[styles.cell, styles.percentageColumn]}>
                        {row.percentage}%
                      </Text>
                    </View>
                  </View>

                  <View style={styles.memberDetail}>
                    <Text style={styles.eventDetailsTitle}>
                      EVENT ATTENDANCE HISTORY
                    </Text>

                    {row.records.map((detail, index) => (
                      <View
                        key={`${detail.record.id}-${index}`}
                        style={styles.memberDetailRow}
                        wrap={false}
                      >
                        <View style={{ width: "65%" }}>
                          <Text style={styles.memberEventName}>
                            {detail.eventTitle}
                          </Text>
                          <Text
                            style={{
                              fontSize: 7,
                              color: "#888888",
                              marginTop: 3,
                            }}
                          >
                            {formatAttendanceDate(detail.eventDate)}
                          </Text>
                        </View>

                        <Text
                          style={
                            detail.record.is_present
                              ? styles.statusPresent
                              : styles.statusAbsent
                          }
                        >
                          {detail.record.is_present ? "PRESENT" : "ABSENT"}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* MONTHLY SUMMARY */}
        {reportType === "summary" && (
          <View>
            {monthRows.length === 0 ? (
              <Text style={styles.empty}>
                No monthly attendance records found.
              </Text>
            ) : (
              monthRows.map((row) => (
                <View key={row.month} wrap>
                  <Text style={styles.sectionTitle}>
                    {new Date(`${row.month}-01T00:00:00`).toLocaleDateString(
                      "en-GB",
                      {
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </Text>

                  <View style={styles.table}>
                    <View style={styles.tableHeader}>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Events
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Total
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Present
                      </Text>
                      <Text style={[styles.headerCell, styles.countColumn]}>
                        Absent
                      </Text>
                      <Text style={[styles.headerCell, styles.percentageColumn]}>
                        Rate
                      </Text>
                    </View>

                    <View style={styles.tableRow} wrap={false}>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.events}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.total}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.present}
                      </Text>
                      <Text style={[styles.cell, styles.countColumn]}>
                        {row.absent}
                      </Text>
                      <Text style={[styles.cell, styles.percentageColumn]}>
                        {row.percentage}%
                      </Text>
                    </View>
                  </View>

                  {row.records.map((detail, index) => (
                    <View
                      key={`${detail.record.id}-${index}`}
                      style={styles.memberDetailRow}
                      wrap={false}
                    >
                      <View style={{ width: "70%" }}>
                        <Text style={styles.memberEventName}>
                          {detail.record.member_name}
                        </Text>
                        <Text
                          style={{
                            fontSize: 7,
                            color: "#888888",
                            marginTop: 3,
                          }}
                        >
                          {detail.eventTitle} -{" "}
                          {formatAttendanceDate(detail.eventDate)}
                        </Text>
                      </View>

                      <Text
                        style={
                          detail.record.is_present
                            ? styles.statusPresent
                            : styles.statusAbsent
                        }
                      >
                        {detail.record.is_present ? "PRESENT" : "ABSENT"}
                      </Text>
                    </View>
                  ))}
                </View>
              ))
            )}
          </View>
        )}

        {/* OVERALL SUMMARY */}
        <View style={styles.summary} wrap={false}>
          <Text style={styles.summaryTitle}>
            ATTENDANCE SUMMARY
          </Text>

          <Text style={styles.summaryText}>
            Total Events: {filteredEvents.length}
          </Text>

          <Text style={styles.summaryText}>
            Total Attendance Records: {totalRecords}
          </Text>

          <Text style={styles.summaryText}>
            Present: {totalPresent}
          </Text>

          <Text style={styles.summaryText}>
            Absent: {totalAbsent}
          </Text>

          <Text style={styles.summaryText}>
            Overall Attendance: {overallPercentage}%
          </Text>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.tagline}>
            TOGETHER WE ARE STRONGER
          </Text>

          <Text style={styles.footerName}>
            Brave Heart Youth Club
          </Text>
        </View>
      </Page>
    </Document>
  );
}
