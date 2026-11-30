using BeautyAI.Application.DTOs;
using BeautyAI.Application.Interfaces.Repositories;
using BeautyAI.Application.Services;
using BeautyAI.Domain.Entities;
using BeautyAI.Domain.Services;
using Xunit;

namespace BeautyAI.UnitTests;

public class InciInputValidationTests
{
    private sealed class StubToolRepository : IToolRepository
    {
        public Task<IReadOnlyList<Ingredient>> GetAllIngredientsAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Ingredient>>(Array.Empty<Ingredient>());

        public Task<IReadOnlyList<ConflictRule>> GetAllConflictRulesAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<ConflictRule>>(Array.Empty<ConflictRule>());

        public Task<IReadOnlyList<Product>> GetProductsForConflictCheckAsync(IReadOnlyList<int> productIds, CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Product>>(Array.Empty<Product>());
    }

    private sealed class StubSkinProfileRepository : ISkinProfileRepository
    {
        public Task<SkinProfile?> GetByUserIdAsync(int userId, CancellationToken ct = default)
            => Task.FromResult<SkinProfile?>(null);

        public Task<SkinProfile> CreateAsync(SkinProfile profile, CancellationToken ct = default)
            => Task.FromResult(profile);

        public Task<SkinProfile> UpdateAsync(SkinProfile profile, CancellationToken ct = default)
            => Task.FromResult(profile);

        public Task<List<UserAllergy>> GetAllergiesByUserIdAsync(int userId, CancellationToken ct = default)
            => Task.FromResult(new List<UserAllergy>());

        public Task<UserAllergy> AddAllergyAsync(UserAllergy allergy, CancellationToken ct = default)
            => Task.FromResult(allergy);

        public Task<bool> RemoveAllergyAsync(int allergyId, int userId, CancellationToken ct = default)
            => Task.FromResult(false);

        public Task SyncAllergiesAsync(int userId, IEnumerable<string> allergyNames, CancellationToken ct = default)
            => Task.CompletedTask;
    }

    [Theory]
    [InlineData("HDEWHIUDHIRWQHD")]
    [InlineData("asdfghjkl, qwertyuiop")]
    [InlineData("hello world 12345")]
    public async Task AnalyzeInciAsync_PureGibberish_ThrowsArgumentException(string gibberish)
    {
        var service = new ToolsService(new StubToolRepository(), new StubSkinProfileRepository());
        var request = new InciAnalysisRequest(IngredientsText: gibberish);

        var ex = await Assert.ThrowsAsync<ArgumentException>(() => service.AnalyzeInciAsync(request));
        Assert.Contains("No valid cosmetic INCI ingredients", ex.Message);
    }

    [Fact]
    public async Task AnalyzeInciAsync_MixedRealAndGibberish_SkipsGibberishAndAddsCaution()
    {
        var service = new ToolsService(new StubToolRepository(), new StubSkinProfileRepository());
        var request = new InciAnalysisRequest(IngredientsText: "Water, Glycerin, Niacinamide, HDEWHIUDHIRWQHD");

        var result = await service.AnalyzeInciAsync(request);

        Assert.Equal(3, result.TotalIngredientsCount);
        Assert.DoesNotContain(result.KeyIngredients, k => k.InciName.Contains("HDEWHIUDHIRWQHD", StringComparison.OrdinalIgnoreCase));
        Assert.Contains(result.Cautions, c => c.Title == "Unrecognized Entries Skipped" && c.IngredientsInvolved.Contains("HDEWHIUDHIRWQHD"));
    }

    [Fact]
    public void AnalyzeFormula_ValidFormula_StillRecognizesIngredients()
    {
        var breakdown = CosmeticKnowledgeBase.AnalyzeFormula(
            rawIngredientsText: "Water, Glycerin, Niacinamide, Sodium Hyaluronate, Panthenol, Squalane",
            productName: null,
            department: "Skincare",
            categoryName: "Moisturizers",
            explicitTargetArea: "face",
            skinProfile: null,
            userAllergies: null);

        Assert.True(breakdown.HasIngredients);
        Assert.Equal(6, breakdown.TotalIngredientsCount);
        Assert.Empty(breakdown.UnrecognizedTokens ?? Array.Empty<string>());
    }

    [Theory]
    [InlineData("Niacinamin", "Niacinamide")]
    [InlineData("Retinoll", "Retinol")]
    [InlineData("Salycilic Acid", "Salicylic Acid")]
    public async Task AnalyzeInciAsync_MinorSpellingTypo_AutoCorrectsToStandardInci(string typo, string expectedInci)
    {
        var service = new ToolsService(new StubToolRepository(), new StubSkinProfileRepository());
        var request = new InciAnalysisRequest(IngredientsText: typo);

        var result = await service.AnalyzeInciAsync(request);

        Assert.Equal(1, result.TotalIngredientsCount);
        Assert.Contains(result.KeyIngredients, k => k.InciName.Equals(expectedInci, StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(result.KeyIngredients, k => k.RoleLabel == "Texture & Carrier Base");
        Assert.Contains(result.Cautions, c =>
            c.Title == "Auto-Corrected INCI Spelling" &&
            c.IngredientsInvolved.Any(s => s.Contains(typo, StringComparison.OrdinalIgnoreCase) && s.Contains(expectedInci, StringComparison.OrdinalIgnoreCase)));
    }
}
