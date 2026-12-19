# Nutrition and label review

Checked December 18, 2026 against the FDA [Nutrition Facts guide](https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label) and [allergen labeling guidance](https://www.fda.gov/consumers/consumer-updates/have-food-allergies-read-label).

## Trace a change

Start with [the label parser](../src/labels.ts) and [review form](../app/label.tsx). Check [portion conversion](../src/catalog.ts), [diary totals](../src/journal.ts) and [the display](../app/nutrition.tsx) together. Add cases to [the core tests](../tests/core.test.ts) for malformed OCR, unreadable fields and a correction after logging. Recheck the FDA sources above before changing thresholds or making new claims.

## Review rules

- The general sodium Daily Value is 2,300 mg for adults and children age four and older. The FDA considers 20% DV or more per serving high. For reviewed servings with at least 460 mg sodium, Pip displays the rounded percentage. For example, 640 mg divided by 2,300 mg gives 28% after rounding. A serving size describes the package basis.
- OCR drafts only calories, grams of protein and dietary fiber, and milligrams of sodium. Unrecognized amounts stay blank. Check serving size, measurement units, values and ingredients against the package. The text reader can miss a line or confuse characters. Pip cannot certify completeness.
- Contains declarations and voluntary May contain statements have separate fields. The latter indicate possible cross-contact. A missing statement cannot rule out a hazard. The avoid list matches printed words, aliases and a limited set of related ingredients and preparation possibilities. This cannot cover every derivative, brand or kitchen. Check the package or ask the preparer.
- USDA amounts are per 100 g. Multiply by grams eaten and divide by 100. Recipe estimates add those contributions for one serving. A label or recipe uses the confirmed serving count directly. Unknown contributions leave a partial total or an unknown field. Plans, pantry checks and finds contribute nothing.

A household measure uses the USDA weight for that record and preparation. One cup of diced avocado in the guide weighs 150 g. Two selected portions count as 300 g. Switching units resets the number to avoid interpreting a gram weight as a serving count. The diary stores the resulting grams. A food saved only by name never supplies estimated nutrients.

A corrected label replaces the values for all entries using that label ID. If the printed serving basis changed, review each entry’s serving count. Create a separate label for a different product or formulation. Never infer that an absence of matches establishes safety.
