using BeautyAI.Application.DTOs;
using BeautyAI.Application.Interfaces.Repositories;
using BeautyAI.Application.Services;
using BeautyAI.Domain.Entities;
using BeautyAI.Domain.Enums;
using BeautyAI.Domain.Services;
using Xunit;

namespace BeautyAI.UnitTests;

public class VerdictParityTests
{
    private sealed class FakeProductRepository : IProductRepository
    {
        private readonly Product _product;

        public FakeProductRepository(Product product) => _product = product;

        public Task<(IReadOnlyList<Product> Items, int TotalCount)> GetProductsAsync(
            ProductFilterParams filter,
            IEnumerable<string>? allergyBlacklist,
            CancellationToken cancellationToken = default)
            => Task.FromResult<(IReadOnlyList<Product>, int)>((new[] { _product }, 1));

        public Task<Product?> GetProductByIdAsync(int id, CancellationToken cancellationToken = default)
            => Task.FromResult<Product?>(id == _product.Id ? _product : null);

        public Task<Product?> GetProductByCodeOrSlugAsync(string codeOrSlug, CancellationToken cancellationToken = default)
            => Task.FromResult<Product?>(
                string.Equals(codeOrSlug, _product.Code, StringComparison.OrdinalIgnoreCase) ||
                string.Equals(codeOrSlug, _product.Slug, StringComparison.OrdinalIgnoreCase)
                    ? _product
                    : null);

