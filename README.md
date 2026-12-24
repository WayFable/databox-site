# MI-RA:Datasets

Website for MI-RA:Datasets. No build step: each page is a plain HTML file served as is. `index.html` is the front page, with the studio reel, rooms and uses; detail lives in `catalogue/` (shown as the Data Library), `synthetic/` and `order/`. The old `/studio/` address redirects to `/#studio` (see `vercel.json`). All pages share `assets/site.css` and `assets/site.js`; the script only runs the parts whose elements are on the page. Sample videos and their poster frames are in `media/`. Two small serverless functions in `api/` take capture requests.

## Deploy on Vercel

Import this repository in Vercel as a new project. Leave the framework preset as "Other" with no build command and no output directory. Vercel serves the files in `api/` as functions. Every push to `main` then goes live on its own.

## Motion viewer

`viewer/` is a Three.js viewer for MI-RA:Datasets sample takes, served at `/viewer/` with no build step. To add takes, put a delivery folder (same layout as `samples/databox-capture-2026-12`) in `samples/`, run `python3 -I viewer/tools/build_data.py`, and commit `samples/` and `viewer/`. See `viewer/README.md` for formats and features.

## Multiview

`multiview/` shows one take from sixteen synchronised cameras, served at `/multiview/`. All sixteen views come from one tiled video, `media/multiview-grid.mp4` (4 x 4 cells of 640 x 360, no audio, about 3 MB), so they always show the same frame. Screens narrower than 760 px, or with data saver on, get `media/multiview-grid-sm.mp4` (4 x 4 cells of 480 x 270, about 2.5 MB). The page loads the video only when the player comes near the screen. To swap in another take, rebuild both grids with ffmpeg `xstack` in the same layout and replace them and `media/multiview-poster.jpg` (the first frame at 1280 x 720).

## Taking custom capture orders

The site takes made-to-order requests in three ways, all ending in the same inbox.

- **Order form** (`/order/#order`) posts to `/api/request`. If the inbox isn't set up, or the API can't be reached, it opens the visitor's email app with the request filled in, addressed to mira@ihubiitmandi.in and gagan@ihubiitmandi.in, and shows the text to copy.
- **MCP server** at `/mcp` (served by `api/mcp.js`) lets AI agents such as Claude read what MI-RA:Datasets records and send a request for their user. Tools: `get_databox_overview`, `list_data_streams`, `get_request_options`, `submit_capture_request`. It is stateless Streamable HTTP with JSON responses and no dependencies.
- **Agent-readable files**: `llms.txt` and `databox.json` describe MI-RA:Datasets, the capture classes, formats, robot-ready task types and the request fields.

Shared facts, the eight capture classes, the formats list with their status, and validation live in `lib/databox.js`. Keep the status words honest: mark a class or format `sample` only once its files are public. Keep prices and turnaround out unless MI-RA Lab decides to publish them.

### Set up the request inbox (Google Sheet and email)

1. Follow the steps at the top of `docs/apps-script.gs` to deploy it as a Google Apps Script web app on a new Sheet.
2. In Vercel, add the environment variables `DATABOX_REQUEST_WEBHOOK` (the web app URL) and `DATABOX_WEBHOOK_SECRET` (the same secret as the script), then redeploy.

Each request then becomes a row in the Sheet and an email to `NOTIFY_EMAIL`, with Reply-To set to the requester.

### Try the MCP server

```bash
curl -s https://YOUR-DOMAIN/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

In Claude, add it as a custom connector with the URL `https://YOUR-DOMAIN/mcp`.

### List it in the official MCP registry (optional, public)

`server.json` is ready except for the domain. Replace `REPLACE-WITH-YOUR-DOMAIN` with the live domain, then run `mcp-publisher login github` as a member of the WayFable organisation and `mcp-publisher publish`. The name `io.github.wayfable/databox` needs GitHub sign-in for that organisation; a name on your own domain needs DNS or HTTP proof instead.

### Vercel plan note

Vercel's Hobby plan can't deploy a private repository owned by a GitHub organisation. Make this repository public, move it to a personal account, or use a Pro team.
