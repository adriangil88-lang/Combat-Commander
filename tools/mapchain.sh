#!/bin/bash
# Cadena completa de mapas (ejecutar desde /home/claude/cce)
set -e
python3 tools/maps.py >/dev/null
python3 tools/maps2.py >/dev/null
python3 tools/roads.py >/dev/null
python3 tools/roads_fix.py >/dev/null
python3 tools/build_data.py >/dev/null 2>&1
python3 tools/fixbg.py | tail -1
python3 tools/bundle.py | tail -1
