import { useState, useMemo, useEffect } from 'react';
import { useGetAnalyticsQuery } from '../../redux/features/analyticsSlice';
import AdminHeader from '../../components/common/AdminHeader';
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
import { Line, Bar, Doughnut } from 'react-chartjs-2';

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

export default function AdminAnalytics() {
    const [timeRange, setTimeRange] = useState('3months');
    const { data: analyticsData, isLoading } = useGetAnalyticsQuery(timeRange);

    const analytics = analyticsData?.analytics || {};
    const overview = analytics.overview || {};

    // Format month labels
    const getMonthLabel = (year, month) => {
        const date = new Date(year, month - 1);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    // Prepare ticket volume chart data
    const ticketVolumeData = useMemo(() => {
        if (!analytics.ticketVolumeByMonth) return { labels: [], datasets: [] };

        const labels = analytics.ticketVolumeByMonth.map(item => 
            getMonthLabel(item._id.year, item._id.month)
        );
        const data = analytics.ticketVolumeByMonth.map(item => item.count);

        return {
            labels,
            datasets: [
                {
                    label: 'Ticket Volume',
                    data,
                    borderColor: '#1173d4',
                    backgroundColor: 'rgba(17, 115, 212, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }
            ]
        };
    }, [analytics.ticketVolumeByMonth]);

    // Prepare resolution time by category chart data
    const resolutionTimeByCategory = useMemo(() => {
        if (!analytics.resolutionTimeByCategory) return { labels: [], datasets: [] };

        const labels = analytics.resolutionTimeByCategory.map(item => 
            item._id.charAt(0).toUpperCase() + item._id.slice(1).replace('-', ' ')
        );
        const data = analytics.resolutionTimeByCategory.map(item => 
            parseFloat(item.avgTime.toFixed(1))
        );

        return {
            labels,
            datasets: [
                {
                    label: 'Hours',
                    data,
                    backgroundColor: [
                        'rgba(17, 115, 212, 0.6)',
                        'rgba(17, 115, 212, 0.7)',
                        'rgba(17, 115, 212, 0.8)',
                        'rgba(17, 115, 212, 0.9)'
                    ],
                    borderColor: '#1173d4',
                    borderWidth: 2,
                    borderRadius: 8
                }
            ]
        };
    }, [analytics.resolutionTimeByCategory]);

    // Prepare tickets by status chart data
    const ticketsByStatus = useMemo(() => {
        if (!analytics.ticketsByStatus) return { labels: [], datasets: [] };

        const statusOrder = ['open', 'in-progress', 'resolved', 'closed'];
        const statusData = statusOrder.map(status => {
            const item = analytics.ticketsByStatus.find(s => s._id === status);
            return item ? item.count : 0;
        });

        return {
            labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
            datasets: [
                {
                    data: statusData,
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(251, 191, 36, 0.8)',
                        'rgba(34, 197, 94, 0.8)',
                        'rgba(148, 163, 184, 0.8)'
                    ],
                    borderWidth: 0
                }
            ]
        };
    }, [analytics.ticketsByStatus]);

    // Prepare tickets by priority chart data
    const ticketsByPriority = useMemo(() => {
        if (!analytics.ticketsByPriority) return { labels: [], datasets: [] };

        const priorityOrder = ['low', 'medium', 'high', 'critical'];
        const priorityData = priorityOrder.map(priority => {
            const item = analytics.ticketsByPriority.find(p => p._id === priority);
            return item ? item.count : 0;
        });

        return {
            labels: ['Low', 'Medium', 'High', 'Critical'],
            datasets: [
                {
                    data: priorityData,
                    backgroundColor: [
                        'rgba(34, 197, 94, 0.8)',
                        'rgba(251, 191, 36, 0.8)',
                        'rgba(249, 115, 22, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderWidth: 0
                }
            ]
        };
    }, [analytics.ticketsByPriority]);

    // Format trend analysis data
    const trendData = useMemo(() => {
        if (!analytics.trendAnalysis) return [];

        return analytics.trendAnalysis.map(item => ({
            issueType: item._id.charAt(0).toUpperCase() + item._id.slice(1).replace('-', ' '),
            frequency: item.frequency,
            avgResolutionTime: item.avgResolutionTime 
                ? `${item.avgResolutionTime.toFixed(1)} hours`
                : 'N/A',
            impact: item.criticalCount > item.frequency * 0.3 ? 'High' : 
                    item.criticalCount > item.frequency * 0.1 ? 'Medium' : 'Low'
        }));
    }, [analytics.trendAnalysis]);

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'bottom',
                labels: {
                    padding: 20,
                    font: { size: 12 }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)'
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

    const getImpactColor = (impact) => {
        const colors = {
            'High': 'bg-red-100 text-red-800',
            'Medium': 'bg-yellow-100 text-yellow-800',
            'Low': 'bg-green-100 text-green-800'
        };
        return colors[impact] || 'bg-gray-100 text-gray-800';
    };

    const getChangeIndicator = (value) => {
        if (!value || value === 0) return null;
        
        const isPositive = value > 0;
        const color = isPositive ? 'text-green-600' : 'text-red-600';
        const icon = isPositive ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 256 256">
                <path d="M47.51,103.51,120,31a12,12,0,0,1,17,0l72,72a12,12,0,0,1-17,17L140,68.94V216a12,12,0,0,1-24,0V68.94L64.49,120.49a12,12,0,0,1-17-17Z" />
            </svg>
        ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 256 256">
                <path d="M208.49,152.49l-72,72a12,12,0,0,1-17,0l-72-72a12,12,0,0,1,17-17L116,187V40a12,12,0,0,1,24,0V187l51.51-51.52a12,12,0,0,1,17,17Z" />
            </svg>
        );

        return (
            <p className={`text-sm font-medium ${color} flex items-center gap-1`}>
                {icon}
                <span>{Math.abs(value)}% from last period</span>
            </p>
        );
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <AdminHeader />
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
            <AdminHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Service Performance Overview</h1>
                        <p className="text-gray-600 mt-1">Real-time insights into service metrics and trends.</p>
                    </div>
                    
                    {/* Time Range Filter */}
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="1month">Last Month</option>
                        <option value="3months">Last 3 Months</option>
                        <option value="6months">Last 6 Months</option>
                        <option value="1year">Last Year</option>
                    </select>
                </div>

                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
                    {/* Average Resolution Time */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <p className="text-base font-medium text-gray-600 mb-2">Average Resolution Time</p>
                        <p className="text-3xl font-bold text-gray-900 mb-2">
                            {overview.avgResolutionTime || 0} hours
                        </p>
                        {getChangeIndicator(overview.metrics?.resolutionTimeChange)}
                    </div>

                    {/* Total Tickets Resolved */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <p className="text-base font-medium text-gray-600 mb-2">Total Tickets Resolved</p>
                        <p className="text-3xl font-bold text-gray-900 mb-2">
                            {overview.resolvedTickets || 0}
                        </p>
                        {getChangeIndicator(overview.metrics?.resolvedTicketsChange)}
                    </div>

                    {/* SLA Compliance Rate */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <p className="text-base font-medium text-gray-600 mb-2">SLA Compliance Rate</p>
                        <p className="text-3xl font-bold text-gray-900 mb-2">
                            {overview.slaComplianceRate || 0}%
                        </p>
                        <p className="text-sm font-medium text-gray-500">
                            Target: 95%
                        </p>
                    </div>
                </div>

                {/* Key Metrics Section */}
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Key Metrics</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
                    {/* Ticket Volume Over Time */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <div className="mb-4">
                            <p className="text-base font-medium text-gray-900">Ticket Volume Over Time</p>
                            <p className="text-sm text-gray-600">Trend analysis</p>
                        </div>
                        <div style={{ height: '280px' }}>
                            {ticketVolumeData.labels.length > 0 ? (
                                <Line data={ticketVolumeData} options={chartOptions} />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    No data available
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Resolution Time by Category */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <div className="mb-4">
                            <p className="text-base font-medium text-gray-900">Resolution Time by Category</p>
                            <p className="text-sm text-gray-600">Average hours to resolve</p>
                        </div>
                        <div style={{ height: '280px' }}>
                            {resolutionTimeByCategory.labels.length > 0 ? (
                                <Bar data={resolutionTimeByCategory} options={chartOptions} />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    No data available
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tickets by Status */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <div className="mb-4">
                            <p className="text-base font-medium text-gray-900">Tickets by Status</p>
                            <p className="text-sm text-gray-600">Current Distribution</p>
                        </div>
                        <div style={{ height: '280px' }}>
                            {ticketsByStatus.datasets[0]?.data.some(v => v > 0) ? (
                                <Doughnut data={ticketsByStatus} options={doughnutOptions} />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    No data available
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tickets by Priority */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                        <div className="mb-4">
                            <p className="text-base font-medium text-gray-900">Tickets by Priority</p>
                            <p className="text-sm text-gray-600">Current Distribution</p>
                        </div>
                        <div style={{ height: '280px' }}>
                            {ticketsByPriority.datasets[0]?.data.some(v => v > 0) ? (
                                <Doughnut data={ticketsByPriority} options={doughnutOptions} />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    No data available
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Trend Analysis Section */}
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Trend Analysis</h2>
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    {trendData.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px]">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                                            Issue Type
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                                            Frequency
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                                            Avg. Resolution Time
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                                            Impact
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {trendData.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {item.issueType}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {item.frequency}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {item.avgResolutionTime}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getImpactColor(item.impact)}`}>
                                                    {item.impact}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-8 text-center text-gray-500">
                            No trend data available for the selected period
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}