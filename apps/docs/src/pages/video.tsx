import { Button, Kbd, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, VideoPlayer } from "@animesh9893/quoin-react";
import { VideoLibrary } from "registry/blocks/video-library";
import { VideoSteps } from "registry/blocks/video-steps";
import { runSteps } from "../journeys/apply";
import { media } from "../journeys/parts";
import { Code, PageHeader, Showcase } from "../parts";

const keys = [
  [["Space", "K"], "Play or pause"],
  [["J", "L"], "Back or forward 10 seconds"],
  [["←", "→"], "Back or forward 5 seconds"],
  [["↑", "↓"], "Volume"],
  [["0", "9"], "Jump to 0% through 90%"],
  [["M"], "Mute"],
  [["C"], "Captions"],
  [["F"], "Fullscreen"],
] as const;

export function VideoPage() {
  return (
    <>
      <PageHeader title="Video">
        One player for lessons, screen recordings and live streams. It plays files with the browser's own video element, so there
        is no streaming library to download.
      </PageHeader>

      <Showcase title="Player" description="Try the seek bar, captions, settings and the keys below." item="video-player">
        <VideoPlayer
          {...media}
          title="How an application gets filled in"
          downloadHref={media.src}
          endAction={<Button>Next video</Button>}
          chapters={[
            { time: 0, label: "Opening the form" },
            { time: 10, label: "Attaching files" },
            { time: 13, label: "Longer answers" },
            { time: 22, label: "What to check" },
          ]}
        />
      </Showcase>

      <Showcase title="Video with steps" description="For transcripts, chapters and recorded runs. The list follows the video and jumps to any moment." item="video-steps">
        <VideoSteps {...media} title="Recorded run" steps={runSteps} stepsLabel="What happened" />
      </Showcase>

      <Showcase title="Library" description="Half-watched videos come first." item="video-library">
        <VideoLibrary
          title="More videos"
          videos={[
            { id: "1", title: "How an application gets filled in", href: "#video", duration: 30, watched: 13, poster: media.poster, detail: "Recorded today" },
            { id: "2", title: "Writing a clear CV", href: "#video", duration: 412, watched: 412, detail: "Lesson 1" },
            { id: "3", title: "Preparing for the interview", href: "#video", duration: 655, detail: "Lesson 3" },
          ]}
        />
      </Showcase>

      <Showcase title="When it can't play" description="A video that is still being made, and one that fails to load.">
        <div className="grid gap-4 md:grid-cols-2">
          <VideoPlayer title="Recording in progress" pending="Recording now. The video is ready when the run finishes." />
          <VideoPlayer title="Missing video" src="./media/missing.webm" />
        </div>
      </Showcase>

      <Showcase title="Keys" description="They work while the player has focus, so they never get in the way of typing.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Key</TableHead>
              <TableHead>What it does</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {keys.map(([names, does]) => (
              <TableRow key={does}>
                <TableCell>
                  <span className="flex gap-1">
                    {names.map((name) => (
                      <Kbd key={name}>{name}</Kbd>
                    ))}
                  </span>
                </TableCell>
                <TableCell>{does}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Showcase>

      <Showcase title="Use it">
        <Code>{`<VideoPlayer
  title="Lesson 2: Filling in a long application"
  src={[
    { label: "1080p", src: "/lesson-2-1080.mp4" },
    { label: "480p", src: "/lesson-2-480.mp4" },
  ]}
  poster="/lesson-2.webp"
  captions={[{ srcLang: "en", label: "English", src: "/lesson-2.en.vtt" }]}
  startAt={progress.seconds}
  onTimeChange={saveProgress}
  endAction={<ButtonLink href="/lessons/3">Next lesson</ButtonLink>}
/>`}</Code>
      </Showcase>
    </>
  );
}
