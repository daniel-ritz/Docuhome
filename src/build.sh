#!/bin/sh
# Rebuild index.html from src/app.html:
#   1) make_web.py turns app.html (shared UI) into web.html (Supabase version)
#   2) Tailwind 3.4.17 compiles the classes with the Stitch theme (tailwind-theme.js) and the CSS is inlined
# Setup once:  mkdir /tmp/tw && cd /tmp/tw && npm i -D tailwindcss@3.4.17 @tailwindcss/forms@0.5.9 @tailwindcss/container-queries@0.1.1
set -e
SRC=$(cd "$(dirname "$0")" && pwd)
TW=${TW:-/tmp/tw}
cp "$SRC/tailwind-theme.js" "$TW/cfgbody.js"
cat > "$TW/tailwind.config.js" <<'CFG'
const c=require('./cfgbody.js');
module.exports={...c,content:[process.env.TWC],plugins:[require('@tailwindcss/forms'),require('@tailwindcss/container-queries')]};
CFG
python3 "$SRC/make_web.py"
printf '@tailwind base;@tailwind components;@tailwind utilities;' > "$TW/in.css"
(cd "$TW" && TWC="$SRC/web.html" npx tailwindcss -c tailwind.config.js -i in.css -o out.css --minify 2>/dev/null)
python3 -c "
s=open('$SRC/web.html').read();c=open('$TW/out.css').read()
assert len(c)>15000,'tailwind output too small'
open('$SRC/../index.html','w').write(s.replace('/*TAILWIND*/',c,1))"
rm -f "$SRC/web.html"
echo "built index.html"
