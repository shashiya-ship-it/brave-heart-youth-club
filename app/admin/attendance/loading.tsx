
import { Loader2 } from "lucide-react";

export default function AttendanceLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#080808]">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A441]/20 bg-[#D9A441]/10">
          <Loader2
            size={32}
            className="animate-spin text-[#D9A441]"
          />
        </div>

        <div className="text-center">
          <h2 className="text-lg font-bold text-white">
            Loading Attendance
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Please wait while we load attendance records...
          </p>
        </div>
      </div>
    </div>
  );
}
