import { MOTION_SCALES, resolveScaleTokens } from "@manovaspace/tokens";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  cn,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@manovaspace/ui";
import {
  FadeIn,
  RevealOnScroll,
  SlideUp,
  staggerDelay,
  transitionBase,
} from "@manovaspace/ui/motion";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { motion } from "framer-motion";
import { expect, waitFor, within } from "storybook/test";

const meta = {
  title: "Foundations/Motion",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScaleTokens: Story = {
  name: "Motion scales",
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
      {MOTION_SCALES.map((scaleName) => {
        const scale = resolveScaleTokens({
          shape: "default",
          density: "default",
          motion: scaleName,
        });
        return (
          <Card key={scaleName}>
            <CardHeader>
              <CardTitle className="capitalize">{scaleName}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs text-muted-foreground">
              <div>duration: {scale.motionVars.duration}</div>
              <div>slow: {scale.motionVars.durationSlow}</div>
              <div>press: {scale.motionVars.press}</div>
              <div className="break-all">ease: {scale.motionVars.ease}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  ),
};

export const FadeInStory: Story = {
  name: "FadeIn",
  render: () => (
    <FadeIn className="rounded-lg border bg-card p-6">
      <p className="text-sm text-muted-foreground">
        Fade + slight rise on mount. Uses shared <code>easeOut</code> tokens.
      </p>
    </FadeIn>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const el = canvas.getByText(/Fade \+ slight rise/).closest("div");
    await waitFor(() => expect(el && getComputedStyle(el).opacity).toBe("1"));
  },
};

export const SlideUpStory: Story = {
  name: "SlideUp",
  render: () => (
    <SlideUp className="rounded-lg border bg-card p-6">
      <p className="text-sm text-muted-foreground">
        Stronger vertical offset than FadeIn — section entrances.
      </p>
    </SlideUp>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const el = canvas.getByText(/Stronger vertical offset/).closest("div");
    await waitFor(() => expect(el && getComputedStyle(el).opacity).toBe("1"));
  },
};

export const RevealOnScrollStory: Story = {
  name: "RevealOnScroll",
  render: () => (
    <div className="h-64 overflow-y-auto rounded-lg border p-4">
      <div className="h-32" />
      <RevealOnScroll className="rounded-lg border bg-muted/50 p-6">
        <p className="text-sm">Scroll down to reveal this block.</p>
      </RevealOnScroll>
      <div className="h-32" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const el = canvas.getByText(/Scroll down to reveal/).closest("div");
    await waitFor(() => expect(el && getComputedStyle(el).opacity).toBe("1"));
  },
};

export const StaggeredListStory: Story = {
  name: "Staggered list",
  render: () => (
    <div className="grid max-w-md grid-cols-2 gap-3">
      {["Alpha", "Beta", "Gamma", "Delta"].map((label, index) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...transitionBase, delay: staggerDelay(index) }}
          className="rounded-md border bg-card px-4 py-3 text-sm"
        >
          {label}
        </motion.div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const last = canvas.getByText("Delta");
    await waitFor(() => expect(getComputedStyle(last).opacity).toBe("1"));
  },
};

export const MotionVsCssStory: Story = {
  name: "Framer vs CSS",
  render: () => (
    <div className="flex flex-wrap gap-6">
      <FadeIn className="w-48 rounded-lg border bg-card p-4 text-sm">
        <p className="font-medium">Framer (tier B)</p>
        <p className="mt-1 text-muted-foreground">FadeIn on mount</p>
      </FadeIn>
      <Dialog>
        <DialogTrigger
          className={cn(
            "inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm",
          )}
        >
          Open dialog
        </DialogTrigger>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>CSS (tier A)</DialogTitle>
            <DialogDescription>
              Dialog overlay uses tw-animate / Radix animate-in classes.
            </DialogDescription>
          </DialogHeader>
          <Button variant="outline" size="sm">
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByText("FadeIn on mount").closest("div");
    await waitFor(() =>
      expect(card && getComputedStyle(card).opacity).toBe("1"),
    );
  },
};

export const ReducedMotionNote: Story = {
  name: "Reduced motion",
  render: () => (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>prefers-reduced-motion</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        <p>
          Framer helpers respect the user&apos;s reduced-motion preference by
          default. Complex product animations should branch on{" "}
          <code>useReducedMotion()</code> from{" "}
          <code>@manovaspace/ui/motion</code>.
        </p>
      </CardContent>
    </Card>
  ),
};
