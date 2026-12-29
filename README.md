# nicolevanderhoeven.com

Hugo site, built with `hugo --minify` (Hugo 0.169.0 extended) and deployed by `.github/workflows/deploy.yml`.

## Theme

The site uses its own theme, `themes/red-thread` ("The Red Thread"): an indie-magazine layout with light and dark colour schemes (the visitor's system setting until they pick one with the toggle in the top strip; the choice is saved in the browser, and `?theme=light` or `?theme=dark` forces one). There is no Node toolchain: CSS and JS go through Hugo Pipes (`themes/red-thread/assets/`), and the fonts (Young Serif, Atkinson Hyperlegible Next, JetBrains Mono) are self-hosted Latin subsets in `themes/red-thread/static/fonts/`, with their SIL Open Font Licences in `LICENSES.txt` there.

Things the theme does for you, without front matter:

- **Kinds.** Each post is labelled Writing, Video, Livestream, Talk (or Podcast) or Short from its tags and embeds (`themes/red-thread/layouts/partials/kind.html`); the blog's type filters use the same labels.
- **Home page.** Newest thing wins: the cover story is the newest entry of any kind (writing, video, livestream, talk, short). A post can pin itself as the cover with `featured: true` in its front matter (the newest featured post wins); remove the flag to go back to the newest-entry rule. The cover reads headline, teaser, image (or the video, embedded large, for a video cover; a post with a front matter `image`/`images` and no `video` tag covers as writing with its image shown whole (uncropped, at its natural aspect ratio), even if it embeds a recording, and shows only the subtitle as the teaser), then a "Read more" link ("Watch on the post" for a video); the headline and image link to the post; writing needs 400 words or more, so short "Originally posted here" stubs never take the cover. *Fresh off the press* and *On screen* (the newest posts with a `{{< youtube >}}` embed) leave out the cover, so nothing shows twice; *On stage* is the latest year's list on the Speaking page.
- **Posts.** An opening italic line becomes the deck under the title; a title with a colon gets the part after the colon as a red subtitle; posts with three or more `##` sections get the "In this story" outline; an italic line right under a standalone image becomes its "Fig. N" caption; "Step N: …" headings get a step number.
- **Share image.** The `og:image` / `twitter:image` is the post's front matter `images`, else `image`, else the thumbnail of its first `{{< youtube >}}` embed (`i.ytimg.com/vi/ID/hqdefault.jpg`), else the site default.
- **Shortcodes.** `youtube` shows a thumbnail and loads the player only when clicked; `rawhtml` is unchanged (an iframe from `/minimystery/` gets a frame); `{{< pullquote >}}…{{< /pullquote >}}` sets a line large.
- **Search.** The blog's search box uses [Pagefind](https://pagefind.app). The deploy and PR workflows build the index after Hugo (`npx -y pagefind@1.6.0 --site public`); run the same locally after `hugo` to try search in a local build.

## Images

Photos under `content/assets` are published as is, so keep them at most 1600 px wide. Enable the pre-commit hook once per clone and it resizes staged JPEG and PNG files for you (macOS, uses `sips`):

    git config core.hooksPath scripts/hooks

To resize files by hand, run `scripts/resize-images.sh FILE...`. The PR workflow fails when an added or changed JPEG or PNG is larger than 1.5 MB and wider than 1600 px, which is exactly what `resize-images.sh` can fix. Other oversized images (GIF, WebP, or JPEG/PNG already 1600 px wide or less) only produce a warning and need manual optimisation.

## Automatic posts

`.github/workflows/auto-posts.yml` runs daily (06:17 UTC) and on demand (Actions tab, "Auto posts", "Run workflow"). It looks for Nicole's new videos and blog posts and opens **one** pull request, titled like "New: 2 videos, 1 blog post", with one post per item. It never merges and never pushes to `master`; the branch is `auto/new-posts`. If nothing is new it does nothing. While the PR is open, each run refreshes it; merge or close it before editing the generated posts by hand, because a later run rebuilds the branch.

What it checks (the PR body lists them again):

- **Grafana channel videos**: the transcripts in [grafana/developer-advocacy](https://github.com/grafana/developer-advocacy/tree/main/transcripts) (public, read through a sparse checkout, no token). A video counts as Nicole's when her name appears in its title, description or summary (case-insensitive, tolerating spacing and spelling variants such as "Nicole Vanderhoeven", "Nicole Vanderhovven" and "nicolevdh"). The transcript text itself is never searched.
- **Nicole's own channel**: the public RSS feed of channel `UCrmQZ9HHnJ2qpd6udc8iYYw` (public videos only).
- **Blog feeds** (`blog_feeds` in `scripts/auto_posts/config.json`): the Grafana Labs blog (`grafana.com/blog/index.xml`, only posts whose author is Nicole), Context Horizon (`contexthorizon.substack.com/feed`, only posts by Nicole) and Grafana Labs Unprompted, the community Medium publication (`medium.com/feed/grafana-labs`, only posts by Nicole, from each item's `dc:creator`). Neither the Grafana blog nor the publication has a per-author feed, and each feed only holds the latest 10 posts, which is plenty for a daily run.

Skipped: anything already on the site (a YouTube video id or a URL that already appears in `content/`), private, deleted or not yet public videos, and anything published before the start date. The start date defaults to the date of the newest post that embeds a YouTube video; override it with `--since YYYY-MM-DD` or the `since` input of the manual run.

Each post copies the format of the existing ones (front matter, `{{< youtube ID >}}` embed, or "Originally posted [here](URL) on Source." for blog posts) and uses only the source's title, date and description or summary: no AI-written text and no API keys. Tags are limited to tags already used on at least two posts, found in the title, description or summary, plus `english`, `video`, `grafana labs`, and `livestream` plus the show name for recognised shows. Descriptions in developer-advocacy are truncated by YouTube (they end in "..."), so edit the intro before merging if you want a fuller one. The home page follows by itself once the PR is merged (the newest video becomes the cover story if it is the newest entry, otherwise it leads *On screen*), so the PR only adds posts.

Setup notes:

- Settings, Actions, General: tick "Allow GitHub Actions to create and approve pull requests".
- PRs opened with the default `GITHUB_TOKEN` do not start the "PR checks" workflow. To get it, add a repository secret `AUTO_POSTS_TOKEN` (a fine-grained token with contents and pull-requests write); the workflow uses it when present.
- Permissions are `contents: write` and `pull-requests: write` only; the third-party action is pinned to a commit SHA.

Run it by hand (Python 3 only, standard library):

    git clone --depth 1 https://github.com/grafana/developer-advocacy.git /tmp/developer-advocacy
    python3 scripts/auto_posts/auto_posts.py --dev-advocacy-dir /tmp/developer-advocacy/transcripts --dry-run
    # drop --dry-run to write the posts; add --since 2026-11-01 to override the start date

Unit tests (matching, de-duplication, post generation):

    python3 -m unittest discover -s scripts/auto_posts/tests -v
