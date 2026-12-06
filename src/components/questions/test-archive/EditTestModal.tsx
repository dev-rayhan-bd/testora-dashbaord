"use client";

import { examTypeToCategory } from "@/lib/test-archive-data";
import { durationToInput, formatDuration, parseDurationInput } from "@/lib/test-duration";
import {
  getErrorMessage,
  useUpdateTestMutation,
  type TestArchiveItem,
  type UpdateTestBody,
} from "@/store/apis";
import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import DurationMinutesField from "./DurationMinutesField";

const inputClass =
  "w-full rounded-md border border-[#dce7f2] bg-[#f8fbff] px-3 py-2 text-sm text-[#3f5f7a] outline-none placeholder:text-[#9ab0c3] focus:border-[#2f86d8] focus:ring-1 focus:ring-[#2f86d8]/20";

const STATUS_OPTIONS = ["draft", "published", "hidden"];
const ACCESS_OPTIONS = ["free", "premium"];

function label(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}


type Props = {
  /** Mount this modal with `key={test._id}` so the form re-initialises from the latest cache. */
  test: TestArchiveItem;
  onClose: () => void;
};

export default function EditTestModal({ test, onClose }: Props) {
  const [updateTest, { isLoading }] = useUpdateTestMutation();
  const [title, setTitle] = useState(test.title);
  const [testCode, setTestCode] = useState(test.testCode ?? "");
  const [access, setAccess] = useState(test.access);
  const [status, setStatus] = useState(test.status);
  const [duration, setDuration] = useState(() => durationToInput(test.durationMinutes));

  const parsedDuration = parseDurationInput(duration);
  const trimmedTitle = title.trim();
  const trimmedCode = testCode.trim();
  const canSave =
    parsedDuration.ok && trimmedTitle.length > 0 && trimmedCode.length > 0 && !isLoading;

  // Keep unknown backend values selectable instead of silently changing them.
  const statusOptions = STATUS_OPTIONS.includes(test.status)
    ? STATUS_OPTIONS
    : [test.status, ...STATUS_OPTIONS];
  const accessOptions = ACCESS_OPTIONS.includes(test.access)
    ? ACCESS_OPTIONS
    : [test.access, ...ACCESS_OPTIONS];

  const handleSave = async () => {
    if (!canSave) return;

    // durationMinutes is always included (null clears it); other fields only when changed.
    const body: UpdateTestBody = { durationMinutes: parsedDuration.value };
    if (trimmedTitle !== test.title) body.title = trimmedTitle;
    if (trimmedCode !== test.testCode) body.testCode = trimmedCode;
    if (access !== test.access) body.access = access;
    if (status !== test.status) body.status = status;

    try {
      await updateTest({ testId: test._id, body }).unwrap();
      toast.success("Test updated successfully");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update test."));
    }
  };

  const subjectLabel =
    examTypeToCategory(test.examType) === "Entrance Exam"
      ? [test.facultyName, ...(test.departments ?? [])].filter(Boolean).join(" · ")
      : (test.subjectName ?? test.facultyName);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d4056]/30 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-[#dce7f2] bg-white">
        <div className="flex items-start justify-between border-b border-[#e6edf5] px-5 py-4">
          <div>
            <h3 className="text-xl font-semibold text-[#2f3f52]">Edit Test</h3>
            <p className="text-xs text-[#8ea1b4]">
              {examTypeToCategory(test.examType)} {test.year} ·{" "}
              {test.testType === "official" ? "Official" : "Additional"}
              {subjectLabel ? ` · ${subjectLabel}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#8ea1b5] hover:bg-[#f4f8fc]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          className="space-y-4 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave();
          }}
        >
          <div>
            <label htmlFor="edit-test-title" className="mb-1 block text-xs font-medium text-[#587189]">
              Test Title
            </label>
            <input
              id="edit-test-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="edit-test-code" className="mb-1 block text-xs font-medium text-[#587189]">
              Test Code
            </label>
            <input
              id="edit-test-code"
              value={testCode}
              onChange={(e) => setTestCode(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label htmlFor="edit-test-access" className="mb-1 block text-xs font-medium text-[#587189]">
                Access
              </label>
              <select
                id="edit-test-access"
                value={access}
                onChange={(e) => setAccess(e.target.value)}
                className={inputClass}
              >
                {accessOptions.map((option) => (
                  <option key={option} value={option}>
                    {label(option)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="edit-test-status" className="mb-1 block text-xs font-medium text-[#587189]">
                Status
              </label>
              <select
                id="edit-test-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={inputClass}
              >
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {label(option)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DurationMinutesField
            id="edit-test-duration"
            value={duration}
            onChange={setDuration}
            inputClassName={inputClass}
          />

          <div className="rounded-md border border-[#dce7f2] bg-[#f8fbff] px-3 py-2 text-xs text-[#5e768e]">
            Saved duration: <span className="font-medium">{formatDuration(test.durationMinutes)}</span>
            {" · "}
            {test.totalQuestions} questions
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#e6edf5] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 text-sm font-medium text-[#6f8194] hover:bg-[#f5f9fd]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="rounded-md bg-[#2f86d8] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
