import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function HealthChart({ data }) {
  const labels = data.map((_, idx) => `Entry ${idx + 1}`);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Steps",
        data: data.map(d => d.steps),
        borderColor: "rgb(75, 192, 192)",
        fill: false,
      },
      {
        label: "Heart Rate",
        data: data.map(d => d.heartRate),
        borderColor: "rgb(255, 99, 132)",
        fill: false,
      },
      {
        label: "Sleep Hours",
        data: data.map(d => d.sleepHours),
        borderColor: "rgb(53, 162, 235)",
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Health Metrics Over Time" },
    },
  };

  return <Line data={chartData} options={options} />;
}

export default HealthChart;
