import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyStudioServiceCategory,
  synthesizeUniqueDesignRecipe,
  getZoyaBuyerEmpathyRubric,
  loadLayerSkillBundle,
} from '../src/agency/layerSkillRouter.ts';

test('classifyStudioServiceCategory maps all 5 CorpOS service types accurately', () => {
  assert.equal(classifyStudioServiceCategory('luxury-animated-wedding-microsite'), 'wedding');
  assert.equal(classifyStudioServiceCategory('interactive-digital-catalogue'), 'catalog');
  assert.equal(classifyStudioServiceCategory('builder-plot-availability-map'), 'builder_plot');
  assert.equal(classifyStudioServiceCategory('catering-menu-builder'), 'catering');
  assert.equal(classifyStudioServiceCategory('dental-clinic-pune'), 'business_website');
});

test('synthesizeUniqueDesignRecipe generates unique non-Franken-UI recipes and honors avoidRecipeIds', () => {
  const r1 = synthesizeUniqueDesignRecipe({
    company: 'Sahyadri Greens NA Plots',
    niche: 'builder-plot-availability-map',
    city: 'Pune',
  });
  const r2 = synthesizeUniqueDesignRecipe({
    company: 'Deccan Meadows Township',
    niche: 'builder-plot-availability-map',
    city: 'Satara',
    avoidRecipeIds: [r1.recipeId],
    avoidDesignSystems: [r1.baseDesignSystem],
  });

  assert.ok(r1.recipeId.startsWith('rcp_'));
  assert.notEqual(r1.recipeId, r2.recipeId);
  assert.notEqual(r1.baseDesignSystem, r2.baseDesignSystem);
  assert.match(r1.promptBlock, /NO FRANKEN-UI RULE/);
});

test('getZoyaBuyerEmpathyRubric returns domain-specific buyer checklists for all 5 categories', () => {
  for (const cat of ['wedding', 'catalog', 'builder_plot', 'catering', 'business_website']) {
    const rubric = getZoyaBuyerEmpathyRubric(cat);
    assert.equal(rubric.serviceCategory, cat);
    assert.ok(rubric.viewerPersona.length > 10);
    assert.ok(rubric.buyerDecisionChecklist.length >= 5);
    assert.ok(rubric.visualRejectionTriggers.length >= 3);
    assert.match(rubric.promptBlock, /ZOYA ADVANCED VIEWER & BUYER BRAIN/);
  }
});

test('loadLayerSkillBundle loads layer-specific skills cleanly within budget for Layers 1, 2, 4, 5', () => {
  for (const layer of [1, 2, 4, 5]) {
    const bundle = loadLayerSkillBundle({
      layer,
      company: 'Annapurna Royal Caterers',
      niche: 'catering-menu-builder',
      city: 'Pune',
    });
    assert.equal(bundle.layer, layer);
    assert.equal(bundle.serviceCategory, 'catering');
    assert.ok(bundle.loadedSkills.length >= 1, `Expected skills loaded for layer ${layer}`);
    assert.ok(bundle.promptDirective.length > 200);
  }
});
