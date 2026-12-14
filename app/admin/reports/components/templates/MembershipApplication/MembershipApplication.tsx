
"use client";

import MembershipFields from "./MembershipFields";
import MembershipConditions from "./MembershipConditions";
import MembershipDeclaration from "./MembershipDeclaration";
import MembershipSignatures from "./MembershipSignatures";

export type MembershipData = {
  fullName: string;
  address: string;
  nic: string;
  dateOfBirth: string;
  phone: string;
  occupation: string;
  applicationDate: string;
};

type Props = {
  data: MembershipData;
  onChange: (data: MembershipData) => void;
};

export default function MembershipApplication({
  data,
  onChange,
}: Props) {
  const updateField = (
    field: keyof MembershipData,
    value: string
  ) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  return (
    <article className="membership-application mx-auto w-full max-w-[210mm] bg-white p-6 text-black shadow-xl sm:p-10">

      {/* Header */}
      <header className="mb-7 text-center">
        <h1 className="text-2xl font-black tracking-wide">
          BRAVE HEARTS YOUTH CLUB
        </h1>

        <h2 className="mt-3 text-xl font-bold">
          සාමාජිකත්ව අයදුම්පත්‍රය
        </h2>

        <div className="mx-auto mt-4 h-1 w-24 bg-[#D9A441]" />
      </header>

      {/* Personal Details */}
      <MembershipFields
        data={data}
        onChange={updateField}
      />

      {/* Membership Conditions */}
      <MembershipConditions />

      {/* Declaration */}
      <MembershipDeclaration />

      {/* Application Date */}
      <div className="mt-6 text-sm">
        <label className="font-bold">
          දිනය :
        </label>

        <input
          type="date"
          value={data.applicationDate}
          onChange={(event) =>
            updateField("applicationDate", event.target.value)
          }
          className="ml-3 border-b border-black px-2 py-1 outline-none"
        />
      </div>

      {/* Signatures */}
      <MembershipSignatures />

    </article>
  );
}
