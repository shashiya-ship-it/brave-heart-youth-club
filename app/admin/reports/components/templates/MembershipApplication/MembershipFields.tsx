
"use client";

import type { MembershipData } from "./MembershipApplication";

type Props = {
  data: MembershipData;
  onChange: (
    field: keyof MembershipData,
    value: string
  ) => void;
};

const fields = [
  {
    name: "fullName",
    label: "සම්පූර්ණ නම",
    type: "text",
    placeholder: "සම්පූර්ණ නම ඇතුළත් කරන්න",
  },
  {
    name: "address",
    label: "ස්ථිර ලිපිනය",
    type: "textarea",
    placeholder: "ස්ථිර ලිපිනය ඇතුළත් කරන්න",
  },
  {
    name: "nic",
    label: "ජාතික හැඳුනුම්පත් අංකය",
    type: "text",
    placeholder: "ජාතික හැඳුනුම්පත් අංකය",
  },
  {
    name: "dateOfBirth",
    label: "උපන් දිනය",
    type: "date",
    placeholder: "",
  },
  {
    name: "phone",
    label: "දුරකථන අංකය",
    type: "tel",
    placeholder: "දුරකථන අංකය",
  },
  {
    name: "occupation",
    label: "රැකියාව / අධ්‍යාපන තත්වය",
    type: "text",
    placeholder: "රැකියාව හෝ අධ්‍යාපන තත්වය",
  },
] as const;

export default function MembershipFields({
  data,
  onChange,
}: Props) {
  return (
    <section className="mb-7">
      <h3 className="mb-4 border-b-2 border-black pb-2 text-base font-bold">
        සාමාජිකයාගේ පෞද්ගලික තොරතුරු
      </h3>

      <div className="space-y-4">
        {fields.map((field, index) => (
          <div
            key={field.name}
            className="grid grid-cols-1 gap-2 sm:grid-cols-[190px_1fr] sm:items-start"
          >
            <label className="pt-2 text-sm font-semibold">
              {index + 1}. {field.label} :
            </label>

            {field.type === "textarea" ? (
              <textarea
                rows={2}
                value={data[field.name]}
                onChange={(event) =>
                  onChange(field.name, event.target.value)
                }
                placeholder={field.placeholder}
                className="w-full resize-none border-b border-gray-400 bg-transparent px-2 py-2 text-sm outline-none focus:border-black"
              />
            ) : (
              <input
                type={field.type}
                value={data[field.name]}
                onChange={(event) =>
                  onChange(field.name, event.target.value)
                }
                placeholder={field.placeholder}
                className="w-full border-b border-gray-400 bg-transparent px-2 py-2 text-sm outline-none focus:border-black"
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
