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

# Reinstall
npm i -g openclaw@latest

# Start Gateway
openclaw gateway start

echo "Reinstall complete. Gateway restarted."