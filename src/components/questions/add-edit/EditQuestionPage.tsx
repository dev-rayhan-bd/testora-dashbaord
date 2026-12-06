"use client";

import { imageFromServer, MB, willHaveImage, type ImageFieldState } from "@/lib/image-field";
import { cn } from "@/lib/utils";
import {
  getErrorMessage,
  useGetSingleQuestionQuery,
  useUpdateQuestionMutation,
  type QuestionOption,
  type SingleQuestionResponse,
  type UpdateQuestionOption,
} from "@/store/apis";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import ImageReplaceField from "../ImageReplaceField";

const OPTION_LABELS = ["A", "B", "C", "D"] as const;

const inputClass =
  "w-full rounded-md border border-[#dce7f2] bg-[#f8fbff] px-3 py-2 text-sm text-[#3f5f7a] outline-none placeholder:text-[#9ab0c3] focus:border-[#2f86d8] focus:ring-1 focus:ring-[#2f86d8]/20";

type OptionForm = { text: string; image: ImageFieldState };

type EditForm = {
  questionText: string;
  questionImage: ImageFieldState;
  options: OptionForm[];
  correctOptionIndex: number;
  explanation: string;
  explanationImage: ImageFieldState;
};

type QuestionSource = {
  questionText: string;
  questionImageUrl: string | null;
  options: QuestionOption[];
  explanation: string;
  explanationImageUrl?: string | null;
};

/** Build form state from a backend question: every image starts from the server URL. */
function formFromQuestion(question: QuestionSource, correctOptionIndex: number): EditForm {
  const options = OPTION_LABELS.map((_, index) => {
    const option = question.options?.[index];
    return { text: option?.text ?? "", image: imageFromServer(option?.imageUrl) };
  });

  return {
    questionText: question.questionText ?? "",
    questionImage: imageFromServer(question.questionImageUrl),
    options,
    correctOptionIndex,
    explanation: question.explanation ?? "",
    explanationImage: imageFromServer(question.explanationImageUrl),
  };
}

function optionPayload(option: OptionForm): UpdateQuestionOption {
  if (option.image.file) return { text: option.text }; // new file sent as option_x_image
  if (option.image.remove) return { text: option.text, imageUrl: null };
  return option.image.serverUrl
    ? { text: option.text, imageUrl: option.image.serverUrl }
    : { text: option.text };
}

