#!/bin/bash
# ViewerValue Extension - Package Script

echo "Packaging ViewerValue Extension..."

# Remove old package
rm -f viewervalue-extension.zip

# Create package
zip -r viewervalue-extension.zip . \
  -x "*.git*" \
  -x "*.DS_Store" \
  -x "node_modules/*" \
  -x "package.sh" \
  -x "todo.md" \
  -x "icons/create_icons.html"

echo "Package created: viewervalue-extension.zip"
echo "Ready for Chrome Web Store submission!"
