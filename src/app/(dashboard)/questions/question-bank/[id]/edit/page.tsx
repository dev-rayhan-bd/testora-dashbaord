import EditQuestionPage from "@/components/questions/add-edit/EditQuestionPage";

export default async function EditQuestionRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditQuestionPage questionId={id} />;
}
