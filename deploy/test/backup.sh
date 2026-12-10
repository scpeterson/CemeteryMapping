#!/bin/sh
set -eu
umask 077
# This manager always creates a local logical dump before attempting offsite backup.
# Missing/failed remote verification stops retention; no unverified dumps are pruned.
status=0
/usr/local/sbin/nhcemeteries-test-backup-retention daily || status=$?
# The optional monitor records an outcome without sending mail or masking failure.
if [ -x /usr/local/sbin/nhcemeteries-test-operational-alerts ]; then
  /usr/local/sbin/nhcemeteries-test-operational-alerts record-backup-exit "$status" || echo 'Could not record backup monitor outcome' >&2
fi
exit "$status"
