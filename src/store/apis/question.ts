import type { ApiEnvelope } from "./authApi";
import { baseApi } from "./baseApi";

export interface QuestionListItem {
  _id: string;
  examType: string;
  year: number;
  questionText: string;
  access: string;
  difficultyLevel: string;
  correctOptionIndex: number;
  status: string;
  createdAt: string;
  subjectName: string;
  facultyName: string;
  passageCode: string | null;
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

export interface QuestionOption {
  text: string;
  imageUrl?: string | null;
}

export interface SingleQuestionResponse {
  questionId: string;
  examType: string;
  year: number;
  questionText: string;
  questionImageUrl: string | null;
  options: QuestionOption[];
  correctOptionIndex: number;
  explanation: string;
  explanationImageUrl?: string | null;
  difficultyLevel: string;
  access: string;
  status: string;
  createdAt: string;
  subjectName: string;
  facultyName: string;
  departments: string[];
  passage: string | null;
  testIds: string[];
  stats: {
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
  year?: number;
  subjectName?: string;
  questionText?: string;
  facultyName?: string;
  departmentName?: string;
  passageId?: string;
  access?: string;
  difficultyLevel?: string;
  status?: string;
}

export interface QuestionOverviewData {
  [key: string]: number;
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
  totalQuestions: number;
  access: string;
  status: string;
  createdAt: string;
  subjectName: string | null;
  facultyName: string;
  departments: string[];
  /** Section 9.2: minutes for Timed simulation; null/absent = Untimed simulation only. */
  durationMinutes?: number | null;
}

/**
 * Body for PATCH /test-archive/:testId. `durationMinutes` is always sent: a number sets the
 * duration and `null` clears an existing one (omitting it would leave the old value in place).
 */
export interface UpdateTestBody {
  title?: string;
  testCode?: string;
  access?: string;
  status?: string;
  durationMinutes: number | null;
}

export type TestExamType = "semi_matura" | "matura" | "entrance_exam";

/** Body for POST /admin/questions/test-archive/create. */
export interface CreateTestBody {
  title: string;
  testCode: string;
  examType: TestExamType;
  year: number;
  testType: "official" | "additional";
  access: "free" | "premium";
  status: "draft" | "published";
  durationMinutes: number | null;
  subject?: string;
  subjects?: string[];
  faculty?: string;
  departments?: string[];
  questionIds?: string[];
}

export interface UpdatePassageRequest {
  passageId: string;
  passageCode?: string;
  title?: string;
  content?: string;
  isActive?: boolean;
  /** New file to upload/replace the passage image. */
  passageImage?: File | null;
  /** Remove the existing passage image (ignored when a new file is sent). */
  removePassageImage?: boolean;
}

export interface UpdateQuestionOption {
  text: string;
  /** Omit to keep, `null` to remove; a new file goes in `optionImages`. */
  imageUrl?: string | null;
}

export interface UpdateQuestionRequest {
  questionId: string;
  questionText: string;
  explanation: string;
  correctOptionIndex: number;
  options: UpdateQuestionOption[];
  questionImage?: File | null;
  removeQuestionImage?: boolean;
  explanationImage?: File | null;
  removeExplanationImage?: boolean;
  /** Index-aligned with A–D; a File replaces that option's image. */
  optionImages?: (File | null)[];
}

export interface UpdatedQuestion {
  _id: string;
  questionText: string;
  questionImageUrl: string | null;
  options: QuestionOption[];
  explanation: string;
  explanationImageUrl: string | null;
  correctOptionIndex?: number;
}

export interface UpdateTestRequest {
  testId: string;
  body: UpdateTestBody;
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
  testType?: string;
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
}

export interface PassageListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
}

export interface CreatePassageRequest {
  passageCode: string;
  title: string;
  content: string;
  passageImage?: File | null;
}

function buildQuery(params?: QuestionListParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.examType) searchParams.set("examType", params.examType);
  if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm);
  if (params.year) searchParams.set("year", String(params.year));
  if (params.subjectName) searchParams.set("subjectName", params.subjectName);
  if (params.questionText) searchParams.set("questionText", params.questionText);
  if (params.facultyName) searchParams.set("facultyName", params.facultyName);
  if (params.departmentName) searchParams.set("departmentName", params.departmentName);
  if (params.passageId) searchParams.set("passageId", params.passageId);
  if (params.access) searchParams.set("access", params.access);
  if (params.difficultyLevel) searchParams.set("difficultyLevel", params.difficultyLevel);
  if (params.status) searchParams.set("status", params.status);

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildPassageQuery(params?: PassageListParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.searchTerm) searchParams.set("searchTerm", params.searchTerm);

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildArchiveQuery(params?: TestArchiveParams) {
  if (!params) return "";

  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.testType) searchParams.set("testType", params.testType);

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function buildPassageFormData(body: CreatePassageRequest) {
  const formData = new FormData();
  formData.append(
    "data",
    JSON.stringify({
      passageCode: body.passageCode,
      title: body.title,
      content: body.content,
    })
  );

  if (body.passageImage) {
    formData.append("passage_image", body.passageImage);
  }

  return formData;
}

const OPTION_IMAGE_FIELDS = ["option_a_image", "option_b_image", "option_c_image", "option_d_image"];

function buildUpdatePassageFormData(body: UpdatePassageRequest) {
  const formData = new FormData();
  if (body.passageCode !== undefined) formData.append("passageCode", body.passageCode);
  if (body.title !== undefined) formData.append("title", body.title);
  if (body.content !== undefined) formData.append("content", body.content);
  if (body.isActive !== undefined) formData.append("isActive", String(body.isActive));

  if (body.passageImage) {
    formData.append("passage_image", body.passageImage);
  } else if (body.removePassageImage) {
    formData.append("removePassageImage", "true");
  }

  return formData;
}

