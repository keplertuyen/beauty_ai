using BeautyAI.Application.DTOs;
using BeautyAI.Application.Interfaces.Repositories;
using BeautyAI.Application.Services;
using BeautyAI.Domain.Entities;
using BeautyAI.Domain.Enums;
using Xunit;

namespace BeautyAI.UnitTests;

public class SkinProfileServiceTests
{
    private sealed class InMemoryUserRepository : IUserRepository
    {
        private readonly Dictionary<int, User> _users = new();

        public InMemoryUserRepository(params User[] seed)
        {
            foreach (var u in seed) _users[u.Id] = u;
        }

        public Task<User?> GetByIdAsync(int id, CancellationToken ct = default)
            => Task.FromResult(_users.TryGetValue(id, out var u) ? u : null);

        public Task<User?> GetByEmailAsync(string email, CancellationToken ct = default)
            => Task.FromResult(_users.Values.FirstOrDefault(u => u.Email.Equals(email, StringComparison.OrdinalIgnoreCase)));

        public Task<bool> ExistsByEmailAsync(string email, CancellationToken ct = default)
            => Task.FromResult(_users.Values.Any(u => u.Email.Equals(email, StringComparison.OrdinalIgnoreCase)));

        public Task<User> CreateAsync(User user, CancellationToken ct = default)
        {
            _users[user.Id] = user;
            return Task.FromResult(user);
        }

        public Task<User> UpdateAsync(User user, CancellationToken ct = default)
        {
            _users[user.Id] = user;
            return Task.FromResult(user);
        }
    }

    private sealed class InMemorySkinProfileRepository : ISkinProfileRepository
    {
        public SkinProfile? Profile { get; set; }
        public List<UserAllergy> Allergies { get; set; } = new();
        public int SyncCallCount { get; private set; }
        private int _nextAllergyId = 100;

        public Task<SkinProfile?> GetByUserIdAsync(int userId, CancellationToken ct = default)
            => Task.FromResult(Profile?.UserId == userId ? Profile : null);

        public Task<SkinProfile> CreateAsync(SkinProfile profile, CancellationToken ct = default)
        {
            Profile = profile;
            return Task.FromResult(profile);
        }

        public Task<SkinProfile> UpdateAsync(SkinProfile profile, CancellationToken ct = default)
        {
            Profile = profile;
            return Task.FromResult(profile);
        }

        public Task<List<UserAllergy>> GetAllergiesByUserIdAsync(int userId, CancellationToken ct = default)
            => Task.FromResult(Allergies.Where(a => a.UserId == userId).ToList());

        public Task<UserAllergy> AddAllergyAsync(UserAllergy allergy, CancellationToken ct = default)
        {
            allergy.Id = ++_nextAllergyId;
            Allergies.Add(allergy);
            return Task.FromResult(allergy);
        }

        public Task<bool> RemoveAllergyAsync(int allergyId, int userId, CancellationToken ct = default)
        {
            var removed = Allergies.RemoveAll(a => a.Id == allergyId && a.UserId == userId);
            return Task.FromResult(removed > 0);
        }

        public Task SyncAllergiesAsync(int userId, IEnumerable<string> allergyNames, CancellationToken ct = default)
        {
            SyncCallCount++;
            var target = allergyNames
                .Where(n => !string.IsNullOrWhiteSpace(n))
                .Select(n => n.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            Allergies.RemoveAll(a => a.UserId == userId && !target.Contains(a.IngredientName));

            var currentNames = Allergies
                .Where(a => a.UserId == userId)
                .Select(a => a.IngredientName)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            foreach (var name in target)
            {
                if (!currentNames.Contains(name))
                {
                    Allergies.Add(new UserAllergy
                    {
                        Id = ++_nextAllergyId,
                        UserId = userId,
                        IngredientName = name
                    });
                }
            }

            return Task.CompletedTask;
        }
    }

    private static (SkinProfileService Service, InMemorySkinProfileRepository Repo) CreateSeededService()
    {
        var userRepo = new InMemoryUserRepository(new User
        {
            Id = 7,
            Email = "skin@beautyai.test",
            FullName = "Skin Tester",
            PasswordHash = "hash"
        });

        var skinRepo = new InMemorySkinProfileRepository
        {
            Profile = new SkinProfile
            {
                Id = 1,
                UserId = 7,
                SkinType = SkinType.Oily,
                SkinConcerns = new List<string> { "Acne & Blemishes", "Pore & Oil Control" },
                PrimaryGoal = "Clear Pores Gently",
                BudgetLevel = BudgetLevel.High
            },
            Allergies = new List<UserAllergy>
            {
                new() { Id = 10, UserId = 7, IngredientName = "Fragrance" }
            }
        };

        return (new SkinProfileService(skinRepo, userRepo), skinRepo);
    }

    [Fact]
    public async Task UpdateSkinProfileAsync_NullOptionalFields_PreservesExistingAllergiesGoalConcernsAndBudget()
    {
        var (service, repo) = CreateSeededService();

        var result = await service.UpdateSkinProfileAsync(
            userId: 7,
            request: new UpdateDigitalSkinIdRequest(
                SkinType: "Combination",
                AllergyNames: null,
                SkinConcerns: null,
                PrimaryGoal: null,
                BudgetLevel: null
            )
        );

        Assert.Equal("Combination", result.SkinType);
        Assert.Equal("Clear Pores Gently", result.PrimaryGoal);
        Assert.Equal("High", result.BudgetLevel);
        Assert.Equal(new[] { "Acne & Blemishes", "Pore & Oil Control" }, result.SkinConcerns);
        Assert.Single(result.Allergies);
        Assert.Equal("Fragrance", result.Allergies[0].IngredientName);
        Assert.Equal(0, repo.SyncCallCount);
    }

    [Fact]
    public async Task UpdateSkinProfileAsync_EmptyAllergyNamesArray_ExplicitlyClearsAllergies()
    {
        var (service, repo) = CreateSeededService();

        var result = await service.UpdateSkinProfileAsync(
            userId: 7,
            request: new UpdateDigitalSkinIdRequest(
                AllergyNames: new List<string>()
            )
        );

        Assert.Empty(result.Allergies);
        Assert.Equal(1, repo.SyncCallCount);
        Assert.Equal("Oily", result.SkinType);
        Assert.Equal("Clear Pores Gently", result.PrimaryGoal);
    }

    [Fact]
    public async Task UpdateSkinProfileAsync_ProvidedAllergyNames_ReplacesBlacklist()
    {
        var (service, repo) = CreateSeededService();

        var result = await service.UpdateSkinProfileAsync(
            userId: 7,
            request: new UpdateDigitalSkinIdRequest(
                AllergyNames: new List<string> { "Fragrance", "Alcohol Denat" }
            )
        );

        Assert.Equal(1, repo.SyncCallCount);
        Assert.Equal(2, result.Allergies.Count);
        Assert.Contains(result.Allergies, a => a.IngredientName == "Fragrance");
        Assert.Contains(result.Allergies, a => a.IngredientName == "Alcohol Denat");
    }
}
