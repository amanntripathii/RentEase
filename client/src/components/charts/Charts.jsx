import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, Title, Tooltip, Legend, Filler
);

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: '#94a3b8', font: { family: 'Inter', size: 12 } },
    },
    tooltip: {
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      borderWidth: 1,
      titleColor: '#e2e8f0',
      bodyColor: '#94a3b8',
      padding: 10,
    },
  },
  scales: {
    x: {
      ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } },
      grid: { color: '#1e293b' },
      border: { color: '#334155' },
    },
    y: {
      ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } },
      grid: { color: '#1e293b' },
      border: { color: '#334155' },
    },
  },
};

const CHART_COLORS = [
  'rgba(79, 103, 255, 0.8)', 'rgba(249, 115, 22, 0.8)', 'rgba(34, 197, 94, 0.8)',
  'rgba(234, 179, 8, 0.8)', 'rgba(168, 85, 247, 0.8)', 'rgba(236, 72, 153, 0.8)',
  'rgba(20, 184, 166, 0.8)', 'rgba(239, 68, 68, 0.8)',
];

export function RevenueLineChart({ data }) {
  if (!data?.length) return <div className="flex items-center justify-center h-full text-dark-600 text-sm">No data available</div>;

  const chartData = {
    labels: data.map((d) => d.month),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: data.map((d) => parseFloat(d.revenue) || 0),
        borderColor: 'rgba(79, 103, 255, 1)',
        backgroundColor: 'rgba(79, 103, 255, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgba(79, 103, 255, 1)',
        pointRadius: 4,
      },
      {
        label: 'New Rentals',
        data: data.map((d) => parseInt(d.new_rentals) || 0),
        borderColor: 'rgba(249, 115, 22, 1)',
        backgroundColor: 'rgba(249, 115, 22, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgba(249, 115, 22, 1)',
        pointRadius: 4,
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    ...baseOptions,
    scales: {
      ...baseOptions.scales,
      y: { ...baseOptions.scales.y, position: 'left' },
      y1: { ...baseOptions.scales.y, position: 'right', grid: { drawOnChartArea: false } },
    },
  };

  return <Line data={chartData} options={options} />;
}

export function CategoryBarChart({ data }) {
  if (!data?.length) return <div className="flex items-center justify-center h-full text-dark-600 text-sm">No data available</div>;

  const chartData = {
    labels: data.map((d) => d.subcategory.replace(/_/g, ' ')),
    datasets: [
      {
        label: 'Rentals',
        data: data.map((d) => parseInt(d.rental_count)),
        backgroundColor: CHART_COLORS,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  return <Bar data={chartData} options={{ ...baseOptions, plugins: { ...baseOptions.plugins, legend: { display: false } } }} />;
}

export function RentalStatusPieChart({ data }) {
  if (!data?.length) return <div className="flex items-center justify-center h-full text-dark-600 text-sm">No data available</div>;

  const chartData = {
    labels: data.map((d) => d.status.replace(/_/g, ' ')),
    datasets: [{
      data: data.map((d) => parseInt(d.count)),
      backgroundColor: CHART_COLORS,
      borderColor: '#0f172a',
      borderWidth: 2,
    }],
  };

  return (
    <Doughnut
      data={chartData}
      options={{
        ...baseOptions,
        cutout: '65%',
        scales: undefined,
        plugins: { ...baseOptions.plugins, legend: { position: 'bottom', labels: { color: '#94a3b8', boxWidth: 12 } } },
      }}
    />
  );
}

export function TopProductsBarChart({ data }) {
  if (!data?.length) return <div className="flex items-center justify-center h-full text-dark-600 text-sm">No data available</div>;

  const chartData = {
    labels: data.slice(0, 8).map((d) => d.name.length > 20 ? d.name.slice(0, 20) + '…' : d.name),
    datasets: [{
      label: 'Rental Count',
      data: data.slice(0, 8).map((d) => parseInt(d.rental_count)),
      backgroundColor: 'rgba(79, 103, 255, 0.7)',
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  return (
    <Bar
      data={chartData}
      options={{
        ...baseOptions,
        indexAxis: 'y',
        plugins: { ...baseOptions.plugins, legend: { display: false } },
      }}
    />
  );
}
