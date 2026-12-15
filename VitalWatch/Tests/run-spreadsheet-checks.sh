#!/bin/bash
set -euo pipefail
TASK_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TASK_TEMP="$(mktemp -d -t vital-spreadsheet-tests)"
trap 'rm -rf "$TASK_TEMP"' EXIT
TASK_FIXTURES="${1:?provide fixture directory}"
xcrun swiftc -swift-version 5 -target "$(uname -m)-apple-macos14.0" -parse-as-library \
  "$TASK_ROOT"/Shared/Models/*.swift \
  "$TASK_ROOT"/Shared/Services/*.swift \
  "$TASK_ROOT/Shared/Utilities/PersistenceHelpers.swift" \
  "$TASK_ROOT/VitalWatchiOS/Services/LogService.swift" \
  "$TASK_ROOT/VitalWatchiOS/Services/DataPersistenceService.swift" \
  "$TASK_ROOT/VitalWatchiOS/AppDataStore.swift" \
  "$TASK_ROOT/VitalWatchiOS/Services/Import/ImportParserProtocol.swift" \
  "$TASK_ROOT/VitalWatchiOS/Services/Import/SpreadsheetArchive.swift" \
  "$TASK_ROOT/VitalWatchiOS/Services/Import/SpreadsheetImages.swift" \
  "$TASK_ROOT/VitalWatchiOS/Services/Import/SpreadsheetBankParser.swift" \
  "$TASK_ROOT/Tests/SpreadsheetImportChecks.swift" -o "$TASK_TEMP/checks"
"$TASK_TEMP/checks" "$TASK_FIXTURES" "$TASK_ROOT/VitalWatchiOS/Resources/SpreadsheetRuntime"
