import fs from 'node:fs';
import path from 'node:path';
import Navbar from '@/components/Navbar';
import PageTransition from '@/components/PageTransition';
import PixelTitle from '@/components/PixelTitle';
import CodexUsage from '@/components/CodexUsage';
import ContactCard from '@/components/ContactCard';
import AlmanacCard from '@/components/AlmanacCard';
import ProfileCard from '@/components/ProfileCard';
import SiteDashboard from '@/components/SiteDashboard';
import { albums } from '@/data/albums';
import { ToastProvider } from '@/components/ToastProvider';
import GachaMachine from '@/components/toys/GachaMachine';
import MusicRoom from '@/components/toys/MusicRoom';
import LetterShelf from '@/components/reading/LetterShelf';
import { listPosts } from '@/lib/posts';

export default function Home() {
  const allPosts = listPosts();
  const directory = path.join(process.cwd(), 'chatters');
  const chatterCount = fs.existsSync(directory) ? fs.readdirSync(directory).filter(file => file.endsWith('.md')).length : 0;
  const realPhotoCount = albums.reduce((total, album) => total + album.photos.length, 0);

  return (
    <ToastProvider>
      <div className="min-h-screen relative pb-10">
        <Navbar posts={allPosts} />
        <PageTransition>
          <div className="w-full max-w-6xl mx-auto mt-[76px] md:mt-24 px-4 sm:px-6 lg:px-10 relative z-10">
            <main className="flex flex-col gap-5 md:gap-6 w-full" id="main">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 w-full">
                <div className="lg:col-span-7 flex flex-col">
                  <ProfileCard postCount={allPosts.length} chatterCount={chatterCount} photoCount={realPhotoCount} />
                </div>
                <div className="lg:col-span-5 flex flex-col max-lg:order-last">
                  <ContactCard />
                </div>
                {allPosts.length > 0 && (
                  <div className="lg:col-span-12 min-w-0">
                    <LetterShelf posts={allPosts.slice(0, 4)} />
                  </div>
                )}
              </div>

              <div className="w-full rounded-3xl bg-slate-900/75 backdrop-blur-md border border-white/20 shadow-xl px-6 py-5 text-center text-white font-bold tracking-wider">保持好奇，慢慢创造。<span className="ml-4 text-indigo-200">✧</span></div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-stretch">
                <div className="lg:col-span-5 min-w-0"><GachaMachine /></div>
                <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
                  <MusicRoom />
                  <AlmanacCard />
                </div>
              </div>

              <CodexUsage />
              <PixelTitle />

              {/* 底部数据面板 */}
              <div className="w-full mt-4"><SiteDashboard/></div>
            </main>
          </div>
        </PageTransition>
      </div>
    </ToastProvider>
  );
}
