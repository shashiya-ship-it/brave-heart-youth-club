
export type ReportLanguage = "si" | "en";

export type ReportStatus = "draft" | "completed" | "archived";

export type ReportType =
  | "annual"
  | "monthly"
  | "financial"
  | "event"
  | "membership"
  | "leadership"
  | "monthly_meeting"
  | "membership_application";

export type ReportFieldType =
  | "text"
  | "textarea"
  | "number"
  | "date";

export type ReportField = {
  name: string;
  label: string;
  labelSi: string;
  type: ReportFieldType;
  placeholder?: string;
  placeholderSi?: string;
  required?: boolean;
  rows?: number;
};

export type ReportTemplate = {
  id: ReportType;
  title: string;
  titleSi: string;
  description: string;
  descriptionSi: string;
  icon: string;
  fields: ReportField[];
};

export type ReportData = {
  id?: string;
  templateId: ReportType;
  clubName: string;
  title: string;
  period: string;
  language: ReportLanguage;
  preparedBy: string;
  status: ReportStatus;
  values: Record<string, string>;
  createdAt?: string;
  updatedAt?: string;
};

export type SavedReport = {
  id: string;
  title: string;
  report_type: ReportType;
  template_id?: ReportType;
  template_data?: Record<string, string> | null;
  club_name: string;
  reporting_period: string | null;
  language: ReportLanguage;
  prepared_by: string | null;
  highlights: string | null;
  opening_members: number | null;
  new_members: number | null;
  closing_members: number | null;
  total_income: number | null;
  total_expenses: number | null;
  net_balance: number | null;
  achievements: string | null;
  challenges: string | null;
  goals: string | null;
  acknowledgements: string | null;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
};
