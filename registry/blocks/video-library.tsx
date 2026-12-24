import { formatVideoTime } from "@animesh9893/quoin-react";
import { Check, Play } from "lucide-react";

export interface LibraryVideo {
  id: string;
  title: string;
  href: string;
  /** Seconds. */
  duration: number;
  /** Seconds watched so far. */
  watched?: number;
  poster?: string;
  /** One short line, such as the course or the date. */
  detail?: string;
}

export interface VideoLibraryProps {
  title: string;
  videos: ReadonlyArray<LibraryVideo>;
  /** Intercept navigation for client-side routers. */
  onOpen?: (video: LibraryVideo) => void;
}

/** A video is finished when only the credits are left. */
const isDone = (video: LibraryVideo) => (video.watched ?? 0) >= video.duration * 0.95;
const isStarted = (video: LibraryVideo) => (video.watched ?? 0) > 0 && !isDone(video);

function VideoCard({ video, onOpen }: { video: LibraryVideo; onOpen?: VideoLibraryProps["onOpen"] }) {
  const done = isDone(video);
  return (
    <a
      href={video.href}
      onClick={(event) => {
        if (!onOpen || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        onOpen(video);
      }}
      className="group flex flex-col gap-2 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <span className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-muted text-muted-foreground shadow-card">
        {video.poster ? <img src={video.poster} alt="" loading="lazy" className="size-full object-cover" /> : <Play className="size-6" />}
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-medium tabular-nums text-white">
          {done && <Check className="size-3" />}
          {done ? "Watched" : isStarted(video) ? `${formatVideoTime(video.duration - video.watched!)} left` : formatVideoTime(video.duration)}
        </span>
        {isStarted(video) && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-black/40">
            <span className="block h-full bg-signal" style={{ width: `${(video.watched! / video.duration) * 100}%` }} />
          </span>
        )}
      </span>
      <span>
        <span className="line-clamp-2 text-sm font-medium group-hover:underline">{video.title}</span>
        {video.detail && <span className="block text-sm text-muted-foreground">{video.detail}</span>}
      </span>
    </a>
  );
}

/** Videos to pick from. Half-watched ones come first, under their own heading. */
export function VideoLibrary({ title, videos, onOpen }: VideoLibraryProps) {
  const groups = [
    { label: "Continue watching", items: videos.filter(isStarted) },
    { label: title, items: videos.filter((video) => !isStarted(video)) },
  ];
  return (
    <div className="flex flex-col gap-8">
      {groups.map(
        ({ label, items }) =>
          items.length > 0 && (
            <section key={label} aria-label={label} className="flex flex-col gap-3">
              <h2 className="font-semibold">{label}</h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(14rem,100%),1fr))] gap-x-4 gap-y-6">
                {items.map((video) => (
                  <VideoCard key={video.id} video={video} onOpen={onOpen} />
                ))}
              </div>
            </section>
          ),
      )}
    </div>
  );
}
