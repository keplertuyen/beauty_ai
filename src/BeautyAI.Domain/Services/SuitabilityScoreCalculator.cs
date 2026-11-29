using BeautyAI.Domain.Entities;

namespace BeautyAI.Domain.Services;

public record SuitabilityVerdictResult(
    string Verdict,
    string VerdictLabel,
    bool HasAllergyWarning,
    string? MatchedAllergen = null,
    string? MatchReason = null,
    bool HasIngredients = true,
    bool IsNonCosmeticTool = false
);

/// <summary>
/// Domain service implementing INV-01: Text-based suitability verdict calculation based on skin profile
/// and expanded allergy blacklist. NEVER computes any numeric safety/hazard or percentage scores.
/// </summary>
public static class SuitabilityScoreCalculator
{
    public static SuitabilityVerdictResult Calculate(
        Product product,
        SkinProfile? skinProfile,
        IEnumerable<string>? allergyBlacklist)
    {
        if (product == null)
            throw new ArgumentNullException(nameof(product));

        var structuredInci = product.ProductIngredients?
            .Select(pi => pi.Ingredient?.InciName)
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Select(s => s!);

        return CosmeticKnowledgeBase.EvaluateSuitabilityCore(
            rawIngredientsText: product.IngredientListRaw,
            structuredInciNames: structuredInci,
            department: product.Department,
            categoryName: product.Category?.Name,
            explicitTargetArea: null,
            skinProfile: skinProfile,
            allergyBlacklist: allergyBlacklist,
            targetSkinTypes: product.TargetSkinTypes
        );
    }
}
