#!/bin/bash
set -euo pipefail

SERVER="ubuntu@35.179.187.63"
KEY="$HOME/.ssh/helpdesk.pem"
REPO="https://github.com/JayFliz/bizkit.git"

echo "=== Deploying bizkit from $REPO ==="
ssh -i "$KEY" "$SERVER" bash -s <<REMOTE
set -euo pipefail

APP_DIR="/home/bizkit/app"

# Update in place rather than re-cloning, so the ignored data files
# (apps/api/data and apps/web/data) survive deploys
if sudo test -d "\$APP_DIR/.git"; then
  sudo -u bizkit git -C "\$APP_DIR" fetch origin main
  sudo -u bizkit git -C "\$APP_DIR" reset --hard origin/main
else
  sudo -u bizkit git clone $REPO "\$APP_DIR"
fi
cd "\$APP_DIR"

# Write .env from SSM secrets (reusing helpdesk keys)
RESEND_API_KEY=\$(aws ssm get-parameter --region eu-west-2 --name "/helpdesk/resend-api-key" --with-decryption --query 'Parameter.Value' --output text)
SESSION_SECRET=\$(aws ssm get-parameter --region eu-west-2 --name "/helpdesk/session-secret" --with-decryption --query 'Parameter.Value' --output text)

sudo -u bizkit tee "\$APP_DIR/apps/web/.env" > /dev/null <<EOF
NODE_ENV=production
SESSION_SECRET=\$SESSION_SECRET
RESEND_API_KEY=\$RESEND_API_KEY
RESEND_FROM=Bizkit <bizkit@fliz.co.uk>
LOOPBACK_API_URL=http://127.0.0.1:4000
EOF
sudo chmod 600 "\$APP_DIR/apps/web/.env"

# Install, build, and seed whichever data files do not exist yet
sudo -u bizkit npm run setup
if ! sudo test -f apps/api/data/db.json; then
  sudo -u bizkit npm --prefix apps/api run seed
fi
if ! sudo test -f apps/web/data/bizkit.db; then
  sudo -u bizkit mkdir -p apps/web/data
  sudo -u bizkit npm --prefix apps/web run db:seed
fi
sudo -u bizkit npm run build

# pm2 ecosystem (Next.js on 3000, API on 4000, reachable only from this server)
sudo -u bizkit tee "\$APP_DIR/ecosystem.config.cjs" > /dev/null <<'PMEOF'
module.exports = {
  apps: [{
    name: 'bizkit-api',
    cwd: '/home/bizkit/app/apps/api',
    script: 'dist/index.js',
    env: { NODE_ENV: 'production', HOST: '127.0.0.1', PORT: 4000 },
  }, {
    name: 'bizkit',
    cwd: '/home/bizkit/app/apps/web',
    script: 'node_modules/.bin/next',
    args: 'start',
    env: { NODE_ENV: 'production', PORT: 3000 },
  }],
};
PMEOF

# Stop any existing pm2 processes, start fresh
sudo -u bizkit pm2 delete all 2>/dev/null || true
sudo -u bizkit pm2 start "\$APP_DIR/ecosystem.config.cjs"
sudo -u bizkit pm2 save

# nginx config
sudo tee /etc/nginx/sites-available/bizkit > /dev/null <<'NGEOF'
server {
    listen 80;
    server_name _;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGEOF

sudo ln -sf /etc/nginx/sites-available/bizkit /etc/nginx/sites-enabled/bizkit
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

echo "=== Bizkit deployment complete ==="
REMOTE

echo ""
echo "Done! Visit http://35.179.187.63"
echo "Login: admin@bizkit.app / password"
