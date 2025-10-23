import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const analyticsApi = createApi({
    reducerPath: 'analyticsApi',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:5000/api',
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('token');
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        }
    }),
    tagTypes: ['Analytics'],
    endpoints: (builder) => ({
        getAnalytics: builder.query({
            query: (timeRange = '3months') => `/analytics/overview?timeRange=${timeRange}`,
            providesTags: ['Analytics']
        }),
        getAgentPerformance: builder.query({
            query: () => '/analytics/agent-performance',
            providesTags: ['Analytics']
        }),
        getCustomerSatisfaction: builder.query({
            query: () => '/analytics/customer-satisfaction',
            providesTags: ['Analytics']
        })
    })
});

export const {
    useGetAnalyticsQuery,
    useGetAgentPerformanceQuery,
    useGetCustomerSatisfactionQuery
} = analyticsApi;