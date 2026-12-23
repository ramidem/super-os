import { PastReviewDetail } from '../../../components/tasks/PastReviewDetail';

export default async function PastReviewByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PastReviewDetail reviewId={decodeURIComponent(id)} />;
}
