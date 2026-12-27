# VPP modifications

The original MIT copyright headers and LICENSE are retained.
Non-legal comments were removed in the initial vendor copy.
USB open, configuration selection, interface claim, reset and chip detection now
have bounded waits and a progress callback. An already active configuration is
not selected again. Disconnect closes partially initialized devices and bounds
release/close waits. A connection timeout requires reconnecting the device;
JavaScript cannot reliably cancel every pending operating-system USB operation.
