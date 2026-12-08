import axios from 'axios'

const axiosInstance = axios.create({
    // Local development uses Vite proxy.
    // Production uses Nginx reverse proxy.
    baseURL: '',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
})

const statusMessages = {
    400: 'The payroll service rejected the request. Review its validation details and confirm the employee has a salary structure and attendance data.',
    404: 'The requested record or API route was not found.',
    405: 'This operation is not supported by the backend.',
    500: 'The server encountered an error. Please try again later.',
    503: 'The API Gateway or requested service is currently unavailable.',
}

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (!error.response) {
            error.userMessage = 'Unable to reach the backend. Check that the services are running.'
            return Promise.reject(error)
        }

        const status = error.response.status
        const backendMessage = error.response.data
        const validationErrors = backendMessage?.errors
        const validationMessage = Array.isArray(validationErrors)
            ? validationErrors.map((item) => typeof item === 'string' ? item : item?.defaultMessage || item?.message || JSON.stringify(item)).join(' ')
            : validationErrors && typeof validationErrors === 'object'
                ? Object.entries(validationErrors).map(([field, detail]) => `${field}: ${detail}`).join(' ')
                : ''
        const message = typeof backendMessage === 'string'
            ? backendMessage
            : backendMessage?.message || backendMessage?.error || backendMessage?.detail || validationMessage

        error.statusCode = status
        error.userMessage = `HTTP ${status}: ${message || statusMessages[status] || 'The request could not be completed.'}`
        return Promise.reject(error)
    },
)

export default axiosInstance