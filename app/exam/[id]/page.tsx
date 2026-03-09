// app/exam/[id]/page.tsx
import ExamPageClient from './exam-page-client';

export default async function ExamPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params;
  
  return <ExamPageClient examId={parseInt(id)} />;
}