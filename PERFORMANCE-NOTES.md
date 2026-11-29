# Homepage performance changes

## Shipped
- Ads remain opt-in, with owner policy checks and separate vendor permissions. Automatic loading now waits 6 seconds after acceptance (also on a returning opted-in visit). Hidden tabs and active intros postpone loading. Withdrawal/pagehide cancels the pending task. Explicit banner retry remains immediate. Social Bar was not globally disabled: the existing owner and visitor switches still control it.
- Tools explainer implementation is loaded only when its six-month reminder is due or the visitor clicks Watch tools tour. Repeat visits inside that period use a small loader, not the full tour implementation. Tour styling stays embedded to avoid layout failures.
- Three service photos now have 480/960px responsive WebP variants and retain lazy loading, asynchronous decoding, and dimension attributes. Originals are retained as source assets, not the homepage image URLs.
- Fingerprinted image assets receive one-year immutable caching. Mutable scripts/HTML are deliberately not given immutable caching.
- Welcome reveal uses transform/opacity instead of animated clip-path.
- Existing processing bundles remain on tool pages; no blanket claim that 27 tool processors were previously loaded on the homepage.

## Measurements (local exported files, not a mobile network trace)

| Service image | Original bytes | 480px bytes | 960px bytes |
|---|---:|---:|---:|
| Brand production | 144400 | 14754 | 34864 |
| Wedding | 211444 | 19970 | 50576 |
| Institutional | 186688 | 21870 | 53144 |

Combined service-image payload: 542532 → 56594 bytes for 480px variants (about 90% smaller), or 138584 bytes for 960px variants (about 74% smaller). Browser selection depends on viewport/device-pixel ratio. These images are below the fold.

Export audit before final cache-version string updates: homepage HTML (including embedded CSS) 158496 bytes; directly referenced initial JS 119466 bytes. Combined gzip estimate 80582 bytes. This is NOT the full first-load transfer: fonts, icons, conditional tour, ads and other requests are not included. A sub-1MB complete first load and real mobile smoothness have not been measured or guaranteed.

## Verification
Full npm tests, deployment/theme/language/PWA tests and Cloudflare workerd tests passed. Added tests for delayed advertising, revocation before delay expiry, demand-loaded tour and image markup. Live preview paths/cache headers are checked separately after rebuilding and refreshing the preview asset manifest.

PageSpeed Insights was not run: this environment's outbound allowlist does not include Google's PageSpeed endpoint, and the open PR has not been deployed to production. Run a mobile Lighthouse/PSI comparison after an approved deployment, with ads denied and accepted as separate scenarios.
