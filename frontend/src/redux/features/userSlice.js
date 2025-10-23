import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const userApi = createApi({
    reducerPath: 'userApi',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:5000/api/users',
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('token');
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        }
    }),
    tagTypes: ['User', 'UserStats'],
    endpoints: (builder) => ({
        registerUser: builder.mutation({
            query: (userData) => ({
                url: '/register',
                method: 'POST',
                body: userData
            }),
            invalidatesTags: ['User', 'UserStats']
        }),

        loginUser: builder.mutation({
            query: (credentials) => ({
                url: '/login',
                method: 'POST',
                body: credentials
            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    const { data } = await queryFulfilled;
                    // Store token in localStorage
                    if (data.token) {
                        localStorage.setItem('token', data.token);
                        localStorage.setItem('user', JSON.stringify(data.user));
                    }
                } catch (error) {
                    console.error('Login failed:', error);
                }
            }
        }),

        getCurrentUser: builder.query({
            query: () => '/me',
            providesTags: ['User']
        }),

        getAllUsers: builder.query({
            query: (filters = {}) => {
                const params = new URLSearchParams();
                if (filters.role) params.append('role', filters.role);
                if (filters.availability) params.append('availability', filters.availability);
                if (filters.sortBy) params.append('sortBy', filters.sortBy);
                if (filters.order) params.append('order', filters.order);
                return `/?${params.toString()}`;
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.users.map(({ _id }) => ({ type: 'User', id: _id })),
                        { type: 'User', id: 'LIST' }
                    ]
                    : [{ type: 'User', id: 'LIST' }]
        }),

        getUserById: builder.query({
            query: (id) => `/${id}`,
            providesTags: (result, error, id) => [{ type: 'User', id }]
        }),

        getUsersByRole: builder.query({
            query: (role) => `/role/${role}`,
            providesTags: (result, error, role) => [{ type: 'User', id: `ROLE-${role}` }]
        }),

        updateUser: builder.mutation({
            query: ({ id, ...userData }) => ({
                url: `/${id}`,
                method: 'PUT',
                body: userData
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'User', id },
                { type: 'User', id: 'LIST' }
            ]
        }),

        updateUserAvailability: builder.mutation({
            query: ({ id, availability }) => ({
                url: `/${id}/availability`,
                method: 'PATCH',
                body: { availability }
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'User', id },
                { type: 'User', id: 'LIST' }
            ]
        }),

        deleteUser: builder.mutation({
            query: (id) => ({
                url: `/${id}`,
                method: 'DELETE'
            }),
            invalidatesTags: [
                { type: 'User', id: 'LIST' },
                'UserStats'
            ]
        }),

        getUserStats: builder.query({
            query: () => '/stats',
            providesTags: ['UserStats'],
            pollingInterval: 30000, // Poll every 30 seconds
            keepUnusedDataFor: 120
        }),

        searchUsers: builder.query({
            query: ({ query, role }) => {
                const params = new URLSearchParams();
                params.append('query', query);
                if (role) params.append('role', role);
                return `/search?${params.toString()}`;
            }
        })
    })
});

export const {
    useRegisterUserMutation,
    useLoginUserMutation,
    useGetCurrentUserQuery,
    useGetAllUsersQuery,
    useGetUserByIdQuery,
    useGetUsersByRoleQuery,
    useUpdateUserMutation,
    useUpdateUserAvailabilityMutation,
    useDeleteUserMutation,
    useGetUserStatsQuery,
    useSearchUsersQuery
} = userApi;