#!/bin/bash
# Automatic workspace backup script

cd /home/arlo/.openclaw/workspace

# Add all changes
git add .

# Check if there are changes to commit
if git diff --staged --quiet; then
  echo "No changes to back up"
  exit 0
fi

# Commit with timestamp
git commit -m "Auto backup: $(date '+%Y-%m-%d %H:%M:%S')"

# Push to GitHub
git push origin master

echo "Backup complete: $(date)"
