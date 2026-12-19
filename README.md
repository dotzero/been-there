# Been There

![](./public/logo.png)

BeenThere is a simple way to visualize the countries you've visited on an interactive world map.

Select countries, track your travels, and instantly generate a shareable map that others can view with a single link.

## Features

- 🌍 Interactive world map
- ✅ Mark visited countries
- 🔗 Share your map via URL
- 🖼️ Export your map as a PNG image
- 🔒 Fully private — no accounts, no backend, no tracking
- 💾 All data is stored directly in the URL

## Setup

Install dependencies:

```bash
npm install
```

Create a local env file:

```bash
cp .env.example .env
```

Add your public Mapbox token:

```env
MAPBOX_TOKEN=pk.your_public_mapbox_token_here
SITE_URL=https://map.example.com
```

Mapbox public tokens are safe to use in browser apps, but you should restrict the token by allowed URLs in your Mapbox account before publishing.

For social link previews, set `SITE_URL` to your public origin, including the scheme and optional port, without a path. Vite reads it at build time. Docker reads it at container startup, so the same image works on different domains. If omitted, preview URLs are relative and some social networks may not display the image.

## Run with Docker

```bash
docker run -d --rm -p 8080:80 -e MAPBOX_TOKEN=pk.your_public_mapbox_token_here -e SITE_URL=https://map.example.com ghcr.io/dotzero/been-there:latest
```

## Run with Docker Compose

```bash
MAPBOX_TOKEN=pk.your_public_mapbox_token_here SITE_URL=https://map.example.com docker compose up -d
```

## Development

Start the dev server:

```bash
npm run dev
```

## License

[MIT](https://opensource.org/license/mit)
