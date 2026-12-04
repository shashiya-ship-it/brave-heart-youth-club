
"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Users,
  BriefcaseBusiness,
  Handshake,
  LayoutGrid,
  UserRound,
} from "lucide-react";

import { useAttendance } from "./hooks/useAttendance";

import AttendanceHeader from "./components/AttendanceHeader";
import AttendanceStats from "./components/AttendanceStats";
import AttendanceEventForm from "./components/AttendanceEventForm";
import AttendanceMemberList from "./components/AttendanceMemberList";
import MemberAttendanceTab from "./components/MemberAttendanceTab";

import {
  getOverallAttendanceStats,
  getCategoryLabel,
  formatAttendanceDate,
} from "./lib/attendanceHelpers";

import type { AttendanceCategory } from "./lib/attendanceTypes";

const CATEGORY_ITEMS: {
  id: AttendanceCategory;
  title: string;
  description: string;
  icon: typeof CalendarDays;
}[] = [
  {
    id: "monthly_meeting",
    title: "Monthly Committee Meeting",
    description: "මාසික සමිති රැස්වීම්",
    icon: CalendarDays,
  },
  {
    id: "community_work",
    title: "Community Work",
    description: "ශ්‍රමදාන සහ පොදු වැඩ",
    icon: Handshake,
  },
  {
    id: "other",
    title: "Other Activities",
    description: "වෙනත් ක්‍රියාකාරකම්",
    icon: BriefcaseBusiness,
  },
];

type AttendanceTab = "overview" | "members";

