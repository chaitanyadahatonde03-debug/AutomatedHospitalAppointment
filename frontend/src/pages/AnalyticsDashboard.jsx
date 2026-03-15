import Navbar from '../components/Navbar';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement, Filler } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { FiTrendingUp, FiUsers, FiDollarSign, FiPieChart } from 'react-icons/fi';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement, Filler);

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const revenueData = { labels: months, datasets: [{ label:'Revenue ($)', data:[32000,28000,35000,42000,38000,45000,41000,48000,52000,47000,55000,58000], borderColor:'#22c55e', backgroundColor:'rgba(34,197,94,0.1)', fill:true, tension:0.4 }] };
const visitsData = { labels: months, datasets: [{ label:'Patient Visits', data:[320,280,350,420,380,450,410,480,520,470,550,580], backgroundColor:'#3b82f6', borderRadius:8 }] };
const deptData = { labels:['Cardiology','Neurology','Orthopedics','Pediatrics','Dermatology','ENT','General'], datasets:[{data:[180,120,150,200,90,110,250], backgroundColor:['#3b82f6','#8b5cf6','#22c55e','#f59e0b','#ec4899','#06b6d4','#f97316'], borderWidth:0}] };
const workloadData = { labels:['Dr. Johnson','Dr. Chen','Dr. Williams','Dr. Wilson','Dr. Patel'], datasets:[{label:'Appointments',data:[45,38,42,35,48],backgroundColor:'#8b5cf6',borderRadius:8}] };

export default function AnalyticsDashboard() {
  const summaryCards = [
    { icon:FiTrendingUp, label:'Avg Daily Visits', value:'42', color:'from-blue-500 to-blue-600' },
    { icon:FiUsers, label:'Patient Retention', value:'87%', color:'from-green-500 to-emerald-600' },
    { icon:FiDollarSign, label:'Avg Revenue/Day', value:'$1,520', color:'from-purple-500 to-purple-600' },
    { icon:FiPieChart, label:'Satisfaction', value:'4.8/5', color:'from-orange-500 to-orange-600' },
  ];

  return (
    <div className="min-h-screen bg-gray-50"><Navbar/>
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Analytics Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {summaryCards.map((s,i)=>(
            <div key={i} className="stat-card animate-slide-up" style={{animationDelay:`${i*100}ms`}}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}><s.icon className="text-white" size={22}/></div>
                <div><p className="text-sm text-gray-500">{s.label}</p><p className="text-2xl font-bold text-gray-900">{s.value}</p></div>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="glass-card p-6"><h3 className="text-lg font-bold mb-4">Revenue Trend</h3><Line data={revenueData} options={{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{display:false}},x:{grid:{display:false}}}}}/></div>
          <div className="glass-card p-6"><h3 className="text-lg font-bold mb-4">Monthly Patient Visits</h3><Bar data={visitsData} options={{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'#f3f4f6'}},x:{grid:{display:false}}}}}/></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6"><h3 className="text-lg font-bold mb-4">Department Distribution</h3><div className="max-w-[280px] mx-auto"><Doughnut data={deptData} options={{responsive:true,cutout:'60%',plugins:{legend:{position:'bottom',labels:{padding:16,usePointStyle:true}}}}}/></div></div>
          <div className="glass-card p-6"><h3 className="text-lg font-bold mb-4">Doctor Workload</h3><Bar data={workloadData} options={{responsive:true,indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,grid:{display:false}},y:{grid:{display:false}}}}}/></div>
        </div>
      </div>
    </div>
  );
}
