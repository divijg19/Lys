import type { Meta, StoryObj } from "@storybook/nextjs-vite";
export default { title: "Foundations" } satisfies Meta;
export const Palette: StoryObj = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      {[
        "background",
        "card",
        "primary",
        "secondary",
        "accent",
        "muted",
        "destructive",
        "border",
      ].map((token) => (
        <div key={token}>
          <div
            className="h-16 w-32 rounded-lg border"
            style={{ background: `hsl(var(--${token}))` }}
          />
          {token}
        </div>
      ))}
    </div>
  ),
};
export const Typography: StoryObj = {
  render: () => (
    <article className="space-y-5">
      <h1 className="text-5xl font-bold">Divij Ganjoo</h1>
      <h2 className="text-3xl">Selected work</h2>
      <p>Software Developer</p>
      <code className="font-mono text-muted-foreground">divijganjoo.me</code>
    </article>
  ),
};
export const Spacing: StoryObj = {
  render: () => (
    <div className="space-y-4">
      {[4, 8, 12, 16, 24, 32, 48, 64].map((px) => (
        <div
          key={px}
          className="flex gap-4"
        >
          <span
            className="bg-primary"
            style={{ width: px }}
          />
          {px}px
        </div>
      ))}
    </div>
  ),
};
