"use client";

import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/store/apis/authApi";
import {
  useRetrieveContentQuery,
  useCreateOrUpdateContentMutation,
} from "@/store/apis/contentApi";
import { FileText, Loader2, ShieldCheck, Save, Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import RichTextEditor from "@/components/ui/RichTextEditor";

type Tab = "privacy-policy" | "terms-and-condition";
type Lang = "en" | "sq";

export default function LegalContentPage() {
  const [activeTab, setActiveTab] = useState<Tab>("privacy-policy");
  const [activeLang, setActiveLang] = useState<Lang>("en");

  // Bilingual state
  const [titleInEnglish, setTitleInEnglish] = useState("");
  const [contentInEnglish, setContentInEnglish] = useState("");
  const [titleInAlbanian, setTitleInAlbanian] = useState("");
  const [contentInAlbanian, setContentInAlbanian] = useState("");

  // RTK Query hooks
  const {
    data: contentResponse,
    isLoading: isLoadingContent,
    isFetching: isFetchingContent,
    refetch,
  } = useRetrieveContentQuery(activeTab);

  const [updateContent, { isLoading: isUpdating }] = useCreateOrUpdateContentMutation();

  // Sync RTK query data to local state
  useEffect(() => {
    if (contentResponse?.data) {
      const data = contentResponse.data;
      setTitleInEnglish(data.titleInEnglish || data.title || "");
      setContentInEnglish(data.contentInEnglish || data.content || "");
      setTitleInAlbanian(data.titleInAlbanian || "");
      setContentInAlbanian(data.contentInAlbanian || "");
    } else {
      setTitleInEnglish("");
      setContentInEnglish("");
      setTitleInAlbanian("");
      setContentInAlbanian("");
    }
  }, [contentResponse, activeTab]);

  const handleSave = async () => {
    if (!contentInEnglish.trim() && !contentInAlbanian.trim()) {
      toast.error("Content cannot be empty. Please provide English or Albanian content.");
      return;
    }

    const defaultTitle = activeTab === "privacy-policy" ? "Privacy Policy" : "Terms & Conditions";
    const enTitle = titleInEnglish.trim() || defaultTitle;
    const sqTitle =
      titleInAlbanian.trim() ||
      (activeTab === "privacy-policy" ? "Politika e Privatësisë" : "Kushtet dhe Rregullat");

    try {
      await updateContent({
        type: activeTab,
        title: enTitle,
        content: contentInEnglish || contentInAlbanian,
        titleInEnglish: enTitle,
        contentInEnglish,
        titleInAlbanian: sqTitle,
        contentInAlbanian,
      }).unwrap();

      toast.success(
        `${activeTab === "privacy-policy" ? "Privacy Policy" : "Terms & Conditions"} updated successfully in both English & Albanian!`
      );
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update content."));
    }
  };

  const isBusy = isLoadingContent || isFetchingContent;

  return (
    <div className="space-y-6 pb-12">
      {/* Header section */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#c6d8ea] bg-white p-5 shadow-[0_2px_10px_rgb(0,0,0,0.03)] sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1e293b]">Legal & Policy Content</h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Manage your application&apos;s legal documents and user policies with bilingual English and Albanian support.
          </p>
        </div>
      </section>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-64 shrink-0 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab("privacy-policy")}
            className={cn(
              "flex items-center gap-3 w-full text-left px-4 py-3 rounded-lg border font-medium transition-all duration-200",
              activeTab === "privacy-policy"
                ? "bg-[#e8f1fa] border-[#a0c5e8] text-[#1e40af] shadow-sm"
                : "bg-white border-[#dce7f2] text-[#475569] hover:bg-slate-50 hover:border-[#cbd5e1]"
            )}
          >
            <ShieldCheck className={cn("h-5 w-5", activeTab === "privacy-policy" ? "text-[#1e40af]" : "text-[#94a3b8]")} />
            Privacy Policy
          </button>

          <button
            onClick={() => setActiveTab("terms-and-condition")}
            className={cn(
              "flex items-center gap-3 w-full text-left px-4 py-3 rounded-lg border font-medium transition-all duration-200",
              activeTab === "terms-and-condition"
                ? "bg-[#e8f1fa] border-[#a0c5e8] text-[#1e40af] shadow-sm"
                : "bg-white border-[#dce7f2] text-[#475569] hover:bg-slate-50 hover:border-[#cbd5e1]"
            )}
          >
            <FileText className={cn("h-5 w-5", activeTab === "terms-and-condition" ? "text-[#1e40af]" : "text-[#94a3b8]")} />
            Terms & Conditions
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 rounded-xl border border-[#dce7f2] bg-white shadow-sm overflow-hidden flex flex-col">
          {/* Editor Header */}
          <div className="border-b border-[#e2e8f0] px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-50">
            <div>
              <h2 className="text-lg font-semibold text-[#334155]">
                {activeTab === "privacy-policy" ? "Edit Privacy Policy" : "Edit Terms & Conditions"}
              </h2>
              <p className="text-xs text-[#64748b] mt-0.5">
                Save both English &amp; Albanian versions together.
              </p>
            </div>

            <button
              onClick={handleSave}
              disabled={isUpdating || isBusy}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#2f86d8] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#2360a5] focus:outline-none focus:ring-2 focus:ring-[#2f86d8] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Both Languages
            </button>
          </div>

          {/* Bilingual Language Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] bg-[#f8fbff] px-5 py-2.5">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#475569]" />
              <span className="text-xs font-semibold text-[#475569]">Language:</span>
              <div className="flex items-center gap-1.5 ml-1">
                <button
                  type="button"
                  onClick={() => setActiveLang("en")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                    activeLang === "en"
                      ? "bg-[#2563eb] text-white shadow-xs"
                      : "bg-white border border-[#dce7f2] text-[#475569] hover:bg-slate-50"
                  )}
                >
                  <span>🇬🇧 English</span>
                  {contentInEnglish.trim() ? (
                    <span className={cn("h-1.5 w-1.5 rounded-full", activeLang === "en" ? "bg-white" : "bg-emerald-500")} />
                  ) : (
                    <span className="text-[10px] text-amber-500 font-bold">(Empty)</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveLang("sq")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                    activeLang === "sq"
                      ? "bg-[#2563eb] text-white shadow-xs"
                      : "bg-white border border-[#dce7f2] text-[#475569] hover:bg-slate-50"
                  )}
                >
                  <span>🇦🇱 Shqip (Albanian)</span>
                  {contentInAlbanian.trim() ? (
                    <span className={cn("h-1.5 w-1.5 rounded-full", activeLang === "sq" ? "bg-white" : "bg-emerald-500")} />
                  ) : (
                    <span className="text-[10px] text-amber-500 font-bold">(Empty)</span>
                  )}
                </button>
              </div>
            </div>

            <span className="text-[11px] text-[#71879c]">
              Currently editing: <strong>{activeLang === "en" ? "English Content" : "Albanian (Shqip) Content"}</strong>
            </span>
          </div>

          {/* Editor Body */}
          <div className="p-5 flex-1 bg-white relative min-h-[550px]">
            {isBusy ? (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-2 text-[#64748b]">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2f86d8]" />
                  <span className="text-sm font-medium">Loading content...</span>
                </div>
              </div>
            ) : null}

            {/* English Section */}
            <div className={cn("space-y-4", activeLang === "en" ? "block" : "hidden")}>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#475569]">
                  Document Title (English) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={titleInEnglish}
                  onChange={(e) => setTitleInEnglish(e.target.value)}
                  placeholder="e.g. Privacy Policy"
                  className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white placeholder:text-[#9ab0c3]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#475569]">
                  Document Content (English) <span className="text-rose-500">*</span>
                </label>
                <RichTextEditor
                  value={contentInEnglish}
                  onChange={setContentInEnglish}
                  placeholder="Write policy content in English here..."
                  className="h-[460px] mb-12"
                />
              </div>
            </div>

            {/* Albanian Section */}
            <div className={cn("space-y-4", activeLang === "sq" ? "block" : "hidden")}>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#475569]">
                  Titulli i Dokumentit (Shqip / Albanian)
                </label>
                <input
                  type="text"
                  value={titleInAlbanian}
                  onChange={(e) => setTitleInAlbanian(e.target.value)}
                  placeholder="p.sh. Politika e Privatësisë"
                  className="h-9 w-full rounded-lg border border-[#dce7f2] bg-[#f8fbff] px-3 text-xs text-[#3f5f7a] outline-none transition-colors focus:border-[#7fb3e8] focus:bg-white placeholder:text-[#9ab0c3]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#475569]">
                  Përmbajtja e Dokumentit (Shqip / Albanian)
                </label>
                <RichTextEditor
                  value={contentInAlbanian}
                  onChange={setContentInAlbanian}
                  placeholder="Shkruani përmbajtjen e dokumentit në gjuhën shqipe këtu..."
                  className="h-[460px] mb-12"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
