import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const feedbackApi = createApi({
    reducerPath: 'feedbackApi',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:5000/api/feedback',
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.token;
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            return headers;
        }
    }),
    tagTypes: ['Feedback'],
    endpoints: (builder) => ({
        submitFeedback: builder.mutation({
            query: (feedbackData) => ({
                url: '/',
                method: 'POST',
                body: feedbackData
            }),
            invalidatesTags: ['Feedback']
        }),
        getFeedbackByTicket: builder.query({
            query: (ticketId) => `/ticket/${ticketId}`,
            providesTags: ['Feedback']
        }),
        getAllFeedback: builder.query({
            query: (params) => ({
                url: '/',
                params
            }),
            providesTags: ['Feedback']
        }),
        getFeedbackStats: builder.query({
            query: () => '/stats',
            providesTags: ['Feedback']
        })
    })
});

export const {
    useSubmitFeedbackMutation,
    useGetFeedbackByTicketQuery,
    useGetAllFeedbackQuery,
    useGetFeedbackStatsQuery
} = feedbackApi;