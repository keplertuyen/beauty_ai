import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SkinIdQuickModal from '../SkinIdQuickModal';

const mockUpdateSkinProfile = vi.fn();
const mockGetMe = vi.fn();
const mockSetUser = vi.fn();
let mockUser = null;

vi.mock('../../services/api', () => ({
  updateSkinProfile: (...args) => mockUpdateSkinProfile(...args),
  getMe: (...args) => mockGetMe(...args),
}));

vi.mock('../../context/AppContext', () => ({
  useApp: () => ({
    user: mockUser,
    setUser: mockSetUser,
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('SkinIdQuickModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = null;
    mockUpdateSkinProfile.mockResolvedValue({ data: {} });
    mockGetMe.mockResolvedValue({
      data: {
        id: 7,
        fullName: 'Skin Tester',
        email: 'skin@beautyai.test',
        skinProfile: {
          skinType: 'Oily',
          allergies: [{ id: 1, ingredientName: 'Fragrance' }],
          skinConcerns: ['Acne & Blemishes'],
          primaryGoal: 'Clear Pores Gently',
          budgetLevel: 'High',
        },
      },
    });
  });

  it('hydrates existing Fragrance blacklist when user.skinProfile loads after initial mount', async () => {
    // 1. Mount closed while user is still null (simulating initial page mount before /auth/me resolves)
    const { rerender } = render(
      <SkinIdQuickModal isOpen={false} onClose={vi.fn()} onSaved={vi.fn()} />
    );

    // 2. User profile finishes loading with Fragrance blacklist + Oily skin + custom goal
    mockUser = {
      id: 7,
      fullName: 'Skin Tester',
      skin_type: 'Oily',
      skinProfile: {
        skinType: 'Oily',
        allergies: [{ id: 1, ingredientName: 'Fragrance' }],
        skinConcerns: ['Acne & Blemishes'],
        primaryGoal: 'Clear Pores Gently',
        budgetLevel: 'High',
      },
    };

    // 3. Open modal after profile is loaded
    rerender(<SkinIdQuickModal isOpen={true} onClose={vi.fn()} onSaved={vi.fn()} />);

    expect(screen.getByText(/Active Blacklist \(1\): Fragrance/i)).toBeInTheDocument();
  });

  it('sends only changed fields and never overwrites primaryGoal or untouched Fragrance blacklist', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onSaved = vi.fn();

    mockUser = {
      id: 7,
      fullName: 'Skin Tester',
      skin_type: 'Oily',
      skinProfile: {
        skinType: 'Oily',
        allergies: [{ id: 1, ingredientName: 'Fragrance' }],
        skinConcerns: ['Acne & Blemishes'],
        primaryGoal: 'Clear Pores Gently',
        budgetLevel: 'High',
      },
    };

    render(<SkinIdQuickModal isOpen={true} onClose={onClose} onSaved={onSaved} />);

    // Change only skin type from Oily -> Dry
    await user.click(screen.getByRole('button', { name: /^Dry\b/i }));
    await user.click(screen.getByRole('button', { name: /Save Skin ID/i }));

    await waitFor(() => {
      expect(mockUpdateSkinProfile).toHaveBeenCalledTimes(1);
    });

    const sentPayload = mockUpdateSkinProfile.mock.calls[0][0];
    expect(sentPayload).toEqual({ skinType: 'Dry' });
    expect(sentPayload).not.toHaveProperty('allergyNames');
    expect(sentPayload).not.toHaveProperty('primaryGoal');
    expect(sentPayload).not.toHaveProperty('budgetLevel');
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('sends allergyNames: [] only when user explicitly removes Fragrance', async () => {
    const user = userEvent.setup();
    mockUser = {
      id: 7,
      fullName: 'Skin Tester',
      skin_type: 'Combination',
      skinProfile: {
        skinType: 'Combination',
        allergies: [{ id: 1, ingredientName: 'Fragrance' }],
        skinConcerns: ['Hydration & Barrier'],
        primaryGoal: 'Clear Pores Gently',
        budgetLevel: 'Medium',
      },
    };

    render(<SkinIdQuickModal isOpen={true} onClose={vi.fn()} onSaved={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /^Fragrance$/i }));
    await user.click(screen.getByRole('button', { name: /Save Skin ID/i }));

    await waitFor(() => {
      expect(mockUpdateSkinProfile).toHaveBeenCalledTimes(1);
    });

    expect(mockUpdateSkinProfile.mock.calls[0][0]).toEqual({ allergyNames: [] });
  });

  it('does not call updateSkinProfile when user saves with no changes', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    mockUser = {
      id: 7,
      fullName: 'Skin Tester',
      skin_type: 'Combination',
      skinProfile: {
        skinType: 'Combination',
        allergies: [{ id: 1, ingredientName: 'Fragrance' }],
        skinConcerns: ['Hydration & Barrier'],
        primaryGoal: 'Clear Pores Gently',
        budgetLevel: 'Medium',
      },
    };

    render(<SkinIdQuickModal isOpen={true} onClose={onClose} onSaved={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /Save Skin ID/i }));

    expect(mockUpdateSkinProfile).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
