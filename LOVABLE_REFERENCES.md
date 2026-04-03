# All References to "Lovable" in the Codebase

This document lists all files and locations where "lovable" appears, so you can update them one by one.

## Files to Update:

### 1. `index.html` (Lines 14, 18)
- **Line 14**: `<meta property="og:image" content="https://lovable.dev/opengraph-image-p98pqg.png" />`
- **Line 18**: `<meta name="twitter:image" content="https://lovable.dev/opengraph-image-p98pqg.png" />`
- **Action**: Replace with your own Open Graph and Twitter card images

### 2. `README.md` (Multiple references)
- **Line 1**: `# Welcome to your Lovable project`
- **Line 5**: `**URL**: https://lovable.dev/projects/b121ab0d-b3c9-417a-abfb-b6eea424f1eb`
- **Line 11**: `**Use Lovable**`
- **Line 13**: `Simply visit the [Lovable Project](https://lovable.dev/projects/b121ab0d-b3c9-417a-abfb-b6eea424f1eb) and start prompting.`
- **Line 15**: `Changes made via Lovable will be committed automatically to this repo.`
- **Line 19**: `If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.`
- **Line 65**: `Simply open [Lovable](https://lovable.dev/projects/b121ab0d-b3c9-417a-abfb-b6eea424f1eb) and click on Share -> Publish.`
- **Line 73**: `Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)`
- **Action**: Update with your project information or remove Lovable-specific content

### 3. `vite.config.ts` (Line 4)
- **Line 4**: `import { componentTagger } from "lovable-tagger";`
- **Line 12**: `plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),`
- **Action**: Remove if you don't need the component tagger, or keep if it's useful for development

### 4. `package.json` (Line 95)
- **Line 95**: `"lovable-tagger": "^1.1.11",`
- **Action**: Remove from dependencies if you remove it from vite.config.ts

### 5. `BACKEND_DEVELOPER_GUIDE.md` (Lines 255, 280, 282)
- **Line 255**: `When Lovable Cloud is enabled:`
- **Line 280**: `## Quick Start for Lovable Cloud`
- **Line 282**: `1. Enable Lovable Cloud in project settings`
- **Action**: Update or remove Lovable Cloud references if not using it

### 6. Code Comments (TODO items)
- **`src/pages/ForgotPassword.tsx` (Line 20)**: `// TODO: Replace with actual Lovable Cloud auth when enabled`
- **`src/pages/Onboarding.tsx` (Line 31)**: `// TODO: Replace with actual Lovable Cloud auth when enabled`
- **`src/components/AuthGuard.tsx` (Line 17)**: `// TODO: Replace with actual auth check when Lovable Cloud is enabled`
- **Action**: Update these TODO comments to reflect your actual auth implementation

### 7. `node_modules/` and `package-lock.json`
- These are auto-generated files and should NOT be manually edited
- The `lovable-tagger` package will remain in `node_modules/` until you remove it from `package.json`

## Summary of Actions:

1. **Update Open Graph images** in `index.html`
2. **Rewrite README.md** with your project information
3. **Remove or keep `lovable-tagger`** from `vite.config.ts` and `package.json`
4. **Update BACKEND_DEVELOPER_GUIDE.md** to remove Lovable Cloud references
5. **Update TODO comments** in code files to reflect your actual implementation

## Recommended Order:

1. Start with `index.html` (quick image URL updates)
2. Update `README.md` (project documentation)
3. Update code comments (TODO items)
4. Update `BACKEND_DEVELOPER_GUIDE.md`
5. Decide on `lovable-tagger` (keep or remove)

