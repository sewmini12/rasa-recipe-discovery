import {
  mapAreaDtos,
  mapCategoryDtos,
  mapMealDtoToDetail,
  mapMealDtoToSummary,
} from '../api/recipes/mealDbMapper';
import type { MealDbMealDto } from '../types';
import {
  formatRecipeCategoryOverline,
  formatRecipeMeta,
  parseInstructionsToSteps,
} from '../utils/formatRecipeMeta';

describe('TheMealDB mapper and recipe utilities', () => {
  const sampleMealDto: MealDbMealDto = {
    idMeal: '52772',
    strMeal: 'Teriyaki Chicken Casserole',
    strMealThumb: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
    strCategory: 'Chicken',
    strArea: 'Japanese',
    strTags: 'Meat, Casserole, ',
    strInstructions:
      '1. Preheat oven to 180C.\r\n\r\n2. Mix sauce ingredients in a bowl.\r\n3. Bake for 25 minutes until golden.',
    strYoutube: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
    strSource: 'https://example.com/teriyaki',
    strIngredient1: 'Soy sauce',
    strMeasure1: '3/4 cup',
    strIngredient2: 'Chicken breasts',
    strMeasure2: '2 large',
    strIngredient3: '   ',
    strMeasure3: '1 tsp',
    strIngredient4: 'Garlic',
    strMeasure4: '',
  };

  describe('mapMealDtoToDetail', () => {
    it('maps a valid TheMealDB meal DTO into RecipeDetail with ingredients and steps', () => {
      const fixedTime = '2026-12-06T12:00:00.000Z';
      const detail = mapMealDtoToDetail(sampleMealDto, fixedTime);

      expect(detail).not.toBeNull();
      expect(detail?.id).toBe('52772');
      expect(detail?.title).toBe('Teriyaki Chicken Casserole');
      expect(detail?.category).toBe('Chicken');
      expect(detail?.area).toBe('Japanese');
      expect(detail?.tags).toEqual(['Meat', 'Casserole']);
      expect(detail?.cachedAt).toBe(fixedTime);

      // Whitespace-only ingredient #3 is skipped; ingredient #4 keeps empty measure
      expect(detail?.ingredients).toEqual([
        { name: 'Soy sauce', measure: '3/4 cup' },
        { name: 'Chicken breasts', measure: '2 large' },
        { name: 'Garlic', measure: '' },
      ]);

      expect(detail?.steps).toEqual([
        { stepNumber: 1, instruction: 'Preheat oven to 180C.' },
        { stepNumber: 2, instruction: 'Mix sauce ingredients in a bowl.' },
        { stepNumber: 3, instruction: 'Bake for 25 minutes until golden.' },
      ]);
    });

    it('handles missing optional fields safely', () => {
      const minimalDto: MealDbMealDto = {
        idMeal: '99999',
        strMeal: 'Simple Soup',
        strMealThumb: null,
        strCategory: null,
        strArea: null,
        strTags: null,
        strInstructions: null,
      };

      const detail = mapMealDtoToDetail(minimalDto, '2026-12-06T12:00:00.000Z');
      expect(detail).not.toBeNull();
      expect(detail?.thumbnailUrl).toBe('');
      expect(detail?.category).toBeUndefined();
      expect(detail?.area).toBeUndefined();
      expect(detail?.tags).toEqual([]);
      expect(detail?.ingredients).toEqual([]);
      expect(detail?.steps).toEqual([]);
    });

    it('returns null for malformed DTOs missing id or title', () => {
      expect(
        mapMealDtoToSummary({
          idMeal: '',
          strMeal: 'No ID',
          strMealThumb: null,
        }),
      ).toBeNull();
      expect(
        mapMealDtoToSummary({
          idMeal: '123',
          strMeal: '   ',
          strMealThumb: null,
        }),
      ).toBeNull();
    });
  });

  describe('taxonomy mappers', () => {
    it('maps valid categories and areas while ignoring blank and duplicate names', () => {
      expect(
        mapCategoryDtos([
          { strCategory: 'Seafood' },
          { strCategory: '  ' },
          { strCategory: 'Seafood' },
          { strCategory: 'Pasta' },
        ]),
      ).toEqual([{ name: 'Seafood' }, { name: 'Pasta' }]);

      expect(
        mapAreaDtos([
          { strArea: 'Italian' },
          { strArea: 'Dominican' },
          { strArea: 'Dominican ' },
          { strArea: '' },
        ]),
      ).toEqual([{ name: 'Italian' }, { name: 'Dominican' }]);
    });
  });

  describe('formatRecipeMeta & parseInstructionsToSteps', () => {
    it('formats recipe metadata and uppercase overlines with fallbacks', () => {
      expect(formatRecipeMeta({ area: 'Italian', category: 'Pasta' })).toBe(
        'Italian · Pasta',
      );
      expect(formatRecipeMeta({ area: undefined, category: undefined })).toBe(
        'Everyday recipe',
      );
      expect(
        formatRecipeCategoryOverline({
          area: 'Italian',
          category: 'Pasta',
          tags: [],
        }),
      ).toBe('ITALIAN  /  PASTA');
      expect(
        formatRecipeCategoryOverline({
          area: undefined,
          category: undefined,
          tags: ['Quick'],
        }),
      ).toBe('QUICK');
    });

    it('splits a single long paragraph into numbered sentences', () => {
      const longParagraph =
        'Heat olive oil in a large pan over medium heat until shimmering and fragrant across the entire surface. ' +
        'Add minced garlic and cook for one minute while stirring constantly so it does not burn. ' +
        'Fold in cherry tomatoes and cannellini beans, then simmer gently for ten minutes until thickened.';

      const steps = parseInstructionsToSteps(longParagraph);
      expect(steps.length).toBe(3);
      expect(steps[0]?.stepNumber).toBe(1);
      expect(steps[2]?.stepNumber).toBe(3);
    });

    it('drops standalone numeric and STEP header lines while preserving valid instructions', () => {
      const raw =
        '1\r\nPut to one side.\r\n\r\n2\r\nMix the batter before given it another good mix.\r\nSTEP 3\nBake until golden.\n4.\nServe warm.';

      const steps = parseInstructionsToSteps(raw);
      expect(steps).toEqual([
        { stepNumber: 1, instruction: 'Put to one side.' },
        {
          stepNumber: 2,
          instruction: 'Mix the batter before given it another good mix.',
        },
        { stepNumber: 3, instruction: 'Bake until golden.' },
        { stepNumber: 4, instruction: 'Serve warm.' },
      ]);
    });

    it('strips inline numbered prefixes without stripping legitimate quantity-led instructions', () => {
      const raw =
        '1. Preheat the oven.\n2) Whisk the eggs.\nStep 3: Fold in the flour.\n200g butter should be melted gently.';

      const steps = parseInstructionsToSteps(raw);
      expect(steps).toEqual([
        { stepNumber: 1, instruction: 'Preheat the oven.' },
        { stepNumber: 2, instruction: 'Whisk the eggs.' },
        { stepNumber: 3, instruction: 'Fold in the flour.' },
        {
          stepNumber: 4,
          instruction: '200g butter should be melted gently.',
        },
      ]);
    });

    it('handles multiple paragraphs and valid short instructions cleanly', () => {
      const raw = 'Rinse rice.\n\nSimmer covered for 15 minutes.\n\nFluff and serve.';
      const steps = parseInstructionsToSteps(raw);
      expect(steps).toEqual([
        { stepNumber: 1, instruction: 'Rinse rice.' },
        { stepNumber: 2, instruction: 'Simmer covered for 15 minutes.' },
        { stepNumber: 3, instruction: 'Fluff and serve.' },
      ]);
    });

    it('returns an empty array for blank or number-only instructions', () => {
      expect(parseInstructionsToSteps('')).toEqual([]);
      expect(parseInstructionsToSteps('   ')).toEqual([]);
      expect(parseInstructionsToSteps('1\n2\n3.\nSTEP 4')).toEqual([]);
    });
  });
});
