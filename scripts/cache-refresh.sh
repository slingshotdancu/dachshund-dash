#!/bin/bash

osascript -e 'quit app "Google Chrome"'
rm -rf ~/Library/Caches/Google/Chrome/*
sudo dscacheutil -flushcache && sudo killall -HUP mDNSResponder
sudo purge
cd ~/projects/dachshund-dash
python3 -m http.server 8080 &
sleep 1
open -a "Google Chrome" http://localhost:8080
wait