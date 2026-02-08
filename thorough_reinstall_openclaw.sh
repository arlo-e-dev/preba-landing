#!/bin/bash
set -e

# Backup config
BACKUP_DIR=~/openclaw-backup-$(date +%Y%m%d-%H%M%S)
cp -r ~/.openclaw $BACKUP_DIR
echo "Backup created at $BACKUP_DIR"

# Stop Gateway
openclaw gateway stop || true

# Uninstall
npm uninstall -g openclaw

# Clean remnants
rm -rf ~/.npm-global/lib/node_modules/openclaw
rm -rf ~/.npm-global/bin/openclaw

# Clear npm cache
npm cache clean --force

# Reinstall
npm i -g openclaw@latest

# Start Gateway
openclaw gateway start

echo "Thorough reinstall complete. Gateway restarted."