#!/bin/bash
set -euo pipefail
TASK_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TASK_BINARY_DIR="$(mktemp -d -t vital-cloud-tests)"
trap 'rm -rf "$TASK_BINARY_DIR"' EXIT
xcrun swiftc -swift-version 5 -parse-as-library \
  "$TASK_ROOT/Shared/Models/QuestionModels.swift" \
  "$TASK_ROOT/Shared/Models/Subject.swift" \
  "$TASK_ROOT/Shared/Models/WatchConfiguration.swift" \
  "$TASK_ROOT/Shared/Services/SearchService.swift" \
  "$TASK_ROOT/Shared/Services/CloudBankService.swift" \
  "$TASK_ROOT/Shared/Services/CloudCredentialStore.swift" \
  "$TASK_ROOT/Tests/CloudBankChecks.swift" -o "$TASK_BINARY_DIR/checks"
"$TASK_BINARY_DIR/checks"
