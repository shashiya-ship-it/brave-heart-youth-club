
export default function MembershipConditions() {
  const conditions = [
    "සාමාජිකත්වය ලබා ගැනීම සඳහා වයස අවුරුදු 15 ත් 29 ත් අතර විය යුතුය.",
    "සෑම මසකම පවත්වනු ලබන මාසික රැස්වීම සඳහා අනිවාර්යයෙන් සහභාගී විය යුතුය.",
    "මාසික සාමාජික ගාස්තුව වන රු. 50/= නියමිත දිනට පෙර ගෙවිය යුතුය.",
    "සමාජය මගින් සංවිධානය කරනු ලබන සියලුම සමාජ සේවය හා සංවර්ධන කටයුතු සඳහා සක්‍රීයව දායක විය යුතුය.",
  ];

  return (
    <section className="mb-7">
      <h3 className="mb-4 border-b-2 border-black pb-2 text-base font-bold">
        සාමාජිකත්ව කොන්දේසි
      </h3>

      <div className="space-y-3 text-sm leading-7">
        {conditions.map((condition, index) => (
          <p key={index} className="flex gap-3">
            <span className="shrink-0 font-semibold">
              {String(index + 1).padStart(2, "0")}.
            </span>

            <span>{condition}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
