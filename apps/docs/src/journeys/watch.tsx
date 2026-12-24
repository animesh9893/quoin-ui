import { Button, Text } from "@animesh9893/quoin-react";
import { VideoLibrary } from "registry/blocks/video-library";
import { VideoSteps } from "registry/blocks/video-steps";
import type { JourneyScreen } from "registry/blocks/wireframe";
import { runSteps } from "./apply";
import { media, Screen } from "./parts";

const chapters = [
  { time: 0, label: "Opening the form" },
  { time: 10, label: "Attaching files" },
  { time: 13, label: "Longer answers" },
  { time: 22, label: "What to check" },
];

export const watchScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "library", title: "Choose", device: "phone",
    wants: "Where was I?",
    shows: ["Half-watched videos, with the time left", "New videos, with their length", "Watched ones, marked"],
    otherwise: "A missing picture gets a plain tile. Pictures load as they scroll into view.",
    blocks: ["video-library"],
    render: (go) => (
      <Screen title="Lessons">
        <VideoLibrary
          title="All lessons"
          onOpen={() => go("watch")}
          videos={[
            { id: "1", title: "Filling in a long application", href: "#wireframes", duration: 30, watched: 13, poster: media.poster, detail: "Lesson 2" },
            { id: "2", title: "Writing a clear CV", href: "#wireframes", duration: 412, watched: 412, detail: "Lesson 1" },
            { id: "3", title: "Preparing for the interview", href: "#wireframes", duration: 655, detail: "Lesson 3" },
          ]}
        />
      </Screen>
    ),
  },
  {
    id: "watch", title: "Watch", device: "phone",
    wants: "Let me get on with it.",
    shows: ["The video, from where you stopped", "Play, 10 seconds back and forward, captions, fullscreen", "The transcript, following along", "The next lesson"],
    otherwise: "Loading shows a spinner after a moment. A failed video offers Try again and keeps the place.",
    blocks: ["video-steps", "VideoPlayer"],
    render: (go) => (
      <Screen title="Filling in a long application" back={() => go("library")}>
        <VideoSteps
          {...media}
          title="Filling in a long application"
          startAt={13}
          chapters={chapters}
          steps={runSteps.map(({ id, time, label }) => ({ id, time, label }))}
          stepsLabel="Transcript"
          endAction={<Button onClick={() => go("library")}>Next lesson</Button>}
        />
      </Screen>
    ),
  },
  {
    id: "desktop", title: "On a desktop", device: "desktop", address: "learn.example.com/lessons/2",
    wants: "Can I find that one part again?",
    shows: ["The video, larger", "The transcript beside it", "Chapters in the seek bar", "Speed, captions, keep on top"],
    otherwise: "Every control has a key, so the mouse is optional.",
    blocks: ["video-steps", "VideoPlayer"],
    render: () => (
      <Screen title="Filling in a long application">
        <VideoSteps
          {...media}
          title="Filling in a long application"
          chapters={chapters}
          defaultCaptions="en"
          steps={runSteps.map(({ id, time, label, detail }) => ({ id, time, label, detail }))}
          stepsLabel="Transcript"
          downloadHref={media.src}
        />
        <Text variant="small" muted>Lesson 2 of 3</Text>
      </Screen>
    ),
  },
];
