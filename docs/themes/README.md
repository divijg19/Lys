# Theme field guide

| Theme                     | Renderer        | Vista                                  |
| ------------------------- | --------------- | -------------------------------------- |
| [Light](light.md)         | WebGL flight    | Enter the white hole or inspect shards |
| [Dark](dark.md)           | WebGL particles | Drag and burst stars                   |
| [Cyberpunk](cyberpunk.md) | WebGL city      | Reach the terrace                      |
| [Ethereal](ethereal.md)   | WebGL membrane  | Call a koi                             |
| [Horizon](horizon.md)     | Canvas 2D       | Watch the local day unshaded           |
| [Mirage](mirage.md)       | CSS             | Reveal the shimmering light            |
| [Simple](simple.md)       | Semantic CSS    | Ends at Contact                        |

`src/lib/themes.ts` defines names, icons and scene keys. `ThemeProvider` persists
the selection under `Lys`. `ThemeBackground` matches it to `themeScenes.tsx` and
keeps a CSS fallback behind every dynamic scene. Low data bypasses scenes;
missing WebGL2 leaves Horizon and Mirage available. On context loss the WebGL
canvas marks its layer lost until restoration. Reduced motion holds a still
composition and suppresses the extra scrolling range.

See [Vista thresholds](../ARCHITECTURE.md#theme-vistas) and [Storybook](../STORYBOOK.md).
Check keyboard navigation, touch scrolling, narrow screens and the reduced
states. With production running, run `bun run test:e2e:vistas` for transitions
and scene interactions. Set `BASE_URL` if the origin differs from localhost:3000.
