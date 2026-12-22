import { createApiClient } from './client'

export { ApiError, type ApiErrorCode } from './client'

/** The app's single API client. Tests replace it with vi.mock('@/api'). */
export const api = createApiClient()
