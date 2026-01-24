#!/bin/bash

# Auto-detect local IP address
if [[ "$OSTYPE" == "darwin"* ]]; then
  # macOS
  export HOST_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
else
  # Linux
  export HOST_IP=$(hostname -I | awk '{print $1}')
fi

if [ -z "$HOST_IP" ]; then
  echo "Could not detect local IP address. Using localhost."
  export HOST_IP="localhost"
fi

echo "=========================================="
echo "  Rahoot Quiz - Local Network Mode"
echo "=========================================="
echo ""
echo "  Game Master URL: http://$HOST_IP:3000/manager"
echo "  Player Join URL: http://$HOST_IP:3000"
echo ""
echo "  Share the Player URL with participants"
echo "  on the same WiFi network!"
echo ""
echo "=========================================="
echo ""
echo "Starting server..."

docker compose -f compose.local.yml up --build
