export interface AppError {
  code: string;
  message: string;
  userFriendlyMessage: string;
}

export function handleAppError(error: unknown): AppError {
  console.error('[Remember App Error]:', error);

  const errObj = error as { code?: string; message?: string };
  const code = errObj?.code || 'UNKNOWN_ERROR';
  const rawMessage = errObj?.message || String(error);

  let userFriendlyMessage = 'An unexpected error occurred. Please try again.';

  if (code.includes('auth/popup-closed-by-user')) {
    userFriendlyMessage = 'Sign-in window was closed before completion. Please try again.';
  } else if (code.includes('auth/cancelled-popup-request')) {
    userFriendlyMessage = 'Sign-in request was cancelled.';
  } else if (code.includes('auth/network-request-failed')) {
    userFriendlyMessage = 'Network connection failed. Please check your internet connection.';
  } else if (code.includes('auth/user-disabled')) {
    userFriendlyMessage = 'This account has been disabled. Please contact support.';
  } else if (code.includes('permission-denied') || rawMessage.includes('permission')) {
    userFriendlyMessage = 'Access denied. You do not have permission to perform this action.';
  } else if (code.includes('unauthenticated') || rawMessage.includes('session')) {
    userFriendlyMessage = 'Your session has expired. Please sign in again.';
  } else if (rawMessage.includes('NetworkError') || rawMessage.includes('Failed to fetch')) {
    userFriendlyMessage = 'Network error encountered. Please check your connection.';
  }

  return {
    code,
    message: rawMessage,
    userFriendlyMessage,
  };
}
