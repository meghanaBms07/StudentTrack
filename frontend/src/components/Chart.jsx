import { Chart as ChartJS, registerables } from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'

ChartJS.register(...registerables)

function Chart({ type, ...props }) {
  if (type === 'bar') return <Bar {...props} />
  if (type === 'line') return <Line {...props} />
  return <Doughnut {...props} />
}

export default Chart