function EditQuestionForm({
  questionId,
  question,
}: {
  questionId: string;
  question: SingleQuestionResponse;
}) {
  const [updateQuestion, { isLoading }] = useUpdateQuestionMutation();
  const [form, setForm] = useState<EditForm>(() =>
    formFromQuestion(question, question.correctOptionIndex)
  );

  const updateOption = (index: number, patch: Partial<OptionForm>) =>
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((option, i) => (i === index ? { ...option, ...patch } : option)),
    }));

  const invalidOption = form.options.findIndex(
    (option) => !option.text.trim() && !willHaveImage(option.image)
  );
  const missingQuestion = !form.questionText.trim() && !willHaveImage(form.questionImage);
  const canSave = !isLoading && invalidOption === -1 && !missingQuestion;

  const handleSave = async () => {
    if (!canSave) return;
    try {
      const response = await updateQuestion({
        questionId,
        questionText: form.questionText,
        explanation: form.explanation,
        correctOptionIndex: form.correctOptionIndex,
        options: form.options.map(optionPayload),
        questionImage: form.questionImage.file,
        removeQuestionImage: form.questionImage.remove && !!form.questionImage.serverUrl,
        explanationImage: form.explanationImage.file,
        removeExplanationImage: form.explanationImage.remove && !!form.explanationImage.serverUrl,
        optionImages: form.options.map((option) => option.image.file),
      }).unwrap();

      // Reset from the backend's copy: new image URLs (or null when removed) replace the
      // pending files, so their local preview URLs are revoked and nothing stale remains.
      if (response.data) {
        setForm(
          formFromQuestion(
            response.data,
            response.data.correctOptionIndex ?? form.correctOptionIndex
          )
        );
      }
      toast.success(response.message || "Question updated successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update question."));
    }
  };

  const classification = [
    question.examType,
    question.year,
    question.subjectName,
    question.facultyName,
    ...(question.departments ?? []),
  ].filter(Boolean);

  return (
    <div className="space-y-3">
      <section className="rounded-lg border border-[#dce7f2] bg-white p-4">
        <h3 className="mb-1 text-sm font-semibold text-[#3f5f7a]">Classification</h3>
        <p className="text-xs text-[#7e95ab]">{classification.join(" · ") || "—"}</p>
        <p className="mt-1 text-[11px] text-[#90a3b6]">
          Status: {question.status} · Access: {question.access} · Difficulty:{" "}
          {question.difficultyLevel}
          {question.passage ? ` · Passage: ${question.passage}` : ""}
        </p>
      </section>

      <section className="space-y-4 rounded-lg border border-[#dce7f2] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#3f5f7a]">Question Content</h3>
        <div>
          <label htmlFor="question-text" className="mb-1 block text-xs font-medium text-[#587189]">
            Question Text
          </label>
          <textarea
            id="question-text"
            rows={4}
            value={form.questionText}
            onChange={(e) => setForm((prev) => ({ ...prev, questionText: e.target.value }))}
            className={cn(inputClass, "resize-none")}
          />
          {missingQuestion && (
            <p className="mt-1 text-[11px] text-[#db6f6f]">Add question text or an image.</p>
          )}
        </div>
        <ImageReplaceField
          label="Question Image (optional)"
          value={form.questionImage}
          onChange={(questionImage) => setForm((prev) => ({ ...prev, questionImage }))}
          maxBytes={5 * MB}
          disabled={isLoading}
        />
      </section>

      <section className="rounded-lg border border-[#dce7f2] bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-[#3f5f7a]">Answer Options</h3>
        <div className="space-y-2.5">
          {form.options.map((option, index) => {
            const isCorrect = form.correctOptionIndex === index;
            return (
              <div
                key={OPTION_LABELS[index]}
                className={cn(
                  "rounded-md border p-3",
                  isCorrect ? "border-[#b9e3ca] bg-[#f0fbf4]" : "border-[#dce7f2] bg-white"
                )}
              >
                <div className="mb-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, correctOptionIndex: index }))}
                    title={`Mark option ${OPTION_LABELS[index]} as correct`}
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                      isCorrect
                        ? "bg-[#3ea666] text-white"
                        : "border border-[#dce7f2] bg-[#f3f7fb] text-[#5e768e]"
                    )}
                  >
                    {OPTION_LABELS[index]}
                  </button>
                  <input
                    value={option.text}
                    onChange={(e) => updateOption(index, { text: e.target.value })}
                    placeholder={`Option ${OPTION_LABELS[index]} text...`}
                    className={inputClass}
                  />
                  {isCorrect && (
                    <span className="shrink-0 rounded-sm border border-[#b9e3ca] bg-[#e9f8ef] px-1.5 py-0.5 text-[10px] font-semibold text-[#3ea666]">
                      CORRECT
                    </span>
                  )}
                </div>
                <ImageReplaceField
                  label={`Option ${OPTION_LABELS[index]} Image (optional)`}
                  value={option.image}
                  onChange={(image) => updateOption(index, { image })}
                  maxBytes={2 * MB}
                  compact
                  disabled={isLoading}
                />
                {invalidOption === index && (
                  <p className="mt-1 text-[11px] text-[#db6f6f]">
                    Each option needs text or an image.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-[#dce7f2] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#3f5f7a]">Explanation</h3>
        <textarea
          rows={4}
          value={form.explanation}
          onChange={(e) => setForm((prev) => ({ ...prev, explanation: e.target.value }))}
          placeholder="Explain the correct answer..."
          className={cn(inputClass, "resize-none")}
        />
        <ImageReplaceField
          label="Explanation Image (optional)"
          value={form.explanationImage}
          onChange={(explanationImage) => setForm((prev) => ({ ...prev, explanationImage }))}
          maxBytes={5 * MB}
          disabled={isLoading}
        />
      </section>

      <section className="flex items-center justify-end gap-2 rounded-lg border border-[#dce7f2] bg-white p-3">
        <Link
          href="/questions/question-bank"
          className="rounded-md border border-[#dce7f2] bg-white px-3 py-2 text-xs font-medium text-[#5e768e] hover:bg-[#f8fbff]"
        >
          Back
        </Link>
        <button
          type="button"
          disabled={!canSave}
          onClick={() => void handleSave()}
          className="rounded-md bg-[#2f86d8] px-3 py-2 text-xs font-medium text-white hover:bg-[#2a78c6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Saving..." : "Save Changes"}
        </button>
      </section>
    </div>
  );
}

export default function EditQuestionPage({ questionId }: { questionId: string }) {
  const { data, isLoading, isError, error } = useGetSingleQuestionQuery(questionId);
  const question = data?.data;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Link
          href="/questions/question-bank"
          aria-label="Back to Question Bank"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#dce7f2] bg-white text-[#7f95aa] hover:bg-[#f8fbff]"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <div>
          <h2 className="text-base font-semibold text-[#3f5f7a]">Edit Question</h2>
          <p className="text-sm text-[#7e95ab]">{question?.questionId ?? questionId}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-lg border border-[#dce7f2] bg-white" />
      ) : isError || !question ? (
        <div className="rounded-lg border border-[#f4d7d7] bg-[#fdf3f3] p-4 text-sm text-[#c05050]">
          {getErrorMessage(error, "Unable to load question.")}
        </div>
      ) : (
        <EditQuestionForm key={questionId} questionId={questionId} question={question} />
      )}
    </div>
  );
}