export default function AttendancePage() {
  const {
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
  } = useAttendance();

  const [activeTab, setActiveTab] =
    useState<AttendanceTab>("overview");

  const [selectedCategory, setSelectedCategory] =
    useState<AttendanceCategory | null>(null);

  const [selectedEventId, setSelectedEventId] =
    useState<string | null>(null);

  const [showEventForm, setShowEventForm] = useState(false);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const categoryEvents = useMemo(
    () =>
      selectedCategory
        ? events.filter((event) => event.category === selectedCategory)
        : [],
    [events, selectedCategory]
  );

  const stats = useMemo(
    () => getOverallAttendanceStats(events, records),
    [events, records]
  );

  const selectedEventRecords = useMemo(
    () =>
      selectedEvent
        ? records.filter((record) => record.event_id === selectedEvent.id)
        : [],
    [records, selectedEvent]
  );

  const selectedPresent = selectedEventRecords.filter(
    (record) => record.is_present
  ).length;

  const selectedAbsent =
    selectedEventRecords.length - selectedPresent;

  async function handleCreateEvent(
    form: Parameters<typeof createEvent>[0]
  ) {
    const result = await createEvent(form);

    if (result.success) {
      setShowEventForm(false);
      setSelectedCategory(form.category);

      if (result.eventId) {
        setSelectedEventId(result.eventId);
      }
    }

    return result;
  }

  async function handleDeleteEvent(eventId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event? All attendance records belonging to this event will also be deleted."
    );

    if (!confirmed) return;

    const result = await deleteEvent(eventId);

    if (result.success) {
      if (selectedEventId === eventId) {
        setSelectedEventId(null);
      }
    } else {
      window.alert(
        result.error || "Unable to delete attendance event."
      );
    }
  }

  async function handleDownloadEventPDF(eventId: string) {
    try {
      const event = events.find((item) => item.id === eventId);

      if (!event) {
        window.alert("Attendance event not found.");
        return;
      }

      const eventRecords = records.filter(
        (record) => record.event_id === eventId
      );

      const [{ pdf }, { default: AttendanceReportPDF }] =
        await Promise.all([
          import("@react-pdf/renderer"),
          import("./components/AttendanceReportPDF"),
        ]);

      const pdfDocument = (
        <AttendanceReportPDF
          events={[event]}
          records={eventRecords}
          filters={{
            startDate: "",
            endDate: "",
            category: event.category,
            memberId: "all",
            reportType: "events",
          }}
          logoUrl="/club-logo.png"
        />
      );

      const blob = await pdf(pdfDocument).toBlob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `brave-heart-${event.title.replace(
        /[^a-z0-9]/gi,
        "-"
      )}-attendance.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err) {
      console.error("Event PDF export error:", err);

      window.alert(
        err instanceof Error
          ? `PDF download failed: ${err.message}`
          : "Unable to generate event PDF."
      );
    }
  }

  function goBackToEvents() {
    setSelectedEventId(null);
  }

  function goBackToCategories() {
    setSelectedEventId(null);
    setSelectedCategory(null);
    setShowEventForm(false);
  }

  function openOverview() {
    setActiveTab("overview");
    goBackToCategories();
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#080808] p-4 text-[#F5F1E8] sm:p-6 lg:p-8">
      <AttendanceHeader
        onRefresh={loadAttendance}
        onNewEvent={() => {
          if (activeTab !== "overview" || !selectedCategory) {
            window.alert("Please select an attendance category first.");
            return;
          }

          setShowEventForm(true);
        }}
        loading={loading}
      />

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div>
            <p className="text-sm font-semibold text-red-400">
              Attendance Error
            </p>
            <p className="mt-1 text-sm text-red-300/80">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* MAIN TABS */}
      {!loading && (
        <div className="flex flex-wrap gap-2 rounded-xl border border-white/10 bg-[#111111] p-2">
          <button
            type="button"
            onClick={openOverview}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
              activeTab === "overview"
                ? "bg-[#D9A441] text-black"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <LayoutGrid size={17} />
            Attendance Overview
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("members");
              setSelectedCategory(null);
              setSelectedEventId(null);
              setShowEventForm(false);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
              activeTab === "members"
                ? "bg-[#D9A441] text-black"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <UserRound size={17} />
            Member Attendance
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-[#111111]">
          <Loader2
            size={35}
            className="animate-spin text-[#D9A441]"
          />

          <p className="text-sm text-gray-400">
            Loading attendance information...
          </p>
        </div>
      ) : (
        <>
          {/* MEMBER ATTENDANCE TAB */}
          {activeTab === "members" && (
            <MemberAttendanceTab
              members={members}
              events={events}
              records={records}
            />
          )}

          {/* ATTENDANCE OVERVIEW TAB */}
          {activeTab === "overview" && (
            <>
              {/* OVERVIEW */}
              {!selectedCategory && (
                <>
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <LayoutGrid
                        size={19}
                        className="text-[#D9A441]"
                      />

                      <h2 className="text-lg font-bold text-white">
                        Attendance Overview
                      </h2>
                    </div>

                    <p className="text-sm text-gray-500">
                      View overall attendance statistics or select a category.
                    </p>
                  </div>

                  <AttendanceStats stats={stats} />

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {CATEGORY_ITEMS.map((category) => {
                      const Icon = category.icon;

                      const count = events.filter(
                        (event) => event.category === category.id
                      ).length;

                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() =>
                            setSelectedCategory(category.id)
                          }
                          className="group rounded-2xl border border-white/10 bg-[#111111] p-5 text-left transition hover:border-[#D9A441]/50 hover:bg-[#151515]"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/10 text-[#D9A441]">
                              <Icon size={23} />
                            </div>

                            <ChevronRight
                              size={20}
                              className="text-gray-600 transition group-hover:translate-x-1 group-hover:text-[#D9A441]"
                            />
                          </div>

                          <h3 className="mt-5 font-bold text-white">
                            {category.title}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {category.description}
                          </p>

                          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                            <span className="text-xs text-gray-500">
                              Available Events
                            </span>

                            <span className="rounded-full bg-[#D9A441]/10 px-3 py-1 text-sm font-bold text-[#D9A441]">
                              {count}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* CATEGORY EVENT LIST */}
              {selectedCategory && !selectedEvent && (
                <>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={goBackToCategories}
                        className="mb-3 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
                      >
                        <ArrowLeft size={16} />
                        Back to Categories
                      </button>

                      <h2 className="text-xl font-bold text-white">
                        {getCategoryLabel(selectedCategory)}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        Select an event to manage its attendance.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setShowEventForm((value) => !value)
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd59]"
                    >
                      <Plus size={18} />
                      Create Attendance Event
                    </button>
                  </div>

                  {showEventForm && (
                    <AttendanceEventForm
                      onSubmit={handleCreateEvent}
                      onCancel={() => setShowEventForm(false)}
                      saving={saving}
                    />
                  )}

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111111] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#D9A441]/10 text-[#D9A441]">
                        <CalendarDays size={20} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-white">
                          Category Events
                        </p>

                        <p className="text-xs text-gray-500">
                          Events in this category
                        </p>
                      </div>
                    </div>

                    <span className="text-xl font-bold text-[#D9A441]">
                      {categoryEvents.length}
                    </span>
                  </div>

                  {categoryEvents.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/15 bg-[#111111] px-5 py-14 text-center">
                      <ClipboardList
                        size={36}
                        className="mx-auto mb-3 text-gray-600"
                      />

                      <h3 className="font-semibold text-white">
                        No Events Found
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        Create your first event in this category.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {categoryEvents.map((event) => {
                        const eventRecords = records.filter(
                          (record) => record.event_id === event.id
                        );

                        const present = eventRecords.filter(
                          (record) => record.is_present
                        ).length;

                        const absent = eventRecords.length - present;

                        return (
                          <div
                            key={event.id}
                            className="rounded-2xl border border-white/10 bg-[#111111] p-5 transition hover:border-[#D9A441]/40"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3 className="break-words text-lg font-bold text-white">
                                  {event.title}
                                </h3>

                                <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                  <CalendarDays
                                    size={14}
                                    className="text-[#D9A441]"
                                  />
                                  {formatAttendanceDate(event.event_date)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteEvent(event.id)
                                }
                                title="Delete event"
                                className="rounded-lg p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>

                            <div className="mt-5 grid grid-cols-3 gap-2">
                              <div className="rounded-lg bg-white/5 p-3">
                                <p className="text-xs text-gray-500">
                                  Total
                                </p>
                                <p className="mt-1 text-lg font-bold text-white">
                                  {eventRecords.length}
                                </p>
                              </div>

                              <div className="rounded-lg bg-green-500/10 p-3">
                                <p className="text-xs text-green-400">
                                  Present
                                </p>
                                <p className="mt-1 text-lg font-bold text-green-400">
                                  {present}
                                </p>
                              </div>

                              <div className="rounded-lg bg-red-500/10 p-3">
                                <p className="text-xs text-red-400">
                                  Absent
                                </p>
                                <p className="mt-1 text-lg font-bold text-red-400">
                                  {absent}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setSelectedEventId(event.id)
                              }
                              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/10 px-4 py-3 text-sm font-bold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
                            >
                              View Event
                              <ChevronRight size={17} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* SELECTED EVENT DETAILS */}
              {selectedCategory && selectedEvent && (
                <>
                  <div>
                    <button
                      type="button"
                      onClick={goBackToEvents}
                      className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
                    >
                      <ArrowLeft size={16} />
                      Back to Events
                    </button>

                    <div className="rounded-2xl border border-[#D9A441]/25 bg-gradient-to-br from-[#17140d] to-[#111111] p-5 sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A441]">
                            Selected Attendance Event
                          </p>

                          <h2 className="mt-2 break-words text-2xl font-bold text-white">
                            {selectedEvent.title}
                          </h2>

                          <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                            <CalendarDays size={15} />
                            {formatAttendanceDate(selectedEvent.event_date)}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {getCategoryLabel(selectedEvent.category)}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadEventPDF(selectedEvent.id)
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-4 py-3 text-sm font-bold text-black transition hover:bg-[#edbd59]"
                          >
                            <FileText size={17} />
                            Download Event PDF
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteEvent(selectedEvent.id)
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                          >
                            <Trash2 size={16} />
                            Delete Event
                          </button>
                        </div>
                      </div>

                      <div className="mt-6 grid grid-cols-3 gap-3">
                        <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                          <Users size={17} className="text-gray-400" />
                          <p className="mt-2 text-xs text-gray-500">
                            Total
                          </p>
                          <p className="text-xl font-bold text-white">
                            {selectedEventRecords.length}
                          </p>
                        </div>

                        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-3">
                          <CheckCircle2
                            size={17}
                            className="text-green-400"
                          />
                          <p className="mt-2 text-xs text-gray-500">
                            Present
                          </p>
                          <p className="text-xl font-bold text-green-400">
                            {selectedPresent}
                          </p>
                        </div>

                        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                          <Users size={17} className="text-red-400" />
                          <p className="mt-2 text-xs text-gray-500">
                            Absent
                          </p>
                          <p className="text-xl font-bold text-red-400">
                            {selectedAbsent}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <ClipboardList
                        size={20}
                        className="text-[#D9A441]"
                      />

                      <div>
                        <h3 className="font-bold text-white">
                          Attendance Register
                        </h3>

                        <p className="text-xs text-gray-500">
                          Mark and update attendance for this event.
                        </p>
                      </div>
                    </div>

                    <AttendanceMemberList
                      event={selectedEvent}
                      records={records}
                      onSave={saveAttendance}
                      saving={saving}
                    />
                  </div>
                </>
              )}
            </>
          )}

          {/* FOOTER */}
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5 text-center">
            <ClipboardList
              size={24}
              className="mx-auto mb-3 text-[#D9A441]"
            />

            <p className="text-sm font-bold text-[#D9A441]">
              BRAVE HEART YOUTH CLUB
            </p>

            <p className="mt-2 text-xs tracking-wider text-gray-500">
              TOGETHER WE ARE STRONGER
            </p>
          </div>
        </>
      )}
    </div>
  );
}
