import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Contact } from "@/components/sections/Contact";

const meta: Meta = {
  title: "Sections/Contact",
  component: Contact,
  parameters: { layout: "fullscreen" },
};
export default meta;

export const Default: StoryObj = { render: () => <Contact /> };
function submission(result: "loading" | "success" | "error"): StoryObj {
  return {
    ...Default,
    beforeEach: () => {
      const original = window.fetch;
      window.fetch = (url, options) =>
        url === "/api/contact"
          ? result === "loading"
            ? new Promise<Response>(() => {})
            : Promise.resolve(new Response(null, { status: result === "success" ? 200 : 503 }))
          : original(url, options);
      return () => {
        window.fetch = original;
      };
    },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.type(await canvas.findByPlaceholderText("Your Name"), "Ada Lovelace");
      await userEvent.type(canvas.getByPlaceholderText("your@email.com"), "ada@example.org");
      await userEvent.type(
        canvas.getByPlaceholderText("Your message..."),
        "Hello from the portfolio."
      );
      await userEvent.click(canvas.getByRole("button", { name: /send/i }));
      if (result === "loading")
        await expect(await canvas.findByRole("button", { name: "Sending message" })).toBeDisabled();
      else {
        const target =
          result === "success"
            ? await canvas.findByRole("heading", { name: "Thank You!" })
            : await canvas.findByRole("button", { name: "Try Again" });
        await waitFor(() => expect(target).toHaveFocus());
      }
    },
  };
}
export const Loading = submission("loading");
export const Success = submission("success");
export const ErrorResponse = submission("error");
export const Validation: StoryObj = {
  ...Default,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = await canvas.findByPlaceholderText("Your Name");
    await userEvent.click(canvas.getByRole("button", { name: /send/i }));
    await waitFor(() => expect(name).toHaveAttribute("aria-invalid", "true"));
  },
};
