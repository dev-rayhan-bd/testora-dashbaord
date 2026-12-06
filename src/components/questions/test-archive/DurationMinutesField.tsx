import { DURATION_HELPER_TEXT, parseDurationInput, sanitizeDurationInput } from "@/lib/test-duration";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  inputClassName?: string;
  id?: string;
};

export default function DurationMinutesField({
  value,
  onChange,
  inputClassName,
  id = "duration-minutes",
}: Props) {
  const parsed = parseDurationInput(value);
  const error = parsed.ok ? null : parsed.error;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-[#587189]">
        Exam Duration (minutes)
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(sanitizeDurationInput(e.target.value))}
        aria-invalid={!!error}
        aria-describedby={`${id}-help`}
        className={cn(inputClassName, error && "border-[#db6f6f] focus:border-[#db6f6f]")}
        placeholder="e.g. 120"
      />
      <p
        id={`${id}-help`}
        className={cn("mt-1 text-[11px]", error ? "text-[#db6f6f]" : "text-[#90a3b6]")}
      >
        {error ?? DURATION_HELPER_TEXT}
      </p>
    </div>
  );
}
