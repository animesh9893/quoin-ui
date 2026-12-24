// @vitest-environment jsdom
import "./setup";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";
import { formatVideoTime, VideoPlayer } from "../src";

// jsdom has no media playback, so stand in for the parts the player uses.
let paused = true;
beforeEach(() => {
  paused = true;
  const media = HTMLMediaElement.prototype;
  Object.defineProperty(media, "paused", { configurable: true, get: () => paused });
  Object.defineProperty(media, "duration", { configurable: true, get: () => 100 });
  media.play = vi.fn(async function (this: HTMLMediaElement) {
    paused = false;
    fireEvent.play(this);
  });
  media.pause = vi.fn(function (this: HTMLMediaElement) {
    paused = true;
    fireEvent.pause(this);
  });
  media.load = vi.fn();
});

const video = () => document.querySelector("video")!;
const load = () => fireEvent.loadedMetadata(video());

test("formats times", () => {
  expect([5, 75, 3675, NaN].map(formatVideoTime)).toEqual(["0:05", "1:15", "1:01:15", "0:00"]);
});

test("plays, pauses and is named by its title", async () => {
  render(<VideoPlayer title="Lesson 2" src="a.mp4" />);
  load();
  expect(screen.getByRole("region", { name: "Lesson 2" })).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Play video" }));
  await userEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
});

test("keys seek and stay inside the video", () => {
  render(<VideoPlayer title="Lesson" src="a.mp4" />);
  load();
  const player = screen.getByRole("region");
  fireEvent.keyDown(player, { key: "ArrowLeft" });
  expect(video().currentTime).toBe(0);
  fireEvent.keyDown(player, { key: "5" });
  expect(video().currentTime).toBe(50);
  fireEvent.keyDown(player, { key: "l" });
  expect(video().currentTime).toBe(60);
  fireEvent.keyDown(player, { key: "l", ctrlKey: true });
  expect(video().currentTime).toBe(60);
});

test("Space on a focused button presses that button only", async () => {
  render(<VideoPlayer title="Lesson" src="a.mp4" />);
  load();
  screen.getByRole("button", { name: "Mute" }).focus();
  await userEvent.keyboard(" ");
  expect(video().play).not.toHaveBeenCalled();
  expect(video().muted).toBe(true);
});

test("resumes from startAt", () => {
  render(<VideoPlayer title="Lesson" src="a.mp4" startAt={42} />);
  load();
  expect(video().currentTime).toBe(42);
});

test("changing quality keeps the place", async () => {
  render(<VideoPlayer title="Lesson" src={[{ label: "1080p", src: "hd.mp4" }, { label: "480p", src: "sd.mp4" }]} />);
  load();
  fireEvent.keyDown(screen.getByRole("region"), { key: "3" });
  await userEvent.click(screen.getByRole("button", { name: "Settings" }));
  await userEvent.click(screen.getByRole("radio", { name: "480p" }));
  expect(video().getAttribute("src")).toBe("sd.mp4");
  video().currentTime = 0;
  load();
  expect(video().currentTime).toBe(30);
});

test("Escape closes the settings and returns focus", async () => {
  render(<VideoPlayer title="Lesson" src="a.mp4" />);
  load();
  const button = screen.getByRole("button", { name: "Settings" });
  await userEvent.click(button);
  await userEvent.click(screen.getByRole("radio", { name: "1.5×" }));
  expect(video().playbackRate).toBe(1.5);
  await userEvent.keyboard("{Escape}");
  expect(button.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(button);
});

test("a failed video can be retried", async () => {
  render(<VideoPlayer title="Lesson" src="a.mp4" />);
  fireEvent.error(video());
  expect(screen.getByRole("alert").textContent).toContain("didn't load");
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(video().load).toHaveBeenCalled();
  expect(screen.queryByRole("alert")).toBeNull();
});

test("shows the end action, and a message while there is no video", () => {
  const { rerender } = render(<VideoPlayer title="Lesson" src="a.mp4" endAction={<a href="/3">Next lesson</a>} />);
  expect(screen.queryByText("Next lesson")).toBeNull();
  fireEvent.ended(video());
  expect(screen.getByRole("button", { name: "Replay" })).toBeTruthy();
  expect(screen.getByText("Next lesson")).toBeTruthy();
  rerender(<VideoPlayer title="Lesson" pending="Still recording" />);
  expect(screen.getByText("Still recording")).toBeTruthy();
});

test("live streams have no seeking or speed", () => {
  render(<VideoPlayer title="Launch" src="live.m3u8" live />);
  expect(screen.getByText("Live")).toBeTruthy();
  expect(screen.queryByRole("slider", { name: "Position" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Settings" })).toBeNull();
});

test("renders on the server", () => {
  expect(renderToString(<VideoPlayer title="Lesson" src="a.mp4" />)).toContain("<video");
});
