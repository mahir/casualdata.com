#!/bin/sh
# Upload a day's two page films to Cloudflare R2 and check that casualdata.com can play them.
#   tools/film-upload.sh 2026-12-06
# The films (/<date>/film-wide.mp4 and film-tall.mp4) are git-ignored; the page plays them from
# https://media.casualdata.com/<date>/ (kit/cd.js), the bucket casualdata-media's public address.
# Needs a wrangler login to the casualdata Cloudflare account (as tools/heart/ does). Exits 1 if
# either film is missing, does not upload, or is not served back as video/mp4 with range requests.
set -u
d="${1:-}"
case "$d" in [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]) ;; *) echo "usage: tools/film-upload.sh YYYY-MM-DD" >&2; exit 2 ;; esac
root="$(cd "$(dirname "$0")/.." && pwd)"
ok=0
for cut in wide tall; do
  f="$root/$d/film-$cut.mp4"
  if [ ! -f "$f" ]; then echo "FAIL $d/film-$cut.mp4 is missing" >&2; ok=1; continue; fi
  if ! (cd "$root/tools/heart" && npx --yes wrangler@4.168.0 r2 object put "casualdata-media/$d/film-$cut.mp4" \
        --file "$f" --content-type video/mp4 --cache-control "public, max-age=3600" --remote >/dev/null); then
    echo "FAIL upload of $d/film-$cut.mp4" >&2; ok=1; continue
  fi
  url="https://media.casualdata.com/$d/film-$cut.mp4"
  h="$(curl -s -o /dev/null -w '%{http_code} %{content_type} %{size_download}' -r 0-1023 "$url")"
  case "$h" in
    "206 video/mp4 1024") echo "PASS $url ($(wc -c < "$f" | awk '{printf "%.1f MB", $1/1e6}'))" ;;
    *) echo "FAIL $url answered \"$h\" (want 206 video/mp4 1024)" >&2; ok=1 ;;
  esac
done
exit $ok
