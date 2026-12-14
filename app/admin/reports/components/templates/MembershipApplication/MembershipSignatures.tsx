
export default function MembershipSignatures() {
  const signatures = [
    "අයදුම්කරුගේ අත්සන",
    "ලේකම්ගේ අත්සන",
    "සභාපතිගේ අත්සන",
  ];

  return (
    <section className="mt-12 border-t border-gray-300 pt-6">
      <div className="grid grid-cols-3 gap-4 text-center">
        {signatures.map((signature) => (
          <div key={signature} className="flex flex-col items-center">
            <div className="mb-3 h-10 w-full border-b border-black" />

            <p className="text-xs font-bold leading-6 sm:text-sm">
              {signature}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
