# Publishing HEXBOO releases

1. Verify signed artifacts, checksums, test report and privacy. Do not include production data or keys.
2. Keep the existing single `index.html` portal and preserve its VOID design. Update the static current release version, download URLs, documentation, known limitations and root checksums together with the actual artifacts.
3. Run `python checks/site_check.py` before updating main; GitHub Actions (`.github/workflows/site-check.yml`) repeats it on every push to main and fails on missing downloads or checksum mismatches. The old version remains in Git history.
4. Create an official GitHub **pre-release**, unique tag, with complete ZIP, installer, updater, APK and flat SHA256SUMS. For Preview 2 use `v5.0.0-preview.2`. Include the signed Linux manifest and notes.
5. The website's read-only release script uses the configured current tag to attach official release URLs and counts to the same download rows. Direct Pages downloads remain fallback. Counts are file downloads, not unique users; no tracking.
6. Verify the Pages deployment and all release asset downloads after publication. Do not claim real-device or provider tests beyond the report.
