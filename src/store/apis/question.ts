import type { ApiEnvelope } from "./authApi";
import { baseApi } from "./baseApi";

export interface MetaFilterOption {
  label: string;
  value: string;
}

export interface MetaFilterSubject {
  _id: string;
  name: string;
  examType: string;
}

export interface MetaFilterFaculty {
  _id: string;
  name: string;
}

export interface MetaFilterDepartment {
  _id: string;
  name: string;
  faculty: string;
}

export interface MetaFiltersData {
  examTypes: MetaFilterOption[];
  years: number[];
  subjects: MetaFilterSubject[];
  faculties: MetaFilterFaculty[];
  departments: MetaFilterDepartment[];
  difficultyLevels: MetaFilterOption[];
  accessTypes: MetaFilterOption[];
  statuses: MetaFilterOption[];
}

export interface QuestionOption {
  text: string;
  /** On update: omit to keep the existing image, `null` to remove it (Section 14.3). */
  imageUrl?: string | null;
}

export interface QuestionListItem {
  _id: string;
  examType: string;
  year: number;
  order?: number | null;
  questionText: string;
  questionImageUrl?: string | null;
  options: QuestionOption[];
  correctOptionIndex: number;
  correctAnswer?: string;
  access: string;
  difficultyLevel: string;
  status: string;
  subject?: string | { _id: string; name: string; nameInEnglish?: string; nameInAlbanian?: string } | null;
  subjectName?: string | null;
  faculty?: string | { _id: string; name: string; nameInEnglish?: string; nameInAlbanian?: string } | null;
  facultyName?: string | null;
  departmentName?: string | null;
  passageCode?: string | null;
  passage?: string | null;
  explanation?: string;
  explanationImageUrl?: string | null;
  isMandatory?: boolean;
  createdAt: string;
}

export interface QuestionListResponse {
  success: boolean;
  message: string;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  data: QuestionListItem[];
}

export interface SingleQuestionResponse {
  _id?: string;
  questionId?: string;
  examType: string;
  year: number;
  order?: number | null;
  questionText: string;
  questionImageUrl: string | null;
  options: QuestionOption[];
  correctOptionIndex: number;
  correctAnswer?: string;
  explanation: string;
  explanationImageUrl?: string | null;
  difficultyLevel: string;
  access: string;
  status: string;
  isMandatory?: boolean;
  createdAt: string;
  subjectName?: string | null;
  subject?: string | { _id: string; name: string } | null;
  facultyName?: string | null;
  faculty?: string | { _id: string; name: string } | null;
  departments?: string[] | { _id: string; name: string }[];
  passage?: string | { _id: string; passageCode: string; title?: string } | null;
  passageCode?: string | null;
  testIds?: string[];
  stats?: {
    totalAttempts: number;
    correctCount: number;
    wrongCount: number;
    correctPercentage: number;
  };
}

export interface QuestionListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  examType?: string;
  year?: number | string;
  subjectName?: string;
  facultyName?: string;
  departmentName?: string;
  passageId?: string;
  access?: string;
  difficultyLevel?: string;
  status?: string;
}

export interface CreateQuestionPayload {
  examType: string;
  year: number;
  order?: number | null;
  questionText?: string;
  options?: QuestionOption[];
  correctOptionIndex?: number;
  access?: string;
  difficultyLevel?: string;
  status?: string;
  subject?: string;
  faculty?: string;
  departments?: string[];
  passage?: string;
  explanation?: string;
  isMandatory?: boolean;
  question_image?: File | File[] | null;
  option_a_image?: File | null;
  option_b_image?: File | null;
  option_c_image?: File | null;
  option_d_image?: File | null;
  explanation_image?: File | null;
  questions?: any[];
}

export interface UpdateQuestionPayload {
  questionId: string;
  /** Section 14.3: delete the stored question image (ignored when a new file is sent). */
  removeQuestionImage?: boolean;
  /** Section 14.3: delete the stored explanation image (ignored when a new file is sent). */
  removeExplanationImage?: boolean;
  examType?: string;
  year?: number;
  order?: number | null;
  questionText?: string;
  options?: QuestionOption[];
  correctOptionIndex?: number;
  access?: string;
  difficultyLevel?: string;
  status?: string;
  subject?: string;
  faculty?: string;
  departments?: string[];
  passage?: string;
  explanation?: string;
  isMandatory?: boolean;
  question_image?: File | File[] | null;
  option_a_image?: File | null;
  option_b_image?: File | null;
  option_c_image?: File | null;
  option_d_image?: File | null;
  explanation_image?: File | null;
  questions?: any[];
}

