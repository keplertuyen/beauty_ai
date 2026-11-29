import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AppProvider, useApp } from '../AppContext';

const mockGetMe = vi.fn();

vi.mock('../../services/api', () => ({
  login: vi.fn(),
  register: vi.fn(),
  getMe: (...args) => mockGetMe(...args),
  getProduct: vi.fn(),
  checkProductConflicts: vi.fn().mockResolvedValue({ data: { has_conflict: false, conflicts: [] } }),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function Probe() {
  const { user, authLoading } = useApp();
  return (
    <div>
      <span data-testid="auth-loading">{String(authLoading)}</span>
      <span data-testid="skin-type">{user?.skinProfile?.skinType || 'none'}</span>
      <span data-testid="allergies">
        {(user?.skinProfile?.allergies || []).map((a) => a.ingredientName).join(',')}
      </span>
    </div>
  );
}

describe('AppContext auth & skinProfile hydration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('starts with authLoading=false when no token is stored', () => {
    render(
      <AppProvider>
        <Probe />
      </AppProvider>
    );

    expect(screen.getByTestId('auth-loading')).toHaveTextContent('false');
    expect(screen.getByTestId('skin-type')).toHaveTextContent('none');
    expect(mockGetMe).not.toHaveBeenCalled();
  });

  it('keeps authLoading=true until /auth/me resolves with user.skinProfile and allergies', async () => {
    localStorage.setItem('beautyai_token', 'fake.jwt.token');

    let resolveGetMe;
    mockGetMe.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveGetMe = resolve;
        })
    );

    render(
      <AppProvider>
        <Probe />
      </AppProvider>
    );

    // Before /auth/me resolves, authLoading MUST be true so consumers do not open SkinIdQuickModal prematurely
    expect(screen.getByTestId('auth-loading')).toHaveTextContent('true');

    resolveGetMe({
      data: {
        id: 7,
        fullName: 'Skin Tester',
        email: 'skin@beautyai.test',
        skinProfile: {
          skinType: 'Combination',
          allergies: [{ id: 1, ingredientName: 'Fragrance' }],
          skinConcerns: ['Hydration & Barrier'],
          primaryGoal: 'Barrier Care',
          budgetLevel: 'Medium',
        },
      },
    });

    await waitFor(() => {
      expect(screen.getByTestId('auth-loading')).toHaveTextContent('false');
    });

    expect(screen.getByTestId('skin-type')).toHaveTextContent('Combination');
    expect(screen.getByTestId('allergies')).toHaveTextContent('Fragrance');
  });
});
