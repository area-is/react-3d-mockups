# Agent instructions

[CONTRIBUTING.md](CONTRIBUTING.md) covers how this repo works. The docs app has
its own [`apps/docs/AGENTS.md`](apps/docs/AGENTS.md) as well.

## Pull requests

Always give the user the preview URL once it is available. Cloudflare builds
the docs site for every push to a pull request, and a bot comments on the PR
when the build succeeds. Share the "Pull Request/Branch Preview URL" from that
comment: it stays the same and follows each new push. If the build fails, say
so and link to it instead.

After every push, wait for that commit's build to finish before you end your
turn, so the link you give shows the work you just described. A build takes
a few minutes. If it is still running after ten, give the URL anyway and say
that it does not show the latest push yet.

## Generating images

Make every generated image with OpenAI's GPT Image 2.6:

- `model`: `gpt-image-2.6-sunburst` or `gpt-image-2.6-flare`
- `quality`: `"low"`
- `background`: `"transparent"`, with `output_format` `"png"` or `"webp"`

**Always send the requests through the Batch API (`/v1/batches`) unless told
otherwise**, even for a single image. If a batch is slow or fails, say so and
ask; don't fall back to synchronous requests on your own.

`examples/remotion/scripts/generate-art.py` and
`apps/docs/scripts/generate-feature-art.py` already do all of this. Run them in
the background, since they wait for the batch, and don't pass `--sync` unless
told to.

"Generated images" in [CONTRIBUTING.md](CONTRIBUTING.md#generated-images) has
the batch format, the costs and how to prompt for a clean cut-out.
