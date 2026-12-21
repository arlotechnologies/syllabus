# Release plan

[Home](README.md) · [Operations](INFRASTRUCTURE.md) · [Deployment](db/DEPLOY_SETUP.md)

Use these as acceptance checks for each release. Record the commit, environment and results in the pull request. Keep live integration checks pending until exercised on the intended deployment.

## 1. Reproduce the build

- [ ] Start with a clean checkout of the release branch, install with `npm ci`, run type checks, lint and the production build. Record failures separately.
- [ ] Start the built application. Check public navigation on a narrow phone and desktop, keyboard focus and empty states.
- [ ] Verify the target database and restore point. Run the appropriate [migration](db/CAREER_ID_DEPLOY.md). Confirm service configuration before enabling writes.

## 2. Exercise Career ID with two test accounts

| Action | Expected result |
| --- | --- |
| Try publishing while signed out | API responds with 401 |
| Save a private draft | Anonymous lookup and the directory reveal no draft |
| Opt in and publish as account A | The public link works signed out and private fields remain hidden |
| Open the old `/u/<handle>` address | It displays the same public record as `/in/<handle>` |
| Download the card and scan it on a second device | The SVG opens the intended HTTPS profile without requiring sign-in |
| Try changing A's handle or unpublishing A as account B | Ownership is enforced and A's public record stays unchanged |
| Unpublish as A | Directory entry disappears and both profile and card become unavailable |
| Republish as A | The reserved handle and Career ID remain stable |

## 3. Exercise shared services

- [ ] Compare one live job across `/jobs` and the student dashboard. Verify the employer link and behavior when a source times out.
- [ ] Submit a startup in staging. Check required fields, admin review, access denial for ordinary users and contact privacy.
- [ ] Use a test mailbox to confirm alerts, unsubscribe and verify no further deliveries.
- [ ] Open `/ai`, sign in through **Try now**, check attachment menu placement and verify Sarvam replies. Check the missing-key error separately.

## 4. Release and monitor

- [ ] Confirm GitHub has the intended files and the hosting project tracks the intended branch. Review the preview before promoting.
- [ ] Verify the live canonical origin, profile link, QR scan, service flags and first scheduled executions. Keep rollback information with the release.
- [ ] Automate the two-account privacy checks and QR decoding in CI before scaling public distribution.
