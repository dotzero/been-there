#!/bin/sh
set -eu

token=${MAPBOX_TOKEN:-}
json_token=$(printf '%s' "$token" | sed 's/\\/\\\\/g; s/'\''/\\'\''/g')
sed_token=$(printf '%s' "$json_token" | sed 's/[&|]/\\&/g')

site_url=${SITE_URL:-}
site_url=${site_url%/}
if [ -n "$site_url" ] && ! printf '%s\n' "$site_url" | awk 'NR != 1 || !/^https?:\/\/[a-zA-Z0-9.-]+(:[0-9]+)?$/ { exit 1 }'; then
  echo 'SITE_URL must be an HTTP(S) origin without a path' >&2
  exit 1
fi

sed -E -e "s|__MAPBOX_TOKEN__|$sed_token|g" \
  -e "/og:url|og:image|twitter:image/s|content=\"/|content=\"$site_url/|" \
  -e "/rel=\"canonical\"/s|href=\"/|href=\"$site_url/|" \
  -e 's|"url": "/|"url": "'"$site_url"'/|' \
  /etc/been-there.html > /usr/share/nginx/html/index.html