function buildUpdateQuestionFormData(body: UpdateQuestionRequest) {
  const formData = new FormData();
  formData.append("questionText", body.questionText);
  formData.append("explanation", body.explanation);
  formData.append("correctOptionIndex", String(body.correctOptionIndex));
  formData.append("options", JSON.stringify(body.options));

  if (body.questionImage) {
    formData.append("question_image", body.questionImage);
  } else if (body.removeQuestionImage) {
    formData.append("removeQuestionImage", "true");
  }

  if (body.explanationImage) {
    formData.append("explanation_image", body.explanationImage);
  } else if (body.removeExplanationImage) {
    formData.append("removeExplanationImage", "true");
  }

  body.optionImages?.forEach((file, index) => {
    if (file && OPTION_IMAGE_FIELDS[index]) formData.append(OPTION_IMAGE_FIELDS[index], file);
  });

  return formData;
}

export const questionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQuestions: builder.query<QuestionListResponse, QuestionListParams | void>({
      query: (params) => `/admin/questions${buildQuery(params ?? undefined)}`,
      providesTags: ["Auth", "Questions"],
    }),
    getSingleQuestion: builder.query<ApiEnvelope<SingleQuestionResponse>, string>({
      query: (questionId) => `/admin/questions/single/${questionId}`,
      providesTags: ["Auth", "Questions"],
    }),
    getQuestionOverview: builder.query<ApiEnvelope<QuestionOverviewData>, void>({
      query: () => "/admin/questions/overview",
      providesTags: ["Questions"],
    }),
    getTestArchive: builder.query<TestArchiveResponse, TestArchiveParams | void>({
      query: (params) => `/admin/questions/test-archive${buildArchiveQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    updateTest: builder.mutation<ApiEnvelope<Partial<TestArchiveItem>>, UpdateTestRequest>({
      query: ({ testId, body }) => ({
        url: `/admin/questions/test-archive/${testId}`,
        method: "PATCH",
        body,
      }),
      // Once the PATCH succeeds, write the saved values into every cached archive list so
      // reopening Edit Test shows them immediately; the tag invalidation then refetches.
      async onQueryStarted({ testId, body }, { dispatch, getState, queryFulfilled }) {
        let saved: Partial<TestArchiveItem> | undefined;
        try {
          saved = (await queryFulfilled).data?.data ?? undefined;
        } catch {
          return;
        }

        const patch: Partial<TestArchiveItem> = { ...body, ...saved };
        for (const args of questionApi.util.selectCachedArgsForQuery(
          getState(),
          "getTestArchive"
        )) {
          dispatch(
            questionApi.util.updateQueryData("getTestArchive", args, (draft) => {
              const item = draft.data.find((test) => test._id === testId);
              if (item) Object.assign(item, patch);
            })
          );
        }
      },
      invalidatesTags: ["Questions"],
    }),
    createTest: builder.mutation<ApiEnvelope<Partial<TestArchiveItem>>, CreateTestBody>({
      query: (body) => ({
        url: "/admin/questions/test-archive/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Questions"],
    }),
    updatePassage: builder.mutation<ApiEnvelope<PassageItem>, UpdatePassageRequest>({
      query: (body) => ({
        url: `/admin/questions/passage/${body.passageId}`,
        method: "PATCH",
        body: buildUpdatePassageFormData(body),
      }),
      // Replace the cached passage with the server's copy (new image URL or null) so the
      // table and a reopened edit modal never show a stale image.
      async onQueryStarted({ passageId }, { dispatch, getState, queryFulfilled }) {
        let saved: PassageItem | undefined;
        try {
          saved = (await queryFulfilled).data?.data ?? undefined;
        } catch {
          return;
        }
        if (!saved) return;

        for (const args of questionApi.util.selectCachedArgsForQuery(getState(), "getPassages")) {
          dispatch(
            questionApi.util.updateQueryData("getPassages", args, (draft) => {
              const item = draft.data?.find((passage) => passage._id === passageId);
              if (item) Object.assign(item, saved);
            })
          );
        }
      },
      invalidatesTags: ["Questions"],
    }),
    updateQuestion: builder.mutation<ApiEnvelope<UpdatedQuestion>, UpdateQuestionRequest>({
      query: (body) => ({
        url: `/admin/questions/${body.questionId}`,
        method: "PATCH",
        body: buildUpdateQuestionFormData(body),
      }),
      invalidatesTags: ["Questions"],
    }),
    getPassages: builder.query<ApiEnvelope<PassageItem[]>, PassageListParams | void>({
      query: (params) => `/admin/questions/passages${buildPassageQuery(params ?? undefined)}`,
      providesTags: ["Questions"],
    }),
    createPassage: builder.mutation<ApiEnvelope<unknown>, CreatePassageRequest>({
      query: (body) => ({
        url: "/admin/questions/passage/add",
        method: "POST",
        body: buildPassageFormData(body),
      }),
      invalidatesTags: ["Questions"],
    }),
    importQuestionsCsv: builder.mutation<ApiEnvelope<unknown>, File>({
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
  }),
});

export const { useGetQuestionsQuery, useGetSingleQuestionQuery, useLazyGetSingleQuestionQuery } =
  questionApi;
export const {
  useGetQuestionOverviewQuery,
  useGetTestArchiveQuery,
  useUpdateTestMutation,
  useCreateTestMutation,
  useUpdatePassageMutation,
  useUpdateQuestionMutation,
  useGetPassagesQuery,
  useCreatePassageMutation,
  useImportQuestionsCsvMutation,
} = questionApi;