        public Task<IReadOnlyList<Product>> GetSimilarProductsAsync(
            int productId, int categoryId, IEnumerable<string>? allergyBlacklist, int limit = 6, CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Product>>(new[] { _product });

        public Task<IReadOnlyList<Category>> GetCategoriesAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Category>>(Array.Empty<Category>());

        public Task<IReadOnlyList<Brand>> GetBrandsAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Brand>>(Array.Empty<Brand>());

        public Task<(IReadOnlyList<Review> Items, int TotalCount)> GetProductReviewsAsync(
            int productId, string? skinType = null, int page = 1, int pageSize = 10, CancellationToken cancellationToken = default)
            => Task.FromResult<(IReadOnlyList<Review>, int)>((Array.Empty<Review>(), 0));

        public Task<(decimal? AverageRating, int ReviewsCount, IReadOnlyDictionary<int, int> Distribution)> GetProductReviewStatsAsync(
            int productId, CancellationToken cancellationToken = default)
            => Task.FromResult<(decimal?, int, IReadOnlyDictionary<int, int>)>((null, 0, new Dictionary<int, int>()));

        public Task<Dictionary<int, (decimal? AverageRating, int ReviewsCount)>> GetProductsReviewStatsAsync(
            IEnumerable<int> productIds, CancellationToken cancellationToken = default)
            => Task.FromResult(new Dictionary<int, (decimal?, int)>());

        public Task<Review> AddReviewAsync(Review review, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Product> CreateProductAsync(Product product, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<(IReadOnlyList<Product> Items, int TotalCount)> GetAdminProductsAsync(
            AdminProductFilterParams filter, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Product?> GetAdminProductByIdAsync(int id, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<bool> SlugExistsAsync(string slug, int? excludeProductId = null, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Product> UpdateProductAsync(Product product, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task SyncProductIngredientsAsync(int productId, string ingredientListRaw, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<AdminAnalyticsDto> GetAdminAnalyticsAsync(CancellationToken cancellationToken = default)
            => throw new NotImplementedException();
    }

    private sealed class FakeSkinProfileRepository : ISkinProfileRepository
    {
        private readonly SkinProfile? _profile;
        private readonly List<UserAllergy> _allergies;

        public FakeSkinProfileRepository(SkinProfile? profile, params string[] allergyNames)
        {
            _profile = profile;
            _allergies = allergyNames.Select((name, idx) => new UserAllergy
            {
                Id = idx + 1,
                UserId = profile?.UserId ?? 7,
                IngredientName = name
            }).ToList();
        }

        public Task<SkinProfile?> GetByUserIdAsync(int userId, CancellationToken ct = default)
            => Task.FromResult(_profile);

        public Task<SkinProfile> CreateAsync(SkinProfile profile, CancellationToken ct = default)
            => Task.FromResult(profile);

        public Task<SkinProfile> UpdateAsync(SkinProfile profile, CancellationToken ct = default)
            => Task.FromResult(profile);

        public Task<List<UserAllergy>> GetAllergiesByUserIdAsync(int userId, CancellationToken ct = default)
            => Task.FromResult(_allergies);

        public Task<UserAllergy> AddAllergyAsync(UserAllergy allergy, CancellationToken ct = default)
            => throw new NotImplementedException();

        public Task<bool> RemoveAllergyAsync(int allergyId, int userId, CancellationToken ct = default)
            => throw new NotImplementedException();

        public Task SyncAllergiesAsync(int userId, IEnumerable<string> allergyNames, CancellationToken ct = default)
            => throw new NotImplementedException();
    }

    private sealed class FakeToolRepository : IToolRepository
    {
        public Task<IReadOnlyList<Ingredient>> GetAllIngredientsAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Ingredient>>(Array.Empty<Ingredient>());

        public Task<IReadOnlyList<ConflictRule>> GetAllConflictRulesAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<ConflictRule>>(Array.Empty<ConflictRule>());

        public Task<IReadOnlyList<Product>> GetProductsForConflictCheckAsync(IReadOnlyList<int> productIds, CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Product>>(Array.Empty<Product>());
    }

    private static Product MakeProduct41(string ingredientListRaw) => new()
    {
        Id = 41,
        Code = "P0041",
        Name = "Glow Niacinamide Serum",
        Slug = "glow-niacinamide-serum",
        Department = "Skincare",
        CategoryId = 1,
        Category = new Category { Id = 1, Name = "Face Serums", Slug = "face-serums" },
        BrandId = 1,
        Brand = new Brand { Id = 1, Name = "BeautyAI Lab", Slug = "beautyai-lab" },
        PriceUsd = 38m,
        TargetSkinTypes = new[] { "Combination", "Oily", "Normal", "Dry" },
        IngredientListRaw = ingredientListRaw,
        SellingStatus = "Active"
    };

    [Fact]
    public async Task Product41_MainInciFragranceParfumAndBenzylBenzoate_PdpAndAnalyzerAgreeOnAllergyConflict()
    {
        var product = MakeProduct41(
            "Water, Glycerin, Butylene Glycol, Propanediol, Niacinamide, Sodium Hyaluronate, Fragrance/Parfum, Benzyl Benzoate");
        var skinProfile = new SkinProfile
        {
            Id = 1,
            UserId = 7,
            SkinType = SkinType.Combination,
            SkinConcerns = new List<string> { "Hydration & Barrier" },
            PrimaryGoal = "Barrier Care"
        };

        var skinRepo = new FakeSkinProfileRepository(skinProfile, "Fragrance");
        var productService = new ProductService(new FakeProductRepository(product), skinRepo);
        var toolsService = new ToolsService(new FakeToolRepository(), skinRepo);

        var pdp = await productService.GetProductDetailAsync("41", currentUserId: 7);
        var analyzer = await toolsService.AnalyzeInciAsync(
            new InciAnalysisRequest(
                IngredientsText: product.IngredientListRaw,
                ProductName: product.Name,
                Department: product.Department,
                Category: product.Category!.Name,
                TargetSkinTypes: product.TargetSkinTypes),
            currentUserId: 7);

        Assert.NotNull(pdp);
        Assert.Equal("AllergyConflict", analyzer.Verdict);
        Assert.Equal(analyzer.Verdict, pdp!.SuitabilityVerdict);
        Assert.True(pdp.HasAllergyWarning);
    }

    [Fact]
    public async Task Product41_MayContainFragranceParfum_PdpCatalogAndAnalyzerMustAllReturnAllergyConflict()
    {
        // Reproduces divergence where SuitabilityScoreCalculator uses SplitInciList (dropping May Contain)
        // while AnalyzeFormula checks rawTokens.Concat(mayContainTokens).
        var product = MakeProduct41(
            "Water, Glycerin, Niacinamide, Sodium Hyaluronate [+/- May Contain: Fragrance/Parfum, Benzyl Benzoate]");
        var skinProfile = new SkinProfile
        {
            Id = 1,
            UserId = 7,
            SkinType = SkinType.Combination,
            SkinConcerns = new List<string> { "Hydration & Barrier" },
            PrimaryGoal = "Barrier Care"
        };

        var skinRepo = new FakeSkinProfileRepository(skinProfile, "Fragrance");
        var productService = new ProductService(new FakeProductRepository(product), skinRepo);
        var toolsService = new ToolsService(new FakeToolRepository(), skinRepo);

        var pdp = await productService.GetProductDetailAsync("41", currentUserId: 7);
        var catalog = await productService.GetCatalogAsync(new ProductFilterParams(), currentUserId: 7);
        var analyzer = await toolsService.AnalyzeInciAsync(
            new InciAnalysisRequest(
                IngredientsText: product.IngredientListRaw,
                ProductName: product.Name,
                Department: product.Department,
                Category: product.Category!.Name,
                TargetSkinTypes: product.TargetSkinTypes),
            currentUserId: 7);

        Assert.NotNull(pdp);
        Assert.Equal("AllergyConflict", analyzer.Verdict);
        Assert.Equal(analyzer.Verdict, pdp!.SuitabilityVerdict);
        Assert.Equal(analyzer.Verdict, catalog.Items[0].SuitabilityVerdict);
    }

    [Fact]
    public async Task Product41_FragranceParfumAliasWithBenzylBenzoate_MatchesPerBrSkin08()
    {
        // Reproduces AllergenSynonyms["fragrance / parfum"] missing benzyl benzoate
        var product = MakeProduct41("Water, Glycerin, Niacinamide, Benzyl Benzoate");
        var skinProfile = new SkinProfile
        {
            Id = 1,
            UserId = 7,
            SkinType = SkinType.Combination,
            SkinConcerns = new List<string> { "Hydration & Barrier" },
            PrimaryGoal = "Barrier Care"
        };

        var skinRepo = new FakeSkinProfileRepository(skinProfile, "Fragrance / Parfum");
        var productService = new ProductService(new FakeProductRepository(product), skinRepo);
        var toolsService = new ToolsService(new FakeToolRepository(), skinRepo);

        var pdp = await productService.GetProductDetailAsync("41", currentUserId: 7);
        var analyzer = await toolsService.AnalyzeInciAsync(
            new InciAnalysisRequest(
                IngredientsText: product.IngredientListRaw,
                ProductName: product.Name,
                Department: product.Department,
                Category: product.Category!.Name,
                TargetSkinTypes: product.TargetSkinTypes),
            currentUserId: 7);

        Assert.NotNull(pdp);
        Assert.Equal("AllergyConflict", analyzer.Verdict);
        Assert.Equal(analyzer.Verdict, pdp!.SuitabilityVerdict);
    }

    [Fact]
    public async Task AutoInitializedBlankSkinProfile_PdpAndAnalyzerAgreeOnRequiresSkinId()
    {
        var product = MakeProduct41("Water, Glycerin, Niacinamide, Sodium Hyaluronate");
        var blankProfile = new SkinProfile
        {
            Id = 1,
            UserId = 7,
            SkinType = SkinType.Combination,
            SkinConcerns = new List<string>(),
            PrimaryGoal = "Maintain Healthy Skin"
        };

        var skinRepo = new FakeSkinProfileRepository(blankProfile);
        var productService = new ProductService(new FakeProductRepository(product), skinRepo);
        var toolsService = new ToolsService(new FakeToolRepository(), skinRepo);

        var pdp = await productService.GetProductDetailAsync("41", currentUserId: 7);
        var analyzer = await toolsService.AnalyzeInciAsync(
            new InciAnalysisRequest(
                IngredientsText: product.IngredientListRaw,
                ProductName: product.Name,
                Department: product.Department,
                Category: product.Category!.Name,
                TargetSkinTypes: product.TargetSkinTypes),
            currentUserId: 7);

        Assert.NotNull(pdp);
        Assert.Equal("RequiresSkinId", analyzer.Verdict);
        Assert.Equal(analyzer.Verdict, pdp!.SuitabilityVerdict);
    }

    [Fact]
    public async Task SensitiveSkin_WithEssentialOil_PdpAndAnalyzerAgreeOnMatchWithNotes()
    {
        var product = MakeProduct41("Water, Glycerin, Niacinamide, Lavandula Angustifolia Oil");
        var sensitiveProfile = new SkinProfile
        {
            Id = 1,
            UserId = 7,
            SkinType = SkinType.Sensitive,
            SkinConcerns = new List<string> { "Redness & Sensitivity" },
            PrimaryGoal = "Calm Skin"
        };

        var skinRepo = new FakeSkinProfileRepository(sensitiveProfile);
        var productService = new ProductService(new FakeProductRepository(product), skinRepo);
        var toolsService = new ToolsService(new FakeToolRepository(), skinRepo);

        var pdp = await productService.GetProductDetailAsync("41", currentUserId: 7);
        var analyzer = await toolsService.AnalyzeInciAsync(
            new InciAnalysisRequest(
                IngredientsText: product.IngredientListRaw,
                ProductName: product.Name,
                Department: product.Department,
                Category: product.Category!.Name,
                TargetSkinTypes: product.TargetSkinTypes),
            currentUserId: 7);

        Assert.NotNull(pdp);
        Assert.Equal("MatchWithNotes", analyzer.Verdict);
        Assert.Equal(analyzer.Verdict, pdp!.SuitabilityVerdict);
    }

    [Fact]
    public async Task FragranceBlacklist_DoesNotAutoFlagBenzylAlcoholPreservative_PerBrSkin08()
    {
        var product = MakeProduct41("Water, Glycerin, Niacinamide, Benzyl Alcohol");
        var skinProfile = new SkinProfile
        {
            Id = 1,
            UserId = 7,
            SkinType = SkinType.Combination,
            SkinConcerns = new List<string> { "Hydration & Barrier" },
            PrimaryGoal = "Barrier Care"
        };

        var skinRepo = new FakeSkinProfileRepository(skinProfile, "Fragrance");
        var productService = new ProductService(new FakeProductRepository(product), skinRepo);
        var toolsService = new ToolsService(new FakeToolRepository(), skinRepo);

        var pdp = await productService.GetProductDetailAsync("41", currentUserId: 7);
        var analyzer = await toolsService.AnalyzeInciAsync(
            new InciAnalysisRequest(
                IngredientsText: product.IngredientListRaw,
                ProductName: product.Name,
                Department: product.Department,
                Category: product.Category!.Name,
                TargetSkinTypes: product.TargetSkinTypes),
            currentUserId: 7);

        Assert.NotNull(pdp);
        Assert.Equal("GoodMatch", analyzer.Verdict);
        Assert.Equal(analyzer.Verdict, pdp!.SuitabilityVerdict);
        Assert.False(pdp.HasAllergyWarning);
    }
}
