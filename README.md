# Network PDAP Project - CLCV 3000 FALL 2026

Logs Wi-Fi and network readings for study spaces in MacOdrum Library. Runs in WSL on Windows.

## Setup

```bash
pip install speedtest-cli
```

Check that WSL can see your Wi-Fi card (should print a `Signal : xx%` line):

```bash
netsh.exe wlan show interfaces
```

## Usage

```bash
python3 wifi_archeology.py
python3 wifi_archeology.py --space "Library 3F East" --interactive
```

Each run appends one row to `network_study_log.csv`. Run `python3 wifi_archeology.py --help` for all options.

## Files

- `wifi_archeology.py` - the logging script
- `docs/` - project website
- `maps/` - floor plans, seat counts and scenario codes
- `paradata.md`, `metadata.md`, `data_types.md` - project documentation
