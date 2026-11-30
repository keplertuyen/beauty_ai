using BeautyAI.Application.DTOs;
using BeautyAI.Application.Interfaces.Repositories;
using BeautyAI.Application.Interfaces.Services;
using BeautyAI.Application.Services;
using BeautyAI.Domain.Entities;
using BeautyAI.Domain.Enums;
using Xunit;

namespace BeautyAI.UnitTests;

public class RoutineServiceTests
{
    private sealed class StubProductRepository : IProductRepository
    {
        private readonly IReadOnlyList<Product> _products;
        public IReadOnlyList<string>? LastAllergyBlacklist { get; private set; }

        public StubProductRepository(IReadOnlyList<Product> products) => _products = products;

        public Task<(IReadOnlyList<Product> Items, int TotalCount)> GetProductsAsync(
            ProductFilterParams filter,
            IEnumerable<string>? allergyBlacklist,
            CancellationToken cancellationToken = default)
        {
            LastAllergyBlacklist = allergyBlacklist?.ToList();
            return Task.FromResult((_products, _products.Count));
        }

        public Task<Product?> GetProductByIdAsync(int id, CancellationToken cancellationToken = default)
            => Task.FromResult(_products.FirstOrDefault(p => p.Id == id));

        public Task<Product?> GetProductByCodeOrSlugAsync(string codeOrSlug, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<IReadOnlyList<Category>> GetCategoriesAsync(CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<IReadOnlyList<Brand>> GetBrandsAsync(CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<IReadOnlyList<Product>> GetSimilarProductsAsync(int productId, int categoryId, IEnumerable<string>? allergyBlacklist, int limit = 6, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<(decimal? AverageRating, int ReviewsCount, IReadOnlyDictionary<int, int> Distribution)> GetProductReviewStatsAsync(int productId, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Dictionary<int, (decimal? AverageRating, int ReviewsCount)>> GetProductsReviewStatsAsync(IEnumerable<int> productIds, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<(IReadOnlyList<Review> Items, int TotalCount)> GetProductReviewsAsync(int productId, string? skinType = null, int page = 1, int pageSize = 10, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Review> AddReviewAsync(Review review, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Product> CreateProductAsync(Product product, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<(IReadOnlyList<Product> Items, int TotalCount)> GetAdminProductsAsync(AdminProductFilterParams filter, CancellationToken cancellationToken = default)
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

    private sealed class StubSkinProfileRepository : ISkinProfileRepository
    {
        private readonly SkinProfile? _profile;
        private readonly List<UserAllergy> _allergies;

        public StubSkinProfileRepository(SkinProfile? profile = null, List<UserAllergy>? allergies = null)
        {
            _profile = profile;
            _allergies = allergies ?? new List<UserAllergy>();
        }

        public Task<SkinProfile?> GetByUserIdAsync(int userId, CancellationToken ct = default) => Task.FromResult(_profile);
        public Task<SkinProfile> CreateAsync(SkinProfile profile, CancellationToken ct = default) => Task.FromResult(profile);
        public Task<SkinProfile> UpdateAsync(SkinProfile profile, CancellationToken ct = default) => Task.FromResult(profile);
        public Task<List<UserAllergy>> GetAllergiesByUserIdAsync(int userId, CancellationToken ct = default) => Task.FromResult(_allergies);
        public Task<UserAllergy> AddAllergyAsync(UserAllergy allergy, CancellationToken ct = default) => Task.FromResult(allergy);
        public Task<bool> RemoveAllergyAsync(int allergyId, int userId, CancellationToken ct = default) => Task.FromResult(false);
        public Task SyncAllergiesAsync(int userId, IEnumerable<string> allergyNames, CancellationToken ct = default) => Task.CompletedTask;
    }

    private sealed class StubToolsService : IToolsService
    {
        public Task<InciAnalysisResponse> AnalyzeInciAsync(InciAnalysisRequest request, int? currentUserId = null, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<ConflictCheckResponse> CheckCartConflictsAsync(ConflictCheckRequest request, CancellationToken cancellationToken = default)
            => Task.FromResult(new ConflictCheckResponse(false, Array.Empty<ConflictDetailDto>()));

        public Task<object> GetSkinTypeGuideAsync(string area = "face", CancellationToken cancellationToken = default)
            => throw new NotImplementedException();
    }

    private sealed class StubRoutineRepository : IRoutineRepository
    {
        public Task<SavedRoutine> CreateAsync(SavedRoutine routine, CancellationToken cancellationToken = default) => Task.FromResult(routine);
        public Task<SavedRoutine?> GetByIdAsync(int id, CancellationToken cancellationToken = default) => Task.FromResult<SavedRoutine?>(null);
        public Task<IReadOnlyList<SavedRoutine>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<SavedRoutine>>(Array.Empty<SavedRoutine>());
        public Task<bool> DeleteAsync(int id, int userId, CancellationToken cancellationToken = default) => Task.FromResult(true);
    }

    private static Product MakeProduct(int id, string name, string category, decimal price, decimal rating = 4.5m) => new()
    {
        Id = id,
        Code = $"P{id:D4}",
        Name = name,
        Slug = $"prod-{id}",
        PriceUsd = price,
        AvgRating = rating,
        ReviewsCount = 100,
        Brand = new Brand { Id = 1, Name = "TestBrand", Slug = "test-brand" },
        Category = new Category { Id = id, Name = category, Slug = category.ToLowerInvariant().Replace(" ", "-") },
        TargetSkinTypes = new[] { "Combination", "All" },
        IngredientListRaw = "Water, Glycerin",
        SellingStatus = "Active"
    };

    [Fact]
    public async Task GenerateRoutineAsync_ToneAndPrep_NeverSelectsFaceOil()
    {
        var products = new[]
        {
            MakeProduct(1, "Gentle Foaming Cleanser", "Cleansers", 28m),
            MakeProduct(2, "Luxury Antioxidant Face Oil", "Moisturizers", 78m, 4.9m),
            MakeProduct(3, "Hydrating Rose Toner", "Toners", 32m, 4.6m),
            MakeProduct(4, "Daily Barrier Moisturizer", "Moisturizers", 42m),
            MakeProduct(5, "Invisible SPF 50 Sunscreen", "Sunscreen", 36m),
        };

        var service = new RoutineService(
            new StubProductRepository(products),
            new StubSkinProfileRepository(),
            new StubToolsService(),
            new StubRoutineRepository());

        var result = await service.GenerateRoutineAsync(null, new GenerateRoutineRequest("Combination", "Medium"));

        var toneStep = result.DetailedSteps.FirstOrDefault(s => s.StepName == "Tone & Prep");
        Assert.NotNull(toneStep);
        Assert.Equal("Hydrating Rose Toner", toneStep!.Product.Name);
    }

    [Fact]
    public async Task GenerateRoutineAsync_ExfoliatingEnzymePolish_ExcludedFromDailyCleansers()
    {
        var products = new[]
        {
            MakeProduct(1, "The Rice Polish Enzyme Powder", "Cleansers", 68m, 4.9m),
            MakeProduct(2, "Soothing Amino Gel Cleanser", "Cleansers", 26m, 4.6m),
            MakeProduct(3, "Gentle Cleansing Balm", "Cleansers", 34m, 4.7m),
            MakeProduct(4, "Barrier Repair Cream", "Moisturizers", 45m),
        };

        var service = new RoutineService(
            new StubProductRepository(products),
            new StubSkinProfileRepository(),
            new StubToolsService(),
            new StubRoutineRepository());

        var result = await service.GenerateRoutineAsync(null, new GenerateRoutineRequest("Combination", "Medium"));

        var cleanseSteps = result.DetailedSteps.Where(s => s.StepName is "Cleanse" or "Evening Cleanse").ToList();
        Assert.NotEmpty(cleanseSteps);
        Assert.DoesNotContain(cleanseSteps, s => s.Product.Name.Contains("Enzyme", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(result.DetailedSteps, s => s.StepName == "Double Cleanse");
    }

    [Fact]
    public async Task GenerateRoutineAsync_TotalCostUsd_CountsEachUniqueProductOnce()
    {
        var products = new[]
        {
            MakeProduct(1, "Gentle Gel Cleanser", "Cleansers", 30m),
            MakeProduct(2, "Daily Barrier Moisturizer", "Moisturizers", 50m),
            MakeProduct(3, "Retinol Night Serum", "Treatments", 60m),
        };

        var service = new RoutineService(
            new StubProductRepository(products),
            new StubSkinProfileRepository(),
            new StubToolsService(),
            new StubRoutineRepository());

        var result = await service.GenerateRoutineAsync(null, new GenerateRoutineRequest("Combination", "Medium"));

        var uniqueSum = result.DetailedSteps
            .Select(s => s.Product)
            .DistinctBy(p => p.Id)
            .Sum(p => p.PriceUsd);

        Assert.Equal(uniqueSum, result.TotalCostUsd);
    }

    [Fact]
    public async Task GenerateRoutineAsync_AuthenticatedUser_ForwardsAllergyBlacklist()
    {
        var repo = new StubProductRepository(new[]
        {
            MakeProduct(1, "Fragrance-Free Cleanser", "Cleansers", 25m),
            MakeProduct(2, "Fragrance-Free Moisturizer", "Moisturizers", 35m),
        });
        var skinRepo = new StubSkinProfileRepository(
            new SkinProfile { UserId = 7, SkinType = SkinType.Sensitive, BudgetLevel = BudgetLevel.Medium },
            new List<UserAllergy> { new() { UserId = 7, IngredientName = "Fragrance" } });

        var service = new RoutineService(repo, skinRepo, new StubToolsService(), new StubRoutineRepository());

        await service.GenerateRoutineAsync(7, new GenerateRoutineRequest(null, null));

        Assert.NotNull(repo.LastAllergyBlacklist);
        Assert.Contains("Fragrance", repo.LastAllergyBlacklist!);
    }
}
