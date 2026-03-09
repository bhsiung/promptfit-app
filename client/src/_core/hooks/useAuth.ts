// Auth removed — stub hook always returns unauthenticated state.

export function useAuth(_options?: unknown) {
  return {
    user: null,
    loading: false,
    error: null,
    isAuthenticated: false,
    refresh: () => Promise.resolve(),
    logout: () => Promise.resolve(),
  };
}
