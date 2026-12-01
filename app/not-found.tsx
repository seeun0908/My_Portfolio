import Link from 'next/link';
import { EmptyState } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="pt-20">
      <EmptyState
        title="페이지를 찾을 수 없어요"
        description="주소가 바뀌었거나 삭제된 페이지예요."
        action={
          <Link href="/" className="text-sm font-semibold underline underline-offset-4">
            홈으로 가기
          </Link>
        }
      />
    </div>
  );
}
