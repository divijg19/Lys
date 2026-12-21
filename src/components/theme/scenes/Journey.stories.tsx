import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef } from "react";
import { deriveDayPhase } from "@/lib/day";
import { compose, nextPhase, scenes, travelSeconds } from "./horizon/journey";
import { bay, runUp, solarSky, sun } from "./horizon/paint";
import {
  bridgeDeck,
  bridgeDepth,
  bridgeLamps,
  cafe,
  crossing,
  laneY,
  person,
  servicePose,
  streetPose,
  terrace,
} from "./horizon/sprites";
import { coachLength, passengerPose, railway, railY, trainPose } from "./horizon/train";

function Review({
  minutes,
  seconds,
  progress,
  portrait,
  layer,
  zoom,
  grayscale,
  guides,
  speed,
  minutesPerSecond,
  background,
  onionSkin,
}: {
  minutes: number;
  seconds: number;
  progress: number;
  portrait: boolean;
  layer: string;
  zoom: number;
  grayscale: boolean;
  guides: boolean;
  speed: number;
  minutesPerSecond: number;
  background: string;
  onionSkin: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const phase = deriveDayPhase(minutes / 60);
  const compare = layer === "Station comparison";
  const next = compare ? "late-night" : nextPhase(phase);
  const tall = layer === "Passage" || ((compare || layer === "Composition") && portrait);
  useEffect(() => {
    const c = canvas.current?.getContext("2d");
    if (!c) return;
    let stopped = false;
    let timer = 0;
    const image = async (name: string) => {
      const img = new Image();
      img.src = `/themes/horizon/${name}.webp`;
      await img.decode();
      return img;
    };
    const pair = async (name: string) => {
      const [sky, land] = await Promise.all([image(`${name}-sky`), image(name)]);
      return { sky, land };
    };
    const transition = layer === "Composition" && progress > 0;
    const current = pair(compare ? "afternoon" : phase);
    Promise.all([current, compare || transition ? pair(next) : current]).then(([a, b]) => {
      if (stopped) return;
      const start = performance.now();
      function draw(c: CanvasRenderingContext2D) {
        if (stopped) return;
        const elapsed = (speed * (performance.now() - start)) / 1000;
        const t = seconds + elapsed;
        const local = ((minutes % 240) + elapsed * minutesPerSecond) % 240;
        const time = minutes - (minutes % 240) + local;
        const dawn = phase === "early-morning";
        const solar = dawn || phase === "evening";
        const rail = phase === "late-night" || phase === "afternoon";
        c.clearRect(0, 0, c.canvas.width, c.canvas.height);
        c.imageSmoothingEnabled = false;
        if (compare) {
          const split = Math.round(progress * c.canvas.width);
          const get = (key: string) => (key === "afternoon" ? a : b);
          compose(c, get, { phase: "afternoon", minutes: 855 }, t);
          c.save();
          c.beginPath();
          c.rect(0, 0, split, c.canvas.height);
          c.clip();
          compose(c, get, { phase: "late-night", minutes: 100 }, t);
          c.restore();
        } else if (layer === "Passage") c.drawImage(a.sky, 640, 0, 256, 648, 32, 0, 256, 648);
        else if (layer === "Exposure")
          c.drawImage(a.land, 0, a.land.naturalHeight - 360, 640, 360, 0, 0, 640, 360);
        else if (layer === "Actors") {
          const rows = phase === "morning" ? 9 : rail ? 5 : 1;
          const spacing = phase === "morning" ? 40 : 50;
          const scale = phase === "morning" ? 0.59 : 0.76;
          for (let row = 0; row < rows; row++) {
            const seated = phase === "morning" ? [0, 1, 4, 5].includes(row) : rail && row === 2;
            const count = seated ? 8 : phase === "morning" && (row === 3 || row === 7) ? 13 : 14;
            const stepping = rail && row >= 3;
            const cycle = stepping || seated ? count : 12;
            const frame = Math.floor(t * (seated ? 3 : stepping ? 4 / 0.7 : 12)) % cycle;
            const y = spacing - 4 + row * spacing;
            if (onionSkin) {
              c.globalAlpha = 0.25;
              person(c, a.land, row, (frame + cycle - 1) % cycle, 28, y, scale);
              c.globalAlpha = 1;
            }
            person(c, a.land, row, frame, 28, y, scale);
            for (let j = 0; j < count; j++) person(c, a.land, row, j, 72 + j * 42, y, scale);
            if (guides) {
              c.fillStyle = "#44efbe";
              c.fillRect(0, y, 640, 1);
              for (let j = 0; j < count; j++) c.fillRect(72 + j * 42, y - 3, 1, 6);
            }
          }
        } else if (layer === "Subjects") {
          if (phase === "morning") cafe(c, a.land, t, 0.5, false);
          else if (phase === "early-morning") crossing(c, a.land, t, 0.5);
          else if (phase === "afternoon" || phase === "late-night")
            railway(c, a.land, t, phase === "late-night", time);
          else bay(c, a.land, phase === "night", t, 0.5);
        } else if (layer === "Landscape" || layer === "Sky") {
          if (layer === "Sky" && solar) solarSky(c, dawn, local);
          c.drawImage(layer === "Sky" ? a.sky : a.land, 0, 0, 640, 360, 0, 0, 640, 360);
        } else
          compose(
            c,
            (key) => (key === phase ? a : b),
            { phase, minutes: time },
            t,
            transition ? { phase: next, minutes: scenes[next].minutes } : undefined,
            progress === 0 ? 0 : Math.min(1, progress + elapsed / travelSeconds[phase])
          );
        if (guides && layer !== "Passage" && layer !== "Actors") {
          c.save();
          if (tall) c.translate(160 - scenes[compare ? "afternoon" : phase].center, 144);
          c.strokeStyle = "#54ffcd";
          c.lineWidth = 1;
          const y =
            rail || compare
              ? 161
              : phase === "morning"
                ? 161
                : phase === "early-morning"
                  ? 183
                  : 175;
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(640, y);
          if (rail || compare) {
            const seatX = 116 + (tall ? 96 : 0);
            c.strokeRect(seatX - 2, 287, 4, 4);
            for (const v of [275, 282, 289]) {
              c.moveTo(seatX - 27, v);
              c.lineTo(seatX + 40, v + 8);
            }
            c.strokeRect(seatX + 53, 291, 27, 30);
            c.strokeRect(278, 63, 4, 4);
            const { x, t: stationTime } = trainPose(t);
            if (stationTime >= 31 && stationTime <= 51) {
              const sill = x - 54;
              const inward = stationTime >= 41;
              const passenger = passengerPose(
                inward ? 51 - stationTime : stationTime - 31,
                inward,
                tall
              );
              c.strokeRect(sill - 15, railY(sill) - 86, 31, 67);
              for (let j = 0; j <= 3; j++) {
                c.moveTo(sill - 16, railY(sill) - 23 + j * 10);
                c.lineTo(sill + 16, railY(sill) - 19 + j * 10);
              }
              c.strokeRect(sill + passenger.x - 2, railY(sill) + passenger.y - 2, 4, 4);
            }
            for (let i = 0; i < 3; i++) {
              const left = x - 256 - i * coachLength;
              for (const axle of [14, 44, 206, 236])
                c.strokeRect(left + axle - 2, railY(left) + Math.round(axle / 8) - 2, 4, 4);
            }
            for (const y of [74, 215, 224, 242]) {
              c.moveTo(0, y);
              c.lineTo(640, y + 80);
            }
            for (const x of [100, 230, 340, 525]) {
              c.moveTo(x, 224 + x / 8);
              c.lineTo(x + 32, 219 + x / 8);
            }
          } else if (solar) {
            const { x, y, radius, horizon } = sun(dawn, local);
            c.moveTo(x + radius, y);
            c.arc(x, y, radius, 0, Math.PI * 2);
            c.moveTo(x, horizon);
            c.lineTo(x, 296);
            if (dawn) {
              for (const edge of [bridgeDeck, laneY]) {
                c.moveTo(0, edge(0));
                for (let u = 1; u <= 297; u++) c.lineTo(u, edge(u));
              }
              c.moveTo(0, 183 + bridgeDepth(0));
              c.lineTo(274, 183 + bridgeDepth(274));
              c.strokeRect(292, 139, 10, 12);
              c.moveTo(499, 134);
              c.lineTo(540, 82);
              c.lineTo(581, 134);
              c.lineTo(640, 140);
              c.moveTo(540, 82);
              c.lineTo(640, 101);
              for (const [u, h] of bridgeLamps) {
                c.strokeRect(u - 3, bridgeDeck(u) - h, 6, h);
                c.moveTo(u, bridgeDeck(u));
                c.lineTo(u, 183 + bridgeDepth(u));
              }
            } else {
              c.moveTo(278, 235);
              c.lineTo(84, 360);
              c.moveTo(185, 295);
              c.lineTo(216, 275);
              c.lineTo(234, 275);
              c.lineTo(203, 295);
              c.closePath();
              c.moveTo(235, 321);
              c.lineTo(269, 299);
              c.lineTo(286, 299);
              c.lineTo(252, 321);
              c.closePath();
              for (const key of ["front", "wet"] as const) {
                c.moveTo(236, runUp(236, t)[key]);
                for (let u = 238; u < 640; u += 2) c.lineTo(u, runUp(u, t)[key]);
              }
            }
          } else if (phase === "morning") {
            c.strokeRect(178, 170, 41, 64);
            c.moveTo(157, 232);
            for (const step of [1.5, 3, 6]) {
              const { x, y } = servicePose(step);
              c.lineTo(x, y);
            }
            c.moveTo(366, 194);
            for (let time = 1.1; time < 24; time += 0.25) {
              const { x, y } = streetPose(time, tall);
              c.lineTo(x, y);
            }
            for (const time of [3, 7, 11.65, 15]) {
              const { x, y, scale } = streetPose(time, tall);
              c.strokeRect(x - 14 * scale, y - 58 * scale, 28 * scale, 58 * scale);
            }
            for (const [x, y, s] of terrace(tall)) {
              c.strokeRect(x - 52 * s, y - 22 * s, 104 * s, 22 * s);
              for (const side of [-1, 1]) c.strokeRect(x + side * 36 * s - 2, y - 22 * s - 2, 4, 4);
            }
            for (const slope of [-0.83, -0.78, -0.74]) {
              c.moveTo(400, 161);
              const bottom = tall ? 504 : 360;
              c.lineTo(400 + (bottom - 161) * slope, bottom);
            }
            for (let x = -160; x <= 960; x += 80) {
              c.moveTo(400, 161);
              c.lineTo(x, 360);
            }
          } else if (phase === "night") {
            for (const [u, v, w] of [
              [194, 161, 5],
              [184, 178, 7],
              [153, 211, 10],
              [181, 230, 14],
              [249, 266, 23],
              [156, 313, 44],
              [216, 360, 97],
            ]) {
              c.moveTo(u - w, v);
              c.lineTo(u + w, v);
            }
          }
          c.stroke();
          c.restore();
        }
        if (
          speed &&
          (!progress || layer !== "Composition" || progress + elapsed / travelSeconds[phase] < 1)
        )
          timer = window.setTimeout(() => draw(c), 1000 / (rail || compare ? 32 : 24));
      }
      draw(c);
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [
    phase,
    compare,
    next,
    minutes,
    seconds,
    progress,
    layer,
    guides,
    speed,
    tall,
    minutesPerSecond,
    onionSkin,
  ]);
  return (
    <canvas
      ref={canvas}
      aria-label={`${scenes[phase].name}: ${layer}${tall ? ", portrait" : ""}`}
      width={tall ? 320 : 640}
      height={tall ? 648 : 360}
      style={{
        width: (tall ? 320 : 640) * zoom,
        filter: grayscale ? "grayscale(1)" : undefined,
        background:
          background === "checkerboard"
            ? "repeating-conic-gradient(#999 0 25%,#ddd 0 50%) 0/16px 16px"
            : background,
      }}
      className="mx-auto h-auto max-w-none [image-rendering:pixelated]"
    />
  );
}

export default {
  title: "Experiences/Horizon art review",
  component: Review,
  parameters: { layout: "fullscreen" },
  argTypes: {
    minutes: { control: { type: "range", min: 0, max: 1439, step: 1 } },
    seconds: { control: { type: "range", min: 0, max: 94, step: 1 / 24 } },
    progress: {
      control: { type: "range", min: 0, max: 1, step: 0.01 },
      description: "Advance the passage, or slide the night view over the day station.",
    },
    layer: {
      control: "select",
      options: [
        "Composition",
        "Station comparison",
        "Landscape",
        "Sky",
        "Passage",
        "Exposure",
        "Subjects",
        "Actors",
      ],
    },
    background: {
      control: "select",
      options: ["checkerboard", "black", "white", "magenta", "lime"],
    },
    minutesPerSecond: {
      control: "radio",
      options: [0, 1, 5, 20],
      description: "Local minutes per playback second. Set speed above zero to animate.",
    },
    onionSkin: { if: { arg: "layer", eq: "Actors" } },
    zoom: { control: "radio", options: [1, 2, 3, 4, 8] },
    speed: { control: "radio", options: [0, 0.25, 0.5, 1] },
  },
  args: {
    minutes: 840,
    seconds: 0,
    progress: 0,
    portrait: false,
    layer: "Composition",
    grayscale: false,
    guides: false,
    zoom: 1,
    speed: 0,
    background: "checkerboard",
    minutesPerSecond: 0,
    onionSkin: false,
  },
} satisfies Meta<typeof Review>;
type Story = StoryObj<typeof Review>;
export const Journey: Story = {};
export const StationComparison: Story = {
  args: { layer: "Station comparison", progress: 0.5, seconds: 1.4 },
};
export const Alighting: Story = { args: { seconds: 3.5, speed: 0.5, zoom: 2 } };
export const Boarding: Story = { args: { minutes: 100, seconds: 15, speed: 0.5, zoom: 2 } };
export const Reader: Story = { args: { minutes: 100, seconds: 1.4, zoom: 2, portrait: true } };
export const CoffeeBreak: Story = { args: { minutes: 855, seconds: 1.4, zoom: 2, portrait: true } };
export const PassengerPoses: Story = {
  args: { layer: "Actors", seconds: 0.5, onionSkin: true, zoom: 2, speed: 0.25 },
};
export const BridgeConstruction: Story = {
  args: { minutes: 392, seconds: 10, guides: true, zoom: 2 },
};
export const Sunrise: Story = { args: { minutes: 350, minutesPerSecond: 5, speed: 1 } };
export const FirstLight: Story = { args: { minutes: 375, portrait: true } };
export const StreetDepth: Story = { args: { minutes: 585, seconds: 11.65, guides: true, zoom: 2 } };
export const Uphill: Story = { args: { minutes: 585, seconds: 31, speed: 0.5, zoom: 2 } };
export const QuayTurn: Story = { args: { minutes: 585, seconds: 42, speed: 0.5, zoom: 2 } };
export const RearCab: Story = { args: { minutes: 855, seconds: 42, zoom: 2 } };
export const TailLamp: Story = { args: { minutes: 100, seconds: 42, zoom: 2 } };
export const EveningWater: Story = { args: { minutes: 960, minutesPerSecond: 5, speed: 1 } };
export const MoonlitBench: Story = { args: { minutes: 1340, seconds: 8, zoom: 2 } };
export const WaiterService: Story = { args: { minutes: 585, seconds: 1, speed: 0.5, zoom: 2 } };
export const BridgeLanding: Story = { args: { minutes: 392, seconds: 23, speed: 0.5, zoom: 2 } };
export const MillAndValley: Story = { args: { minutes: 435, layer: "Landscape", zoom: 2 } };
export const BeforeDawn: Story = { args: { minutes: 310, seconds: 18, zoom: 2 } };
export const FrontCab: Story = { args: { seconds: 1, zoom: 2 } };
export const PlatformBench: Story = { args: { minutes: 855, seconds: 1.5, zoom: 2, guides: true } };
export const MillRoof: Story = { args: { minutes: 392, seconds: 4, zoom: 2, guides: true } };
export const StairContacts: Story = { args: { seconds: 4.5, guides: true, speed: 0.25, zoom: 2 } };
export const Terrace: Story = { args: { minutes: 1065, seconds: 6, guides: true, zoom: 2 } };
export const BeachLanding: Story = { args: { minutes: 1132, portrait: true, speed: 0.5 } };
export const BeachDeparture: Story = {
  args: { minutes: 1132, seconds: 18, portrait: true, speed: 1 },
};
export const BakeryStreet: Story = {
  args: { minutes: 585, seconds: 14, portrait: true, speed: 1 },
};
export const PortraitAlighting: Story = {
  args: { minutes: 855, seconds: 3, portrait: true, speed: 0.5 },
};
export const PortraitBoarding: Story = {
  args: { minutes: 100, seconds: 13, portrait: true, speed: 0.5 },
};
export const LighthouseWalk: Story = { args: { minutes: 1340, guides: true, zoom: 2 } };
export const MoonlitPortrait: Story = { args: { minutes: 1340, portrait: true, speed: 0.5 } };
export const CloudStudies: Story = {
  args: { layer: "Sky" },
  render: (args) => (
    <div className="grid gap-4 p-4">
      {Object.values(scenes).map((scene) => (
        <figure key={scene.name}>
          <figcaption className="mb-2 font-semibold">{scene.name}</figcaption>
          <Review
            {...args}
            minutes={scene.minutes}
          />
        </figure>
      ))}
    </div>
  ),
};
