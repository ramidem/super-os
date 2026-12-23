import { WeeklyReviewPage } from '../../../components/tasks/WeeklyReviewPage';

export default async function ReviewByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WeeklyReviewPage week={decodeURIComponent(id)} />;
}
