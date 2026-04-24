#!/usr/bin/env bash
# Deploy 10X VA Dashboard to VPS
set -e

DASH_DIR="/opt/tenxva/dashboard"

echo "=== 10X VA Dashboard Setup ==="

# Install pip packages
cd "$DASH_DIR"
pip3 install -q flask anthropic gunicorn 2>/dev/null || pip install -q flask anthropic gunicorn

# Ensure content directory exists and has symlinks
mkdir -p /opt/tenxva/series

# Load env vars from main .env
set -a
[ -f /opt/tenxva/.env ] && source /opt/tenxva/.env
set +a

# Set dashboard-specific vars
export CONTENT_DIR="/opt/tenxva/series"
export DB_PATH="$DASH_DIR/dashboard.db"
export DASH_PIN="${DASH_PIN:-changeme}"
export DASH_PORT="${DASH_PORT:-3000}"

# Create systemd service
cat > /etc/systemd/system/tenxva-dashboard.service << 'UNIT'
[Unit]
Description=10X VA Content Dashboard
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/tenxva/dashboard
EnvironmentFile=/opt/tenxva/.env
Environment=CONTENT_DIR=/opt/tenxva/series
Environment=DB_PATH=/opt/tenxva/dashboard/dashboard.db
Environment=DASH_PIN=changeme
Environment=DASH_PORT=3000
ExecStart=/usr/bin/python3 -m gunicorn -w 2 -b 0.0.0.0:3000 --timeout 120 app:app
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT

# Set up daily 3PM reminder cron (EST = UTC-4 in March = 19:00 UTC)
CRON_CMD='curl -s -d "Time to record! Check your dashboard: http://YOUR_SERVER_IP:3000" ntfy.sh/your-ntfy-topic >/dev/null 2>&1'
CRON_LINE="0 19 * * * $CRON_CMD"
(crontab -l 2>/dev/null | grep -v "ntfy.sh/tenxva" ; echo "$CRON_LINE") | crontab -

# Audrey email reminder via ntfy (daily at 3PM EST / 19:00 UTC)
AUDREY_CRON='curl -s -H "Title: Recording Reminder" -H "Tags: movie_camera" -d "Hey Audrey! Time to record today'\''s diary episode. Check the dashboard for your script: http://YOUR_SERVER_IP:3000" ntfy.sh/your-ntfy-topic-audrey >/dev/null 2>&1'
AUDREY_LINE="0 19 * * * $AUDREY_CRON"
(crontab -l 2>/dev/null | grep -v "ntfy.sh/your-ntfy-topic-audrey" ; echo "$AUDREY_LINE") | crontab -

# Open firewall port
ufw allow 3000/tcp 2>/dev/null || true

# Reload and start
systemctl daemon-reload
systemctl enable tenxva-dashboard
systemctl restart tenxva-dashboard

echo ""
echo "=== Dashboard deployed! ==="
echo "URL: http://YOUR_SERVER_IP:3000"
echo "PIN: (set via DASH_PIN in .env)"
echo "Cron: Daily 3PM EST reminder via ntfy.sh"
echo ""
systemctl status tenxva-dashboard --no-pager -l
