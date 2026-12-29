import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import { siteConfig } from '@/siteConfig';
import TimelineClient from '@/components/TimelineClient';
import { ToastProvider } from '@/components/ToastProvider';
import { listPosts } from '@/lib/posts';

export const metadata = {
  title: '博客 | ' + siteConfig.title,
  description: '沿着时间线读文章，在摘抄夹里重读喜欢的段落。',
};

export default function Timeline() {
  return (
    <ToastProvider>
      <div className="min-h-screen relative pb-24">
        <Navbar />
        <PageTransition>
          <TimelineClient posts={listPosts()} />
        </PageTransition>
      </div>
    </ToastProvider>
  );
}
