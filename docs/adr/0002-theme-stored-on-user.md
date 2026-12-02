# Theme preference is stored on User, mirrored to a cookie

Users choose `light`, `dark` or `system` (default) as part of their profile. It is stored as `User.theme` so it follows the person across devices, and mirrored into a cookie so the root layout can set the theme class before first paint without a flash.

## Considered Options

- **localStorage or cookie only**: simpler, but not part of the profile and not shared across devices.
