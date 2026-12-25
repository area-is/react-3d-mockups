# Agent instructions

[CONTRIBUTING.md](CONTRIBUTING.md) covers how this repo works. The docs app has
its own [`apps/docs/AGENTS.md`](apps/docs/AGENTS.md) as well.

## Generating images

Make every generated image with OpenAI's GPT Image 2.6:

- `model`: `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare`
- `quality`: `"low"`
- `background`: `"transparent"`, with `output_format` `"png"` or `"webp"`

**Always send the requests through the Batch API (`/v1/batches`) unless told
otherwise**, even for a single image. If a batch is slow or fails, say so and
ask; don't fall back to synchronous requests on your own.

`examples/remotion/scripts/generate-art.py` and
`apps/docs/scripts/generate-feature-art.py` predate this rule and still send
synchronous requests, so don't run them as they are unless told to.

"Generated images" in [CONTRIBUTING.md](CONTRIBUTING.md#generated-images) has
the batch format, the costs and how to prompt for a clean cut-out.
