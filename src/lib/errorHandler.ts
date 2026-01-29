
interface ApiError {
  response?: {
    data?: {
      status?: 'success' | 'fail' | 'error';
      data?: {
        message?: string | string[];
      };
      message?: string | string[];
      error?: string;
      statusCode?: number;
    };
    status?: number;
  };
  message?: string;
}

/**
 * Extracts a clear error message from an API error response
 * Handles various error formats from NestJS and other backends
 */
export function getErrorMessage(error: unknown): string {
  const err = error as ApiError;

  // Check for status: 'fail' with nested data.message
  if (err.response?.data?.status === 'fail' && err.response?.data?.data?.message) {
    const msg = err.response.data.data.message;
    
    // If message is an array (validation errors), join them
    if (Array.isArray(msg)) {
      return msg.join(', ');
    }
    
    // If message is a string, return it
    if (typeof msg === 'string') {
      return msg;
    }
  }

  // Check for response data message (NestJS standard format)
  if (err.response?.data?.message) {
    const msg = err.response.data.message;
    
    // If message is an array (validation errors), join them
    if (Array.isArray(msg)) {
      return msg.join(', ');
    }
    
    // If message is a string, return it
    if (typeof msg === 'string') {
      return msg;
    }
  }

  // Check for error field
  if (err.response?.data?.error) {
    return err.response.data.error;
  }

  // Check for generic error message
  if (err.message) {
    return err.message;
  }

  // HTTP status code fallbacks
  const status = err.response?.status || err.response?.data?.statusCode;
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 401:
      return 'Unauthorized. Please log in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'This resource already exists.';
    case 422:
      return 'The provided data could not be processed.';
    case 500:
      return 'An internal server error occurred. Please try again later.';
    case 503:
      return 'Service is temporarily unavailable. Please try again later.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
}

/**
 * Creates a user-friendly toast error object
 */
export function createErrorToast(error: unknown, defaultTitle = 'Operation failed') {
  return {
    title: defaultTitle,
    description: getErrorMessage(error),
    variant: 'destructive' as const,
  };
}