export interface QuestionOverviewData {
  totalQuestions: number;
  publishedTests: number;
  totalPassages: number;
  activeStudents: number;
  totalQuizSessions: number;
}

export interface TestArchiveItem {
  _id: string;
  title: string;
  testCode: string;
  testType: string;
  examType: string;
  year: number;
  durationMinutes?: number | null;
  totalQuestions?: number;
  questionIds?: string[];
  access: string;
  status: string;
  createdAt: string;
  subjectName?: string | null;
  subject?: string | { _id: string; name: string } | null;
  facultyName?: string | null;
  faculty?: string | { _id: string; name: string } | null;
  departments?: string[];
}

export interface TestArchiveResponse {
  success: boolean;
  message: string;
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  data: TestArchiveItem[];
}

export interface TestArchiveParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  examType?: string;
  year?: number | string;
  testType?: string;
  access?: string;
  status?: string;
}

export interface CreateTestPayload {
  title: string;
  testCode: string;
  examType: string;
  year: number;
  durationMinutes?: number | null;
  testType: "official" | "additional" | string;
  access: "free" | "premium" | string;
  status?: "published" | "draft" | "hidden" | string;
  subject?: string;
  faculty?: string;
  departments?: string[];
  questionIds?: string[];
}

export interface UpdateTestPayload extends Partial<CreateTestPayload> {
  testId: string;
}

export interface DuplicateTestPayload {
  testId: string;
  newTestCode?: string;
  newTitle?: string;
  newYear?: number;
}

export interface CopyYearPayload {
  sourceTestId: string;
  targetTestId: string;
}

export interface PassageItem {
  _id: string;
  passageCode: string;
  title: string;
  content: string;
  passageImageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  questionCount?: number;
}

export interface PassageListResponse {
  statusCode?: number;
  success: boolean;
  message: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  data: PassageItem[];
}

export interface PassageListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  status?: string;
}

export interface CreatePassagePayload {
  passageCode: string;
  title: string;
  content: string;
  passage_image?: File | null;
}

export interface UpdatePassagePayload {
  passageId: string;
  passageCode?: string;
  title?: string;
  content?: string;
  passage_image?: File | null;
  /** Section 14.3: delete the stored passage image (ignored when a new file is sent). */
  removePassageImage?: boolean;
}

