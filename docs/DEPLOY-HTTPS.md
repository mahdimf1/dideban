# HTTPS (required before real customers)

The app currently listens on plain HTTP (`http://IP:3000`). Passwords and login tokens travel unencrypted.
Put a reverse proxy with a real domain in front. Minimal Caddy example (automatic certificates):

    # /etc/caddy/Caddyfile
    shop.example.ir {
        encode zstd gzip
        reverse_proxy 127.0.0.1:3000
    }

Then bind the app to localhost only in docker-compose (`"127.0.0.1:3000:3000"`), open ports 80/443 in the firewall,
and set `NEXT_PUBLIC_SITE_URL=https://shop.example.ir` (it is baked in at build time: rebuild the image).
