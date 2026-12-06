"use client";

import {
  useAddQuestionMutation,
  useGetMetaFiltersQuery,
  useGetPassagesQuery,
  useUpdateQuestionMutation,
  type QuestionListItem,
  type QuestionOption,
} from "@/store/apis";
import {
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRef, useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import MathRenderer from "@/components/common/MathRenderer";
import MathToolbar from "@/components/common/MathToolbar";

// Section 14.3 upload limits.
const MAX_QUESTION_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_EXPLANATION_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_OPTION_IMAGE_BYTES = 2 * 1024 * 1024;

interface Props {
  open: boolean;
  questionToEdit: QuestionListItem | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AddEditQuestionModal({
  open,
  questionToEdit,
  onClose,
  onSuccess,
}: Props) {
  if (!open) return null;

  return (
    <QuestionModalDialog
      key={questionToEdit?._id ?? "new"}
      questionToEdit={questionToEdit}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

function QuestionModalDialog({
  questionToEdit,
  onClose,
  onSuccess,
}: {
  questionToEdit: QuestionListItem | null;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const isEditing = !!questionToEdit;
  const { data: metaFilters } = useGetMetaFiltersQuery();
  const { data: passagesData } = useGetPassagesQuery();
  const [addQuestion, { isLoading: isAdding }] = useAddQuestionMutation();
  const [updateQuestion, { isLoading: isUpdating }] = useUpdateQuestionMutation();
  const isSubmitting = isAdding || isUpdating;

  const [draftQuestions, setDraftQuestions] = useState<any[]>([]);

  // Form State
  const [examType, setExamType] = useState<string>(() => (questionToEdit?.examType || "matura").toLowerCase());
  const [year, setYear] = useState<number>(() => questionToEdit?.year || new Date().getFullYear());
  const [order, setOrder] = useState<string>(() => {
    if (questionToEdit?.order !== undefined && questionToEdit?.order !== null) {
      return String(questionToEdit.order);
    }
    return "";
  });
  const [questionText, setQuestionText] = useState(() => questionToEdit?.questionText || "");
  const [options, setOptions] = useState<any[]>(() => {
    if (questionToEdit?.options && questionToEdit.options.length > 0) {
      return questionToEdit.options.map((opt: any) => ({ text: opt.text, imageUrl: opt.imageUrl }));
    }
    return [{ text: "" }, { text: "" }, { text: "" }, { text: "" }];
  });
  const [correctOptionIndex, setCorrectOptionIndex] = useState<number>(() => questionToEdit?.correctOptionIndex ?? 0);
  const [access, setAccess] = useState<string>(() => questionToEdit?.access || "free");
  const [difficultyLevel, setDifficultyLevel] = useState<string>(() => questionToEdit?.difficultyLevel || "medium");
  const [status, setStatus] = useState<string>(() => questionToEdit?.status || "published");
  const [isMandatory, setIsMandatory] = useState<boolean>(() => questionToEdit?.isMandatory ?? false);
  const [subject, setSubject] = useState<string>(() => {
    if (!questionToEdit) return "";
    const subj = (questionToEdit as unknown as { subject?: string | { _id?: string } })?.subject;
    return typeof subj === "object" ? subj?._id || "" : subj || "";
  });
  const [faculty, setFaculty] = useState<string>(() => {
    if (!questionToEdit) return "";
    const fac = (questionToEdit as unknown as { faculty?: string | { _id?: string } })?.faculty;
    return typeof fac === "object" ? fac?._id || "" : fac || "";
  });
  const [departments, setDepartments] = useState<string[]>(() => {
    if (!questionToEdit) return [];
    const depts = (questionToEdit as unknown as { departments?: Array<string | { _id: string }> })?.departments;
    if (!depts) return [];
    return depts.map((d) => (typeof d === "object" ? d._id : d));
  });
  const [passage, setPassage] = useState<string>(() => {
    if (!questionToEdit) return "";
    const pass = (questionToEdit as unknown as { passage?: string | { _id?: string } })?.passage;
    return typeof pass === "object" ? pass?._id || "" : pass || "";
  });
  const [explanation, setExplanation] = useState(() => questionToEdit?.explanation || "");
  const [explanationImageFile, setExplanationImageFile] = useState<File | null>(null);
  const [explanationImagePreview, setExplanationImagePreview] = useState<string | null>(() => questionToEdit?.explanationImageUrl || null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(() => questionToEdit?.questionImageUrl || null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const explanationFileInputRef = useRef<HTMLInputElement>(null);
  const questionTextareaRef = useRef<HTMLTextAreaElement>(null);
  const explanationTextareaRef = useRef<HTMLTextAreaElement>(null);

  const insertIntoQuestionText = (snippet: string) => {
    const textarea = questionTextareaRef.current;
    if (!textarea) {
      setQuestionText((prev) => (prev ? prev + " " + snippet : snippet));
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = questionText.substring(start, end);

    let toInsert = snippet;
    let replaceStart = start;

    if (selected) {
      if (snippet === "$x^{2}$") {
        toInsert = `$${selected}^{2}$`;
      } else if (snippet === "$x_{1}$") {
        toInsert = `$${selected}_{1}$`;
      } else if (snippet === "$\\sqrt{x}$") {
        toInsert = `$\\sqrt{${selected}}$`;
      } else if (snippet === "$\\frac{a}{b}$") {
        toInsert = `$\\frac{${selected}}{b}$`;
      }
    } else if (start > 0) {
      // If user typed a letter right before clicking power/subscript (e.g. typed "a" then clicked x²)
      const charBefore = questionText[start - 1];
      if (/[a-zA-Z0-9]/.test(charBefore)) {
        if (snippet === "$x^{2}$") {
          replaceStart = start - 1;
          toInsert = `$${charBefore}^{2}$`;
        } else if (snippet === "$x_{1}$") {
          replaceStart = start - 1;
          toInsert = `$${charBefore}_{1}$`;
        } else if (snippet === "$^{\\circ}$") {
          replaceStart = start - 1;
          toInsert = `$${charBefore}^{\\circ}$`;
        }
      }
    }

    const nextVal = questionText.substring(0, replaceStart) + toInsert + questionText.substring(end);
    setQuestionText(nextVal);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(replaceStart + toInsert.length, replaceStart + toInsert.length);
    }, 0);
  };

  const insertIntoExplanation = (snippet: string) => {
    const textarea = explanationTextareaRef.current;
    if (!textarea) {
      setExplanation((prev) => (prev ? prev + " " + snippet : snippet));
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextVal = explanation.substring(0, start) + snippet + explanation.substring(end);
    setExplanation(nextVal);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const subjects = metaFilters?.data?.subjects ?? [];
  const faculties = metaFilters?.data?.faculties ?? [];
  const allDepartments = metaFilters?.data?.departments ?? [];
  const passages = passagesData?.data ?? [];

  useEffect(() => {
    if (isEditing && questionToEdit) {
      if (subjects.length > 0 && !subjects.some((s) => s._id === subject)) {
        let nameToMatch = questionToEdit.subjectName;
        if (!nameToMatch && questionToEdit.subject) {
          nameToMatch = typeof questionToEdit.subject === "string" ? questionToEdit.subject : (questionToEdit.subject as any).name || (questionToEdit.subject as any).nameInEnglish;
        }
        const found = subjects.find((s) => s.name === nameToMatch || (s as any).nameInEnglish === nameToMatch || s._id === questionToEdit.subject || s._id === (questionToEdit.subject as any)?._id);
        if (found) setSubject(found._id);
      }
      if (faculties.length > 0 && !faculties.some((f) => f._id === faculty)) {
        let nameToMatch = questionToEdit.facultyName;
        if (!nameToMatch && questionToEdit.faculty) {
          nameToMatch = typeof questionToEdit.faculty === "string" ? questionToEdit.faculty : (questionToEdit.faculty as any).name || (questionToEdit.faculty as any).nameInEnglish;
        }
        const found = faculties.find((f) => f.name === nameToMatch || (f as any).nameInEnglish === nameToMatch || f._id === questionToEdit.faculty || f._id === (questionToEdit.faculty as any)?._id);
        if (found) setFaculty(found._id);
      }
      if (passages.length > 0 && !passages.some((p) => p._id === passage)) {
        let codeToMatch = questionToEdit.passageCode;
        if (!codeToMatch && questionToEdit.passage) {
          codeToMatch = typeof questionToEdit.passage === "string" ? questionToEdit.passage : (questionToEdit.passage as any).passageCode;
        }
        const found = passages.find((p) => p.passageCode === codeToMatch || p._id === questionToEdit.passage || p._id === (questionToEdit.passage as any)?._id);
        if (found) setPassage(found._id);
      }
    }
  }, [isEditing, questionToEdit, subjects, faculties, passages, subject, faculty, passage]);

  // Filter subjects for current examType, but fallback to showing all if strict matching fails
  const availableSubjects = useMemo(() => {
    const matched = subjects.filter((s) => {
      if (s._id === subject) return true;
      if (!s.examType) return true;
      const sExam =
        typeof s.examType === "string"
          ? s.examType
          : (s.examType as any)?.name || (s.examType as any)?.slug || "";
      if (sExam.length === 24 && /^[0-9a-fA-F]{24}$/.test(sExam)) return true;
      return sExam.toLowerCase() === examType.toLowerCase();
    });

    return matched.length > 0 ? matched : subjects;
  }, [subjects, subject, examType]);

  // Filter departments for selected faculty
  const filteredDepartments = allDepartments.filter(
    (d) => (!faculty || d.faculty === faculty) || departments.includes(d._id)
  );

  const handleOptionChange = (index: number, text: string) => {
    setOptions((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], text };
      return next;
    });
  };

  const handleAddOption = () => {
    if (options.length < 4) {
      setOptions((prev) => [...prev, { text: "" }]);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, i) => i !== index));
      if (correctOptionIndex >= index && correctOptionIndex > 0) {
        setCorrectOptionIndex((prev) => Math.max(0, prev - 1));
      }
    }
  };

  const handleOptionImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      e.target.value = ""; // allow re-picking the same file
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file (PNG, JPG, WEBP)");
        return;
      }
      if (file.size > MAX_OPTION_IMAGE_BYTES) {
        toast.error(`Option ${String.fromCharCode(65 + index)} image exceeds 2MB`);
        return;
      }
      const preview = createPreview(file);
      setOptions((prev) => {
        const next = [...prev];
        if (next[index].imageUrl && next[index].imageUrl.startsWith("blob:")) {
          URL.revokeObjectURL(next[index].imageUrl);
        }
        next[index] = { ...next[index], imageFile: file, imageUrl: preview };
        return next;
      });
    }
  };

  const handleRemoveOptionImage = (index: number) => {
    setOptions((prev) => {
      const next = [...prev];
      if (next[index].imageUrl && next[index].imageUrl.startsWith("blob:")) {
        URL.revokeObjectURL(next[index].imageUrl);
      }
      next[index] = { ...next[index], imageFile: null, imageUrl: null };
      return next;
    });
  };

  const createdBlobsRef = useRef<Set<string>>(new Set());
  const createPreview = (file: File) => {
    const url = URL.createObjectURL(file);
    createdBlobsRef.current.add(url);
    return url;
  };

  /** Validate a picked image; returns false (with a toast) when it can't be used. */
  const acceptImage = (file: File, label: string, maxBytes: number) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, WEBP)");
      return false;
    }
    if (file.size > maxBytes) {
      toast.error(`${label} exceeds ${Math.round(maxBytes / (1024 * 1024))}MB`);
      return false;
    }
    return true;
  };

  // Swap the preview, revoking the previous local blob URL so no stale preview lingers.
  const replacePreview = (
    setter: React.Dispatch<React.SetStateAction<string | null>>,
    next: string | null
  ) =>
    setter((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return next;
    });

  const setQuestionImage = (file: File) => {
    if (!acceptImage(file, "Question image", MAX_QUESTION_IMAGE_BYTES)) return;
    setImageFile(file);
    replacePreview(setImagePreview, createPreview(file));
  };

  const setExplanationImage = (file: File) => {
    if (!acceptImage(file, "Explanation image", MAX_EXPLANATION_IMAGE_BYTES)) return;
    setExplanationImageFile(file);
    replacePreview(setExplanationImagePreview, createPreview(file));
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) setQuestionImage(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setQuestionImage(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    replacePreview(setImagePreview, null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleExplanationFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) setExplanationImage(file);
  };

  const handleExplanationFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setExplanationImage(file);
  };

  const handleRemoveExplanationImage = () => {
    setExplanationImageFile(null);
    replacePreview(setExplanationImagePreview, null);
    if (explanationFileInputRef.current) explanationFileInputRef.current.value = "";
  };

  // Revoke every local preview URL this modal created once it closes.
  useEffect(() => {
    const blobs = createdBlobsRef.current;
    return () => {
      blobs.forEach((url) => URL.revokeObjectURL(url));
      blobs.clear();
    };
  }, []);

  const validateForm = () => {
    if (!questionText.trim()) {
      toast.error("Please enter the question text");
      return false;
    }

    if (options.length < 2) {
      toast.error("Please provide at least 2 options");
      return false;
    }

    for (let i = 0; i < options.length; i++) {
      const o = options[i];
      if (!o.text.trim() && !o.imageUrl && !o.imageFile) {
        toast.error(`Option ${String.fromCharCode(65 + i)} must have either text or an image.`);
        return false;
      }
    }

    if (examType === "provime") {
      if (!faculty) {
        toast.error("Please select a faculty for entrance exam (provime)");
        return false;
      }
      if (departments.length === 0) {
        toast.error("Please select at least one department");
        return false;
      }
      if (!subject && availableSubjects.length > 0) {
        toast.error("Please select a subject for entrance exam (e.g. Biology, Chemistry)");
        return false;
      }
    } else {
      if (!subject && availableSubjects.length > 0) {
        toast.error("Please select a subject");
        return false;
      }
    }
    return true;
  };

  /**
   * Option payload (Section 14.3). New file → sent as option_x_image, imageUrl omitted.
   * Kept image → its stored URL. On edit, no image → imageUrl: null (removes a stored one).
   */
  const optionPayload = (o: { text: string; imageUrl?: string | null; imageFile?: File | null }) => {
    const text = o.text.trim();
    if (o.imageFile) return { text };
    if (o.imageUrl && !o.imageUrl.startsWith("blob:")) return { text, imageUrl: o.imageUrl };
    return isEditing ? { text, imageUrl: null } : { text };
  };

  const buildCurrentPayload = () => {
    const parsedOrder = order.trim() !== "" ? Number(order.trim()) : null;
    const finalOrder =
      parsedOrder !== null && !isNaN(parsedOrder)
        ? parsedOrder
        : isEditing
          ? null
          : undefined;

    const payload: any = {
      examType,
      year,
      ...(finalOrder !== undefined ? { order: finalOrder } : {}),
      questionText: questionText.trim(),
      options: options.map((o) => optionPayload(o)),
      correctOptionIndex,
      access,
      difficultyLevel,
      status,
      isMandatory,
      subject: subject || undefined,
      faculty: examType === "provime" ? faculty : undefined,
      departments: examType === "provime" ? departments : undefined,
      passage: passage || undefined,
      explanation: explanation.trim() || undefined,
      question_image: imageFile,
      explanation_image: explanationImageFile,
    };

    // Section 14.3: tell the backend to delete stored images the admin removed.
    if (isEditing && questionToEdit) {
      if (questionToEdit.questionImageUrl && !imageFile && !imagePreview) {
        payload.removeQuestionImage = true;
      }
      if (questionToEdit.explanationImageUrl && !explanationImageFile && !explanationImagePreview) {
        payload.removeExplanationImage = true;
      }
    }

    if (options[0]?.imageFile) payload.option_a_image = options[0].imageFile;
    if (options[1]?.imageFile) payload.option_b_image = options[1].imageFile;
    if (options[2]?.imageFile) payload.option_c_image = options[2].imageFile;
    if (options[3]?.imageFile) payload.option_d_image = options[3].imageFile;

    return payload;
  };

  const handleQueueQuestion = () => {
    if (!validateForm()) return;
    const payload = buildCurrentPayload();
    setDraftQuestions((prev) => [...prev, payload]);
    
    // Reset specific fields for next question
    setQuestionText("");
    setOptions([{ text: "" }, { text: "" }, { text: "" }, { text: "" }]);
    setCorrectOptionIndex(0);
    setExplanation("");
    setOrder("");
    handleRemoveImage();
    handleRemoveExplanationImage();
  };

  const handleSaveAll = async () => {
    // If the current form has text but wasn't queued, optionally queue it or throw error.
    // We'll queue it if valid.
    let finalDrafts = [...draftQuestions];
    if (questionText.trim()) {
      if (!validateForm()) return;
      finalDrafts.push(buildCurrentPayload());
    }

    if (finalDrafts.length === 0) {
      toast.error("Please add at least one question");
      return;
    }

    try {
      if (isEditing && questionToEdit) {
        // Editing a single question
        const payload = finalDrafts[0];
        await updateQuestion({
          questionId: questionToEdit._id,
          ...payload,
        }).unwrap();
        toast.success("Question updated successfully");
      } else {
        const imagesToUpload: File[] = [];
        const payloadQuestions = finalDrafts.map((draft) => {
          const draftPayload = { ...draft };
          if (draftPayload.question_image) {
            imagesToUpload.push(draftPayload.question_image);
            draftPayload.imageName = draftPayload.question_image.name;
            delete draftPayload.question_image;
          }
          return draftPayload;
        });

        // The global base payload pulled from the first draft
        // (which represents the global Classification Grid state)
        const basePayload = {
          examType: finalDrafts[0].examType,
          year: finalDrafts[0].year,
          access: finalDrafts[0].access,
          difficultyLevel: finalDrafts[0].difficultyLevel,
          status: finalDrafts[0].status,
          isMandatory: finalDrafts[0].isMandatory,
          subject: finalDrafts[0].subject,
          faculty: finalDrafts[0].faculty,
          departments: finalDrafts[0].departments,
          passage: finalDrafts[0].passage,
          ...(finalDrafts[0].order !== undefined ? { order: finalDrafts[0].order } : {}),
        };

        if (payloadQuestions.length === 1) {
          await addQuestion({
            ...basePayload,
            ...payloadQuestions[0],
            question_image: imagesToUpload.length > 0 ? imagesToUpload[0] : undefined,
          }).unwrap();
        } else {
          await addQuestion({
            ...basePayload,
            questions: payloadQuestions,
            question_image: imagesToUpload.length > 0 ? imagesToUpload : undefined,
          }).unwrap();
        }
        toast.success(finalDrafts.length === 1 ? "Question created successfully" : `${finalDrafts.length} Questions created successfully`);
      }
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to save question. Please verify all inputs.";
      toast.error(errorMsg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2d4056]/40 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#dce7f2] bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#e6edf5] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf4fe] text-[#2563eb]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2f4256]">
                {isEditing ? "Edit Question" : "Add New Question"}
              </h3>
              <p className="text-xs text-[#7e95ab]">
                {isEditing
                  ? `Editing question #${questionToEdit?._id.slice(-6)}`
                  : "Create a question in the centralized question database"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-[#8ea1b5] transition-colors hover:bg-[#f4f8fc] hover:text-[#3f5f7a] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={(e) => { e.preventDefault(); handleSaveAll(); }} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Classification Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                Exam Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={examType}
                onChange={(e) => {
                  setExamType(e.target.value);
                  setFaculty("");
                  setDepartments([]);
                }}
                className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs font-medium text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
              >
                <option value="matura">Matura</option>
                <option value="semi_matura">Semimatura</option>
                <option value="provime">Entrance Exam (Provime)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                Year <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={2000}
                max={new Date().getFullYear() + 2}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs font-medium text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                Access
              </label>
              <select
                value={access}
                onChange={(e) => setAccess(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-2 text-xs font-medium text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
              >
                <option value="free">Free</option>
                <option value="premium">Premium</option>
              </select>
            </div>
          </div>

          {/* Classification: Subject, Faculty, Departments, Passage */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Subject is ALWAYS required and visible for all exam types including Provime */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                Subject <span className="text-rose-500">*</span>
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs font-medium text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
              >
                <option value="">Select Subject...</option>
                {availableSubjects.map((s: any) => (
                  <option key={s._id} value={s._id}>
                    {(s as any).nameInEnglish || s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* If Entrance Exam, Faculty dropdown; otherwise Linked Passage */}
            {examType === "provime" ? (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                  Faculty <span className="text-rose-500">*</span>
                </label>
                <select
                  value={faculty}
                  onChange={(e) => {
                    setFaculty(e.target.value);
                    setDepartments([]);
                  }}
                  className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs font-medium text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
                >
                  <option value="">Select Faculty...</option>
                  {faculties.map((f) => (
                    <option key={f._id} value={f._id}>
                      {(f as any).nameInEnglish || f.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                  Linked Passage (Optional)
                </label>
                <select
                  value={passage}
                  onChange={(e) => setPassage(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs font-medium text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
                >
                  <option value="">None (Independent Question)</option>
                  {passages.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.passageCode} — {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* If Entrance Exam, show Departments and Passage on the next row */}
            {examType === "provime" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                    Departments <span className="text-rose-500">*</span>
                  </label>
                  <select
                    multiple
                    value={departments}
                    onChange={(e) =>
                      setDepartments(
                        Array.from(e.target.selectedOptions, (option) => option.value)
                      )
                    }
                    className="min-h-18 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] p-2 text-xs text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
                  >
                    {filteredDepartments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {(d as any).nameInEnglish || d.name}
                      </option>
                    ))}
                  </select>
                  <p className="mt-0.5 text-[10px] text-[#8ea1b5]">
                    Hold Ctrl (Windows) or Cmd (Mac) to select multiple departments.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
                    Linked Passage (Optional)
                  </label>
                  <select
                    value={passage}
                    onChange={(e) => setPassage(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs font-medium text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white"
                  >
                    <option value="">None (Independent Question)</option>
                    {passages.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.passageCode} — {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          {/* Question Order Configuration */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
              Question Order (Optional)
            </label>
            <input
              type="number"
              step="any"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              placeholder="e.g. 1, 2, or 5.5 to insert between 5 & 6"
              className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs font-medium text-[#3f5f7a] outline-none transition-colors placeholder:text-[#9ab0c3] focus:border-[#7fb3e8] focus:bg-white"
            />
            <p className="mt-1 text-[11px] text-[#8ea1b5]">
              Leave empty to keep default insertion order. Use decimals (e.g., 5.5) to insert between two existing questions.
            </p>
          </div>

          {draftQuestions.length > 0 && !isEditing && (
            <div className="rounded-xl bg-[#f0f6fc] p-4 border border-[#e6edf5]">
              <div className="mb-2 text-xs font-bold text-[#3f5f7a]">
                Batch Queue ({draftQuestions.length} Questions)
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {draftQuestions.map((q, idx) => (
                  <div key={idx} className="flex items-center gap-1 rounded bg-white border border-[#cbe1f5] px-2 py-1 text-[11px] font-semibold text-[#2563eb] shadow-sm">
                    <span>Q{idx + 1}: {q.questionText.substring(0, 15)}...</span>
                    <button 
                      type="button" 
                      onClick={() => setDraftQuestions(draftQuestions.filter((_, i) => i !== idx))} 
                      className="ml-1 text-[#8ea1b5] hover:text-rose-500 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Question Text */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#4f6d87]">
                Question Text <span className="text-rose-500">*</span>
              </label>
            </div>
            <MathToolbar onInsert={insertIntoQuestionText} className="mb-1.5" />
            <textarea
              ref={questionTextareaRef}
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter the question prompt or equation (e.g. $\frac{7}{12}$ or $x^2 + y^2 = r^2$)..."
              className="w-full resize-none rounded-xl border border-[#dce7f2] bg-[#f8fbff] p-3 text-xs text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white placeholder:text-[#9ab0c3]"
            />
            {questionText.trim() && (
              <div className="mt-2 rounded-xl border border-[#cbe1f5] bg-[#f8fbff] p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">
                    Mathematical &amp; Text Live Preview
                  </span>
                  <span className="text-[10px] text-[#7d93a8]">
                    Live student render
                  </span>
                </div>
                <div className="text-xs text-[#2e4c69] leading-relaxed break-words">
                  <MathRenderer text={questionText} />
                </div>
              </div>
            )}
          </div>

          {/* Drag & Drop Question Image Dropzone */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4f6d87]">
              Question Diagram / Image (Optional)
            </label>
            {imagePreview ? (
              <div className="relative inline-block overflow-hidden rounded-xl border border-[#dce7f2]">
                <Image
                  src={imagePreview}
                  alt="Question Diagram"
                  width={240}
                  height={140}
                  unoptimized
                  className="max-h-36 w-auto object-contain bg-slate-50"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-1.5 right-1.5 rounded-full bg-rose-500 p-1 text-white shadow-md transition-transform hover:scale-110"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#cddfee] bg-[#f8fbff] p-4 text-center transition-colors hover:border-[#7fb3e8] hover:bg-[#edf6fe]"
              >
                <UploadCloud className="h-6 w-6 text-[#7baad8]" />
                <p className="mt-1.5 text-xs font-semibold text-[#405f7d]">
                  Drag and drop question diagram, or <span className="text-[#2563eb]">browse</span>
                </p>
                <p className="text-[10px] text-[#90a2b5]">PNG, JPG, or WEBP up to 5MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* Dynamic Options Builder */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <div>
                <label className="text-xs font-semibold text-[#4f6d87]">
                  Answer Options (2 to 4) <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-[#8ea1b5]">
                  Select the radio button beside the correct answer.
                </p>
              </div>
              {options.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#cbe1f5] bg-[#edf5fc] px-2.5 py-1 text-xs font-semibold text-[#2563eb] transition-colors hover:bg-[#deeeff]"
                >
                  <Plus className="h-3 w-3" />
                  Add Option
                </button>
              )}
            </div>

            <div className="space-y-2">
              {options.map((option, idx) => {
                const isCorrect = correctOptionIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-all ${
                      isCorrect
                        ? "border-[#8bd2a4] bg-[#f0f9f3] ring-1 ring-[#8bd2a4]/40"
                        : "border-[#dce7f2] bg-[#f8fbff]"
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-1.5 pl-1">
                      <input
                        type="radio"
                        name="correctOption"
                        checked={isCorrect}
                        onChange={() => setCorrectOptionIndex(idx)}
                        className="h-4 w-4 cursor-pointer text-[#16a34a] accent-[#16a34a]"
                      />
                      <span className="text-xs font-bold text-[#4f6d87]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                    </label>

                    <input
                      type="text"
                      value={option.text}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + idx)} text (e.g. $\\frac{7}{12}$)...`}
                      className="h-8 flex-1 bg-transparent px-2 text-xs text-[#3f5f7a] outline-none placeholder:text-[#9ab0c3]"
                    />

                    {option.text && (/[\\$^_{}]/.test(option.text) || option.text.includes("/")) && (
                      <div
                        className="max-w-[140px] truncate rounded bg-white border border-[#cbe1f5] px-2 py-0.5 text-xs text-[#1e3a5f] shadow-2xs"
                        title="Formula Preview"
                      >
                        <MathRenderer text={option.text} inline />
                      </div>
                    )}

                    {/* Option Image Display / Upload */}
                    {option.imageUrl ? (
                      <div className="relative flex h-8 w-12 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100 border border-[#dce7f2]">
                        <Image src={option.imageUrl} alt="Option" fill unoptimized className="object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveOptionImage(idx)}
                          className="absolute -top-1 -right-1 rounded-full bg-rose-500 p-0.5 text-white shadow-sm hover:bg-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded border border-[#dce7f2] bg-[#f8fbff] text-[#9ab0c3] transition-colors hover:border-[#7fb3e8] hover:text-[#2563eb]">
                        <UploadCloud className="h-3.5 w-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleOptionImageChange(idx, e)}
                        />
                      </label>
                    )}

                    {isCorrect && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#e3f4e8] px-2 py-0.5 text-[10px] font-bold text-[#16a34a]">
                        <CheckCircle2 className="h-3 w-3" />
                        Correct
                      </span>
                    )}

                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(idx)}
                        className="rounded p-1 text-[#9ab0c3] transition-colors hover:bg-[#fdeeee] hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Explanation */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#4f6d87]">
                Explanation / Solution (Optional)
              </label>
            </div>
            <MathToolbar onInsert={insertIntoExplanation} className="mb-1.5" />
            <div className="flex flex-col gap-2">
              <textarea
                ref={explanationTextareaRef}
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Add step-by-step reasoning or formula breakdown for students..."
                className="w-full resize-none rounded-xl border border-[#dce7f2] bg-[#f8fbff] p-3 text-xs text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white placeholder:text-[#9ab0c3]"
              />

              {explanation.trim() && (
                <div className="rounded-xl border border-[#cfe1f5] bg-[#edf6fe] p-3">
                  <span className="block mb-1 text-[10px] font-bold uppercase tracking-wider text-[#2368af]">
                    Explanation Live Preview
                  </span>
                  <div className="text-xs text-[#35618b] leading-relaxed break-words">
                    <MathRenderer text={explanation} />
                  </div>
                </div>
              )}
              
              {explanationImagePreview ? (
                <div className="relative overflow-hidden rounded-xl border border-[#dce7f2] bg-slate-50 p-2">
                  <Image
                    src={explanationImagePreview}
                    alt="Explanation Preview"
                    width={400}
                    height={200}
                    unoptimized
                    className="mx-auto max-h-32 object-contain"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveExplanationImage}
                    className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-[#5e768e] shadow-sm hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleExplanationFileDrop}
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#dce7f2] bg-[#f8fbff] p-4 text-center transition-colors hover:border-[#b0cbe8] hover:bg-[#f0f6fc]"
                >
                  <UploadCloud className="mb-1.5 h-5 w-5 text-[#889fb4]" />
                  <p className="text-[11px] font-medium text-[#4f6d87]">
                    Drag and drop explanation diagram, or{" "}
                    <button
                      type="button"
                      onClick={() => explanationFileInputRef.current?.click()}
                      className="font-bold text-[#2563eb] hover:underline"
                    >
                      browse
                    </button>
                  </p>
                  <p className="mt-0.5 text-[9px] text-[#90a3b6]">PNG, JPG, or WEBP up to 5MB</p>
                  <input
                    type="file"
                    ref={explanationFileInputRef}
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleExplanationFileSelect}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Status Selection and Mandatory */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 flex items-center justify-between rounded-xl border border-[#dce7f2] bg-[#f8fbff] p-3">
              <div>
                <p className="text-xs font-semibold text-[#3f5f7a]">Publishing Status</p>
                <p className="text-[11px] text-[#8ea1b5]">
                  Draft questions remain hidden from active student quiz sessions.
                </p>
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-8 rounded-lg border border-[#dce7f2] bg-white px-3 text-xs font-bold text-[#3f5f7a] outline-none"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="flex-1 flex items-center justify-between rounded-xl border border-[#dce7f2] bg-[#f8fbff] p-3">
              <div>
                <p className="text-xs font-semibold text-[#3f5f7a]">Mandatory Question</p>
                <p className="text-[11px] text-[#8ea1b5]">
                  Mark this question as mandatory for exams.
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isMandatory}
                  onChange={(e) => setIsMandatory(e.target.checked)}
                  className="h-4 w-4 cursor-pointer text-[#2563eb] accent-[#2563eb] rounded border-[#dce7f2]"
                />
              </label>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#e6edf5] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg px-4 py-2 text-xs font-semibold text-[#6f8194] transition-colors hover:bg-[#f5f9fd] disabled:opacity-50"
            >
              Cancel
            </button>
            {!isEditing && (
              <button
                type="button"
                onClick={(e) => { e.preventDefault(); handleQueueQuestion(); }}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbe1f5] bg-[#edf5fc] px-4 py-2 text-xs font-semibold text-[#2563eb] transition-colors hover:bg-[#deeeff] active:scale-95 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Another Question
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#1d4ed8] active:scale-95 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                draftQuestions.length > 0 ? `Save All (${draftQuestions.length + (questionText.trim() ? 1 : 0)})` : "Create Question"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