export interface SubjectItem {
  _id: string;
  name: string;
  nameInEnglish?: string;
  nameInAlbanian?: string;
  slug: string;
  examType: string;
  isElective: boolean;
  isActive: boolean;
  questionCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectListParams {
  examType?: string;
  searchTerm?: string;
}

export interface SubjectListResponse {
  success: boolean;
  message: string;
  data: SubjectItem[];
}

export interface CreateSubjectPayload {
  name: string;
  nameInEnglish?: string;
  nameInAlbanian?: string;
  examType: string;
  isElective?: boolean;
}

export interface UpdateSubjectPayload extends Partial<CreateSubjectPayload> {
  subjectId: string;
}

// -- FACULTY INTERFACES --
export interface FacultyItem {
  _id: string;
  name: string;
  nameInEnglish?: string;
  nameInAlbanian?: string;
  slug?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FacultyListParams {
  searchTerm?: string;
}

export interface FacultyListResponse {
  success: boolean;
  message: string;
  data: FacultyItem[];
}

export interface CreateFacultyPayload {
  name: string;
  nameInEnglish?: string;
  nameInAlbanian?: string;
}

export interface UpdateFacultyPayload extends Partial<CreateFacultyPayload> {
  facultyId: string;
}

// -- DEPARTMENT INTERFACES --
export interface DepartmentItem {
  _id: string;
  name: string;
  nameInEnglish?: string;
  nameInAlbanian?: string;
  slug?: string;
  faculty: FacultyItem;
  createdAt?: string;
  updatedAt?: string;
}

export interface DepartmentListParams {
  searchTerm?: string;
  faculty?: string;
}

export interface DepartmentListResponse {
  success: boolean;
  message: string;
  data: DepartmentItem[];
}

export interface CreateDepartmentPayload {
  name: string;
  nameInEnglish?: string;
  nameInAlbanian?: string;
}

export interface UpdateDepartmentPayload extends Partial<CreateDepartmentPayload> {
  departmentId: string;
}

export interface ImportCsvIssue {
  rowNumber?: number;
  field?: string;
  message: string;
}

export interface ImportCsvResponse {
  success: boolean;
  message: string;
  data?: {
    totalProcessed?: number;
    totalCreated?: number;
    issues?: ImportCsvIssue[];
  };
}

function buildQuestionQuery(params?: QuestionListParams) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
  if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm.trim());
  if (params.examType && params.examType !== "All") searchParams.set("examType", params.examType);
  if (params.year && params.year !== "All") searchParams.set("year", String(params.year));
  if (params.subjectName && params.subjectName !== "All") searchParams.set("subjectName", params.subjectName);
  if (params.facultyName && params.facultyName !== "All") searchParams.set("facultyName", params.facultyName);
  if (params.departmentName && params.departmentName !== "All") searchParams.set("departmentName", params.departmentName);
  if (params.passageId && params.passageId !== "All") searchParams.set("passageId", params.passageId);
  if (params.access && params.access !== "All") searchParams.set("access", params.access);
  if (params.difficultyLevel && params.difficultyLevel !== "All") searchParams.set("difficultyLevel", params.difficultyLevel);
  if (params.status && params.status !== "All") searchParams.set("status", params.status);

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildArchiveQuery(params?: TestArchiveParams) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
  if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm.trim());
  if (params.examType && params.examType !== "All") searchParams.set("examType", params.examType);
  if (params.year && params.year !== "All") searchParams.set("year", String(params.year));
  if (params.testType && params.testType !== "All") searchParams.set("testType", params.testType);
  if (params.access && params.access !== "All") searchParams.set("access", params.access);
  if (params.status && params.status !== "All") searchParams.set("status", params.status);

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildPassageQuery(params?: PassageListParams) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
  if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm.trim());
  if (params.status && params.status !== "all") searchParams.set("status", params.status);

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildSubjectQuery(params?: SubjectListParams) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  if (params.examType && params.examType !== "all" && params.examType !== "All") {
    searchParams.set("examType", params.examType);
  }
  if (params.searchTerm) {
    searchParams.set("searchTerm", params.searchTerm.trim());
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildFacultyQuery(params?: FacultyListParams) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  if (params.searchTerm) {
    searchParams.set("searchTerm", params.searchTerm.trim());
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildDepartmentQuery(params?: DepartmentListParams) {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  if (params.searchTerm) {
    searchParams.set("searchTerm", params.searchTerm.trim());
  }
  if (params.faculty && params.faculty !== "all") {
    searchParams.set("faculty", params.faculty);
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildQuestionFormData(payload: CreateQuestionPayload | UpdateQuestionPayload) {
  const formData = new FormData();
  if (payload.examType) formData.append("examType", payload.examType);
  if (payload.year) formData.append("year", String(payload.year));
  if (payload.questionText) formData.append("questionText", payload.questionText);
  if (payload.options) formData.append("options", JSON.stringify(payload.options));
  if (payload.correctOptionIndex !== undefined) {
    formData.append("correctOptionIndex", String(payload.correctOptionIndex));
  }
  if (payload.access) formData.append("access", payload.access);
  if (payload.difficultyLevel) formData.append("difficultyLevel", payload.difficultyLevel);
  if (payload.status) formData.append("status", payload.status);
  if (payload.subject) formData.append("subject", payload.subject);
  if (payload.faculty) formData.append("faculty", payload.faculty);
  if (payload.departments && payload.departments.length > 0) {
    formData.append("departments", JSON.stringify(payload.departments));
  }
  if (payload.passage) formData.append("passage", payload.passage);
  if (payload.explanation) formData.append("explanation", payload.explanation);
  if (payload.isMandatory !== undefined) formData.append("isMandatory", String(payload.isMandatory));
  if (payload.order !== undefined) {
    formData.append("order", payload.order === null ? "" : String(payload.order));
  }
  
  if (payload.question_image) {
    if (Array.isArray(payload.question_image)) {
      payload.question_image.forEach((img) => formData.append("question_image", img));
    } else {
      formData.append("question_image", payload.question_image);
    }
  }

  if (payload.option_a_image) formData.append("option_a_image", payload.option_a_image);
  if (payload.option_b_image) formData.append("option_b_image", payload.option_b_image);
  if (payload.option_c_image) formData.append("option_c_image", payload.option_c_image);
  if (payload.option_d_image) formData.append("option_d_image", payload.option_d_image);
  if (payload.explanation_image) formData.append("explanation_image", payload.explanation_image);

  // Section 14.3: explicit removal of stored images on update.
  const removal = payload as Partial<UpdateQuestionPayload>;
  if (removal.removeQuestionImage && !payload.question_image) {
    formData.append("removeQuestionImage", "true");
  }
  if (removal.removeExplanationImage && !payload.explanation_image) {
    formData.append("removeExplanationImage", "true");
  }

  if (payload.questions) formData.append("questions", JSON.stringify(payload.questions));

  return formData;
}

function buildPassageFormData(payload: CreatePassagePayload | Omit<UpdatePassagePayload, "passageId">) {
  const formData = new FormData();
  const removeImage =
    "removePassageImage" in payload && !!payload.removePassageImage && !payload.passage_image;
  formData.append(
    "data",
    JSON.stringify({
      passageCode: payload.passageCode,
      title: payload.title,
      content: payload.content,
      ...(removeImage ? { removePassageImage: true } : {}),
    })
  );
  if (payload.passage_image) {
    formData.append("passage_image", payload.passage_image);
  } else if (removeImage) {
    // Section 14.3: also sent as a top-level field, as the backend accepts either.
    formData.append("removePassageImage", "true");
  }
  return formData;
}

/**
 * Wait for a mutation: `null` when it failed (so caches are left untouched), otherwise the
 * entity the backend returned in `data` (may be undefined if the response omits it).
 */
async function settled<T>(
  queryFulfilled: Promise<{ data: ApiEnvelope<T> }>
): Promise<{ saved: T | undefined } | null> {
  try {
    const { data } = await queryFulfilled;
    return { saved: data?.data ?? undefined };
  } catch {
    return null;
  }
}

export const questionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // 1. Overview & Meta Filters
    getQuestionOverview: builder.query<ApiEnvelope<QuestionOverviewData>, void>({
      query: () => "/admin/questions/overview",
      providesTags: ["Questions"],
    }),
    getMetaFilters: builder.query<ApiEnvelope<MetaFiltersData>, void>({
      query: () => "/admin/questions/meta-filters",
      providesTags: ["Questions"],
    }),

    // 2. Question Bank
    getQuestions: builder.query<QuestionListResponse, QuestionListParams | void>({
      query: (params) => `/admin/questions${buildQuestionQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    getSingleQuestion: builder.query<ApiEnvelope<SingleQuestionResponse>, string>({
      query: (questionId) => `/admin/questions/single/${questionId}`,
      providesTags: (_res, _err, id) => [{ type: "Questions", id }],
    }),
    addQuestion: builder.mutation<ApiEnvelope<QuestionListItem>, CreateQuestionPayload>({
      query: (payload) => ({
        url: "/admin/questions/add",
        method: "POST",
        body: buildQuestionFormData(payload),
      }),
      invalidatesTags: ["Questions"],
    }),
    updateQuestion: builder.mutation<ApiEnvelope<QuestionListItem>, UpdateQuestionPayload>({
      query: ({ questionId, ...payload }) => ({
        url: `/admin/questions/${questionId}`,
        method: "PATCH",
        body: buildQuestionFormData(payload as CreateQuestionPayload),
      }),
      // Adopt the image URLs the backend returns (or null when removed) in cached lists.
      async onQueryStarted({ questionId }, { dispatch, getState, queryFulfilled }) {
        const saved = (await settled(queryFulfilled))?.saved;
        if (!saved) return;
        for (const args of questionApi.util.selectCachedArgsForQuery(getState(), "getQuestions")) {
          dispatch(
            questionApi.util.updateQueryData("getQuestions", args, (draft) => {
              const item = draft.data?.find((q) => q._id === questionId);
              if (item) Object.assign(item, saved);
            })
          );
        }
      },
      invalidatesTags: ["Questions"],
    }),
    updateQuestionStatus: builder.mutation<
      ApiEnvelope<QuestionListItem>,
      { questionId: string; status: "published" | "draft" | "hidden" | "archived" | string }
    >({
      query: ({ questionId, status }) => ({
        url: `/admin/questions/${questionId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Questions"],
    }),
    deleteQuestion: builder.mutation<ApiEnvelope<unknown>, string>({
      query: (questionId) => ({
        url: `/admin/questions/${questionId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),
    restoreQuestion: builder.mutation<ApiEnvelope<QuestionListItem>, string>({
      query: (questionId) => ({
        url: `/admin/questions/${questionId}/restore`,
        method: "POST",
      }),
      invalidatesTags: ["Questions"],
    }),
    permanentDeleteQuestion: builder.mutation<ApiEnvelope<unknown>, string>({
      query: (questionId) => ({
        url: `/admin/questions/${questionId}/permanent`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),
    bulkArchiveQuestions: builder.mutation<ApiEnvelope<unknown>, { questionIds: string[] }>({
      query: (body) => ({
        url: "/admin/questions/bulk-archive",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    bulkRestoreQuestions: builder.mutation<ApiEnvelope<unknown>, { questionIds: string[]; targetStatus?: string }>({
      query: (body) => ({
        url: "/admin/questions/bulk-restore",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    bulkPermanentDeleteQuestions: builder.mutation<ApiEnvelope<unknown>, { questionIds: string[] }>({
      query: (body) => ({
        url: "/admin/questions/bulk-permanent-delete",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),

    // 3. Test Archive
    getTestArchive: builder.query<TestArchiveResponse, TestArchiveParams | void>({
      query: (params) => `/admin/questions/test-archive${buildArchiveQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    getSingleTest: builder.query<ApiEnvelope<TestArchiveItem & { questions?: QuestionListItem[] }>, string>({
      query: (testId) => `/admin/questions/test-archive/${testId}`,
      providesTags: (_res, _err, id) => [{ type: "Questions", id }],
    }),
    createTest: builder.mutation<ApiEnvelope<TestArchiveItem>, CreateTestPayload>({
      query: (payload) => ({
        url: "/admin/questions/test-archive/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Questions"],
    }),
    updateTest: builder.mutation<ApiEnvelope<TestArchiveItem>, UpdateTestPayload>({
      query: ({ testId, ...payload }) => ({
        url: `/admin/questions/test-archive/${testId}`,
        method: "PATCH",
        body: payload,
      }),
      // Section 9.2: once the PATCH succeeds, write the saved durationMinutes (or null) into
      // cached archive lists so reopening Edit Test shows it immediately; then refetch.
      async onQueryStarted({ testId, ...payload }, { dispatch, getState, queryFulfilled }) {
        const result = await settled(queryFulfilled);
        if (!result) return;
        const patch: Partial<TestArchiveItem> = {
          ...("durationMinutes" in payload ? { durationMinutes: payload.durationMinutes ?? null } : {}),
          ...(result.saved ?? {}),
        };
        for (const args of questionApi.util.selectCachedArgsForQuery(getState(), "getTestArchive")) {
          dispatch(
            questionApi.util.updateQueryData("getTestArchive", args, (draft) => {
              const item = draft.data?.find((t) => t._id === testId);
              if (item) Object.assign(item, patch);
            })
          );
        }
      },
      invalidatesTags: ["Questions"],
    }),
    updateTestStatus: builder.mutation<
      ApiEnvelope<TestArchiveItem>,
      { testId: string; status: "published" | "draft" | "hidden" | string }
    >({
      query: ({ testId, status }) => ({
        url: `/admin/questions/test-archive/${testId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Questions"],
    }),
    deleteTest: builder.mutation<ApiEnvelope<unknown>, string>({
      query: (testId) => ({
        url: `/admin/questions/test-archive/${testId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),
    restoreTest: builder.mutation<ApiEnvelope<TestArchiveItem>, { testId: string; targetStatus?: string }>({
      query: ({ testId, targetStatus }) => ({
        url: `/admin/questions/test-archive/${testId}/restore`,
        method: "POST",
        body: targetStatus ? { targetStatus } : undefined,
      }),
      invalidatesTags: ["Questions"],
    }),
    permanentDeleteTest: builder.mutation<ApiEnvelope<unknown>, string>({
      query: (testId) => ({
        url: `/admin/questions/test-archive/${testId}/permanent`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),
    duplicateTest: builder.mutation<ApiEnvelope<TestArchiveItem>, DuplicateTestPayload>({
      query: ({ testId, ...body }) => ({
        url: `/admin/questions/test-archive/${testId}/duplicate`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    copyYearQuestions: builder.mutation<ApiEnvelope<unknown>, CopyYearPayload>({
      query: (body) => ({
        url: "/admin/questions/test-archive/copy-year",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),

    bulkArchiveTests: builder.mutation<ApiEnvelope<unknown>, { testIds: string[] }>({
      query: (body) => ({
        url: "/admin/questions/test-archive/bulk-archive",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    bulkRestoreTests: builder.mutation<ApiEnvelope<unknown>, { testIds: string[]; targetStatus?: string }>({
      query: (body) => ({
        url: "/admin/questions/test-archive/bulk-restore",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    bulkPermanentDeleteTests: builder.mutation<ApiEnvelope<unknown>, { testIds: string[] }>({
      query: (body) => ({
        url: "/admin/questions/test-archive/bulk-permanent-delete",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),

    // 4. Passages
    getPassages: builder.query<PassageListResponse, PassageListParams | void>({
      query: (params) => `/admin/questions/passages${buildPassageQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    getSinglePassage: builder.query<ApiEnvelope<PassageItem>, string>({
      query: (passageId) => `/admin/questions/passage/${passageId}`,
      providesTags: (_res, _err, id) => [{ type: "Questions", id }],
    }),
    createPassage: builder.mutation<ApiEnvelope<PassageItem>, CreatePassagePayload>({
      query: (payload) => ({
        url: "/admin/questions/passage/add",
        method: "POST",
        body: buildPassageFormData(payload),
      }),
      invalidatesTags: ["Questions"],
    }),
    updatePassage: builder.mutation<ApiEnvelope<PassageItem>, UpdatePassagePayload>({
      query: ({ passageId, ...payload }) => ({
        url: `/admin/questions/passage/${passageId}`,
        method: "PATCH",
        body: buildPassageFormData(payload),
      }),
      // Write the server's copy (new passageImageUrl, or null when removed) into cached
      // lists so a reopened modal never shows a stale image; invalidation then refetches.
      async onQueryStarted({ passageId }, { dispatch, getState, queryFulfilled }) {
        const saved = (await settled(queryFulfilled))?.saved;
        if (!saved) return;
        for (const args of questionApi.util.selectCachedArgsForQuery(getState(), "getPassages")) {
          dispatch(
            questionApi.util.updateQueryData("getPassages", args, (draft) => {
              const item = draft.data?.find((p) => p._id === passageId);
              if (item) Object.assign(item, saved);
            })
          );
        }
      },
      invalidatesTags: ["Questions"],
    }),
    togglePassageStatus: builder.mutation<ApiEnvelope<PassageItem>, string>({
      query: (passageId) => ({
        url: `/admin/questions/passage/${passageId}/status`,
        method: "PATCH",
      }),
      invalidatesTags: ["Questions"],
    }),
    deletePassage: builder.mutation<ApiEnvelope<unknown>, string>({
      query: (passageId) => ({
        url: `/admin/questions/passage/${passageId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),

    // 5. Import CSV / XLSX
    importQuestionsCsv: builder.mutation<ImportCsvResponse, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("csv_file", file);
        return {
          url: "/admin/questions/import-csv",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Questions"],
    }),

    // 6. Subjects Management
    getSubjects: builder.query<SubjectListResponse, SubjectListParams | void>({
      query: (params) => `/admin/questions/subjects${buildSubjectQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    createSubject: builder.mutation<ApiEnvelope<SubjectItem>, CreateSubjectPayload>({
      query: (body) => ({
        url: "/admin/questions/subjects",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    updateSubject: builder.mutation<ApiEnvelope<SubjectItem>, UpdateSubjectPayload>({
      query: ({ subjectId, ...body }) => ({
        url: `/admin/questions/subjects/${subjectId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    deleteSubject: builder.mutation<ApiEnvelope<void>, string>({
      query: (subjectId) => ({
        url: `/admin/questions/subjects/${subjectId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),

    // 7. Faculty Management
    getFaculties: builder.query<FacultyListResponse, FacultyListParams | void>({
      query: (params) => `/faculty${buildFacultyQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    addFaculty: builder.mutation<ApiEnvelope<FacultyItem>, CreateFacultyPayload>({
      query: (body) => ({
        url: "/faculty/add",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    updateFaculty: builder.mutation<ApiEnvelope<FacultyItem>, UpdateFacultyPayload>({
      query: ({ facultyId, ...body }) => ({
        url: `/faculty/${facultyId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    deleteFaculty: builder.mutation<ApiEnvelope<void>, string>({
      query: (facultyId) => ({
        url: `/faculty/${facultyId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),

    // 8. Department Management
    getDepartments: builder.query<DepartmentListResponse, DepartmentListParams | void>({
      query: (params) => `/department${buildDepartmentQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    addDepartment: builder.mutation<ApiEnvelope<DepartmentItem>, CreateDepartmentPayload & { facultyId: string }>({
      query: ({ facultyId, ...body }) => ({
        url: `/department/add/${facultyId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    updateDepartment: builder.mutation<ApiEnvelope<DepartmentItem>, UpdateDepartmentPayload>({
      query: ({ departmentId, ...body }) => ({
        url: `/department/${departmentId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    deleteDepartment: builder.mutation<ApiEnvelope<void>, string>({
      query: (departmentId) => ({
        url: `/department/${departmentId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Questions"],
    }),
  }),
});

export const {
  // Overview & Meta
  useGetQuestionOverviewQuery,
  useGetMetaFiltersQuery,

  // Question Bank
  useGetQuestionsQuery,
  useGetSingleQuestionQuery,
  useLazyGetSingleQuestionQuery,
  useAddQuestionMutation,
  useUpdateQuestionMutation,
  useUpdateQuestionStatusMutation,
  useDeleteQuestionMutation,
  useRestoreQuestionMutation,
  usePermanentDeleteQuestionMutation,
  useBulkArchiveQuestionsMutation,
  useBulkRestoreQuestionsMutation,
  useBulkPermanentDeleteQuestionsMutation,

  // Test Archive
  useGetTestArchiveQuery,
  useGetSingleTestQuery,
  useLazyGetSingleTestQuery,
  useCreateTestMutation,
  useUpdateTestMutation,
  useUpdateTestStatusMutation,
  useDeleteTestMutation,
  useDuplicateTestMutation,
  useCopyYearQuestionsMutation,
  useRestoreTestMutation,
  usePermanentDeleteTestMutation,
  useBulkArchiveTestsMutation,
  useBulkRestoreTestsMutation,
  useBulkPermanentDeleteTestsMutation,

  // Passages
  useGetPassagesQuery,
  useGetSinglePassageQuery,
  useLazyGetSinglePassageQuery,
  useCreatePassageMutation,
  useUpdatePassageMutation,
  useTogglePassageStatusMutation,
  useDeletePassageMutation,

  // Import
  useImportQuestionsCsvMutation,

  // Subjects
  useGetSubjectsQuery,
  useCreateSubjectMutation,
  useUpdateSubjectMutation,
  useDeleteSubjectMutation,
  
  useGetFacultiesQuery,
  useAddFacultyMutation,
  useUpdateFacultyMutation,
  useDeleteFacultyMutation,

  useGetDepartmentsQuery,
  useAddDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = questionApi;
