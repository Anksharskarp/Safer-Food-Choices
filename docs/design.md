# Form and reach

## Implement and review a screen

Use [shared controls](../src/ui.tsx) and [design tokens](../src/tokens.ts) for typography, spacing, contrast and touch targets. Test a long food name, missing data, the keyboard, large text and a screen reader. Keep the primary action reachable and secondary actions in the scrolling content. Inspect the change on both native platforms. Refresh [store images](../store/README.md#recapture) if they show the changed flow.

## Layout decisions

Compared paired camera and result sketches in a 375 × 730 Chrome harness. Used light and dark tomato photos and a three-line soup name. With controls high in the viewfinder and the title directly on the image, white text disappeared against the pale tomato background. A lower shutter, solid control strips and a separate paper title kept both readable. Use full-width, edge-to-edge images and let long names wrap. Keep actions near the bottom and make content scroll independently.

The mark is a cut tomato with two winding chambers and three seeds. The launch artwork comes from assets/mark.svg. The interface uses DM Sans and Lucide.

## Contrast and second pass

WCAG relative luminance ratios on paper are 15.00 for ink, 6.12 for muted text, 6.59 for leaf, 7.29 for the brown caution text and 4.19 for tomato. Reserve tomato for shapes and selection indicators. White on leaf is 7.13 and white on tomato is 4.54. The focus outline is decorative. The selected mode also changes weight or underline and exposes its selection state.

Reviewed the native launch recording, photo review, confirmed result, recipe and both diary states. Left-aligned standalone secondary actions, kept ingredient amounts beside names, shortened the typing control at larger text sizes and corrected the camera settings action after Android denial. The animated overlay ignores input, honors reduced motion and runs once per process.

On a 360 × 640 dp Android screen at 145% text size the original result image pushed the pantry toggle partly below the fold. A shorter proportional image restored the complete row. Opening recipe matches resets the list to the top and offers a return to the original result.
