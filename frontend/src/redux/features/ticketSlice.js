import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const ticketApi = createApi({
    reducerPath: 'ticketApi',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:5000/api/tickets',
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('token');
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        }
    }),
    tagTypes: ['Ticket', 'TicketStats', 'AgentWorkload'],
    endpoints: (builder) => ({
        // Create new ticket
        createTicket: builder.mutation({
            query: (ticketData) => ({
                url: '/',
                method: 'POST',
                body: ticketData
            }),
            invalidatesTags: ['Ticket', 'TicketStats', 'AgentWorkload']
        }),

        // Get all tickets with polling support
        getAllTickets: builder.query({
            query: (filters = {}) => {
                const params = new URLSearchParams();
                if (filters.status) params.append('status', filters.status);
                if (filters.priority) params.append('priority', filters.priority);
                if (filters.category) params.append('category', filters.category);
                if (filters.sortBy) params.append('sortBy', filters.sortBy);
                if (filters.order) params.append('order', filters.order);
                return `/?${params.toString()}`;
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.tickets.map(({ _id }) => ({ type: 'Ticket', id: _id })),
                        { type: 'Ticket', id: 'LIST' }
                    ]
                    : [{ type: 'Ticket', id: 'LIST' }],
            // Enable polling every 5 seconds for real-time updates
            pollingInterval: 5000,
            // Keep unused data for 60 seconds
            keepUnusedDataFor: 60
        }),

        // Get single ticket by ID with polling
        getTicketById: builder.query({
            query: (id) => `/${id}`,
            providesTags: (result, error, id) => [{ type: 'Ticket', id }],
            // Enable polling for single ticket view
            pollingInterval: 3000,
            keepUnusedDataFor: 60
        }),

        // Update ticket
        updateTicket: builder.mutation({
            query: ({ id, ...updates }) => ({
                url: `/${id}`,
                method: 'PUT',
                body: updates
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Ticket', id },
                { type: 'Ticket', id: 'LIST' },
                'TicketStats'
            ]
        }),

        // Delete ticket
        deleteTicket: builder.mutation({
            query: (id) => ({
                url: `/${id}`,
                method: 'DELETE'
            }),
            invalidatesTags: [
                { type: 'Ticket', id: 'LIST' },
                'TicketStats',
                'AgentWorkload'
            ]
        }),

        // Assign ticket manually
        assignTicket: builder.mutation({
            query: ({ ticketId, agentId }) => ({
                url: '/assign',
                method: 'POST',
                body: { ticketId, agentId }
            }),
            invalidatesTags: (result, error, { ticketId }) => [
                { type: 'Ticket', id: ticketId },
                { type: 'Ticket', id: 'LIST' },
                'AgentWorkload'
            ]
        }),

        // Auto-assign ticket
        autoAssignTicket: builder.mutation({
            query: (ticketId) => ({
                url: '/auto-assign',
                method: 'POST',
                body: { ticketId }
            }),
            invalidatesTags: (result, error, ticketId) => [
                { type: 'Ticket', id: ticketId },
                { type: 'Ticket', id: 'LIST' },
                'AgentWorkload'
            ]
        }),

        // Update ticket status
        updateTicketStatus: builder.mutation({
            query: ({ id, status }) => ({
                url: `/${id}/status`,
                method: 'PATCH',
                body: { status }
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Ticket', id },
                { type: 'Ticket', id: 'LIST' },
                'TicketStats',
                'AgentWorkload'
            ],
            // Optimistic update for instant UI feedback
            async onQueryStarted({ id, status }, { dispatch, queryFulfilled }) {
                const patchResult = dispatch(
                    ticketApi.util.updateQueryData('getTicketById', id, (draft) => {
                        Object.assign(draft, {
                            ticket: { ...draft.ticket, status }
                        });
                    })
                );
                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            }
        }),

        // Add comment to ticket with optimistic update
        addComment: builder.mutation({
            query: ({ id, content, isInternal }) => ({
                url: `/${id}/comments`,
                method: 'POST',
                body: { content, isInternal }
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Ticket', id },
                { type: 'Ticket', id: 'LIST' }
            ],
            // Optimistic update for instant comment display
            async onQueryStarted({ id, content, isInternal }, { dispatch, queryFulfilled }) {
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                const tempComment = {
                    content,
                    isInternal,
                    author: {
                        _id: user._id,
                        firstname: user.firstname,
                        lastname: user.lastname,
                        email: user.email,
                        role: user.role
                    },
                    createdAt: new Date().toISOString(),
                    _id: 'temp-' + Date.now()
                };

                const patchResult = dispatch(
                    ticketApi.util.updateQueryData('getTicketById', id, (draft) => {
                        if (draft.ticket?.comments) {
                            draft.ticket.comments.push(tempComment);
                        }
                    })
                );

                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            }
        }),

        // Get ticket statistics with polling
        getTicketStats: builder.query({
            query: () => '/stats',
            providesTags: ['TicketStats'],
            pollingInterval: 10000, // Poll every 10 seconds
            keepUnusedDataFor: 120
        }),

        // Get agent workload with polling
        getAgentWorkload: builder.query({
            query: () => '/agent-workload',
            providesTags: ['AgentWorkload'],
            pollingInterval: 10000, // Poll every 10 seconds
            keepUnusedDataFor: 120
        })
    })
});

export const {
    useCreateTicketMutation,
    useGetAllTicketsQuery,
    useGetTicketByIdQuery,
    useUpdateTicketMutation,
    useDeleteTicketMutation,
    useAssignTicketMutation,
    useAutoAssignTicketMutation,
    useUpdateTicketStatusMutation,
    useAddCommentMutation,
    useGetTicketStatsQuery,
    useGetAgentWorkloadQuery
} = ticketApi;