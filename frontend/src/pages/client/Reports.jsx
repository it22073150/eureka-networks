import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../redux/features/authSlice';
import { useGetAllTicketsQuery } from '../../redux/features/ticketSlice';
import ClientHeader from '../../components/common/ClientHeader';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function Reports() {
    const user = useSelector(selectCurrentUser);
    const { data: ticketsData, isLoading } = useGetAllTicketsQuery({});

    // Filter tickets for current user
    const userTickets = useMemo(() => {
        return ticketsData?.tickets?.filter(
            ticket => ticket.createdBy._id === user?._id
        ) || [];
    }, [ticketsData, user]);

    // Calculate statistics
    const stats = useMemo(() => {
        const total = userTickets.length;
        const open = userTickets.filter(t => t.status === 'open').length;
        const inProgress = userTickets.filter(t => t.status === 'in-progress').length;
        const resolved = userTickets.filter(t => t.status === 'resolved').length;
        const closed = userTickets.filter(t => t.status === 'closed').length;

        // Calculate average resolution time for closed tickets
        const closedTickets = userTickets.filter(t => t.status === 'closed' && t.closedAt);
        const avgResolutionTime = closedTickets.length > 0
            ? closedTickets.reduce((sum, ticket) => {
                const created = new Date(ticket.createdAt);
                const closed = new Date(ticket.closedAt);
                const hours = (closed - created) / (1000 * 60 * 60);
                return sum + hours;
            }, 0) / closedTickets.length
            : 0;

        // Category breakdown
        const categoryCount = userTickets.reduce((acc, ticket) => {
            acc[ticket.category] = (acc[ticket.category] || 0) + 1;
            return acc;
        }, {});

        // Priority breakdown
        const priorityCount = userTickets.reduce((acc, ticket) => {
            acc[ticket.priority] = (acc[ticket.priority] || 0) + 1;
            return acc;
        }, {});

        // Monthly trends (last 6 months)
        const monthlyData = {};
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            monthlyData[key] = 0;
        }

        userTickets.forEach(ticket => {
            const date = new Date(ticket.createdAt);
            const key = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            if (monthlyData.hasOwnProperty(key)) {
                monthlyData[key]++;
            }
        });

        return {
            total,
            open,
            inProgress,
            resolved,
            closed,
            avgResolutionTime: Math.round(avgResolutionTime * 10) / 10,
            categoryCount,
            priorityCount,
            monthlyData
        };
    }, [userTickets]);

    // Chart data
    const ticketTrendData = {
        labels: Object.keys(stats.monthlyData),
        datasets: [
            {
                label: 'Tickets Created',
                data: Object.values(stats.monthlyData),
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6
            }
        ]
    };

    const statusDistributionData = {
        labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
        datasets: [
            {
                data: [stats.open, stats.inProgress, stats.resolved, stats.closed],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(156, 163, 175, 0.8)'
                ],
                borderColor: [
                    'rgb(239, 68, 68)',
                    'rgb(245, 158, 11)',
                    'rgb(34, 197, 94)',
                    'rgb(156, 163, 175)'
                ],
                borderWidth: 2
            }
        ]
    };

    const categoryLabels = {
        'network-issue': 'Network Issue',
        'equipment-maintenance': 'Equipment Maintenance',
        'software-bug': 'Software Bug',
        'access-request': 'Access Request',
        'other': 'Other'
    };

    const categoryDistributionData = {
        labels: Object.keys(stats.categoryCount).map(cat => categoryLabels[cat] || cat),
        datasets: [
            {
                label: 'Tickets by Category',
                data: Object.values(stats.categoryCount),
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(168, 85, 247, 0.8)',
                    'rgba(236, 72, 153, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderColor: 'rgb(255, 255, 255)',
                borderWidth: 2,
                borderRadius: 6
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    padding: 15,
                    font: { size: 12 }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: { size: 14 },
                bodyFont: { size: 13 }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
                },
                ticks: {
                    stepSize: 1
                }
            },
            x: {
                grid: {
                    display: false
                }
            }
        }
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    padding: 15,
                    font: { size: 12 }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12
            }
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <ClientHeader />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <ClientHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">My Reports</h1>
                    <p className="mt-2 text-gray-600">
                        Overview of your service request history and performance metrics.
                    </p>
                </div>

                {/* Summary Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Tickets */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Tickets</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
                            </div>
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Active Tickets */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Active Tickets</p>
                                <p className="text-3xl font-bold text-yellow-600 mt-2">
                                    {stats.open + stats.inProgress}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Resolved Tickets */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Resolved</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">{stats.closed}</p>
                            </div>
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Avg Resolution Time */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Avg Resolution</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">
                                    {stats.avgResolutionTime}h
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Ticket Trend */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-gray-900">Ticket Trend</h2>
                            <p className="text-sm text-gray-600">Last 6 months</p>
                        </div>
                        <div style={{ height: '280px' }}>
                            <Line data={ticketTrendData} options={chartOptions} />
                        </div>
                    </div>

                    {/* Status Distribution */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-gray-900">Status Distribution</h2>
                            <p className="text-sm text-gray-600">Current breakdown</p>
                        </div>
                        <div style={{ height: '280px' }}>
                            <Doughnut data={statusDistributionData} options={doughnutOptions} />
                        </div>
                    </div>

                    {/* Category Distribution */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:col-span-2">
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-gray-900">Tickets by Category</h2>
                            <p className="text-sm text-gray-600">All time breakdown</p>
                        </div>
                        <div style={{ height: '280px' }}>
                            <Bar data={categoryDistributionData} options={chartOptions} />
                        </div>
                    </div>
                </div>

                {/* Empty State */}
                {stats.total === 0 && (
                    <div className="text-center py-12">
                        <svg
                            className="mx-auto h-12 w-12 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                            />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Start by submitting your first service request to see analytics.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}