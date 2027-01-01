Live Demo : https://lyricsavadhut.firebaseapp.com/


## Setup

The site gets its songs from Musixmatch through a small Cloudflare Worker in `proxy/`, so the API key is never in the site's code.

1. Deploy the proxy:

   ```
   cd proxy
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put MUSIXMATCH_API_KEY
   ```

2. Put the URL that `wrangler deploy` prints into `VITE_API_URL` in `.env`.
3. Run `npm run deploy` from the project root to publish the site.

To run it all locally, create `proxy/.dev.vars` containing `MUSIXMATCH_API_KEY=<your key>`, run `npx wrangler dev` in `proxy/`, then start the site with `VITE_API_URL=http://localhost:8787 npm start`.

Never put the Musixmatch key in `.env`: everything in that file ends up in the public site.
