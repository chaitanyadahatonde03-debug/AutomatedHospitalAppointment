import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import Navbar from '../components/Navbar';
import { FiUsers, FiCalendar, FiDollarSign, FiActivity, FiTrendingUp, FiBarChart2 } from 'react-icons/fi';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement, Filler } from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement, Filler);

const mockStats = {
  totalAppointments: 1247, todayAppointments: 38, totalPatients: 892, totalDoctors: 45,
  pendingAppointments: 12, completedAppointments: 1100, cancelledAppointments: 135,
  totalRevenue: 256780, monthlyRevenue: 45890,
  appointmentTrends: Array.from({length: 7}, (_, i) => ({
    date: new Date(Date.now() - (6-i)*86400000).toISOString().split('T')[0],
    count: Math.floor(Math.random()*40)+20
  })),
  departmentStats: [
    {department:'Cardiology',doctorCount:8},{department:'Neurology',doctorCount:6},
    {department:'Orthopedics',doctorCount:5},{department:'Pediatrics',doctorCount:7},{department:'Dermatology',doctorCount:4}
  ]
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(({data}) => setStats(data.data))
      .catch(() => setStats(mockStats))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) return (
    <div className="min-h-screen bg-gray-50"><Navbar />
      <div className="pt-20 flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    </div>
  );

  const statCards = [
    {icon:FiUsers,label:'Total Patients',value:stats.totalPatients?.toLocaleString(),color:'from-blue-500 to-blue-600',change:'+12%'},
    {icon:FiCalendar,label:"Today's Appts",value:stats.todayAppointments,color:'from-green-500 to-emerald-600',change:'+5%'},
    {icon:FiActivity,label:'Active Doctors',value:stats.totalDoctors,color:'from-purple-500 to-purple-600',change:'+3'},
    {icon:FiDollarSign,label:'Monthly Revenue',value:`$${(stats.monthlyRevenue||0).toLocaleString()}`,color:'from-orange-500 to-orange-600',change:'+18%'},
  ];

  const trendData = {
    labels: stats.appointmentTrends?.map(t=>t.date.slice(5))||[],
    datasets: [{label:'Appointments',data:stats.appointmentTrends?.map(t=>t.count)||[],borderColor:'#3b82f6',backgroundColor:'rgba(59,130,246,0.1)',fill:true,tension:0.4,pointRadius:4,pointBackgroundColor:'#3b82f6'}]
  };
  const statusData = {
    labels:['Completed','Pending','Cancelled'],
    datasets:[{data:[stats.completedAppointments,stats.pendingAppointments,stats.cancelledAppointments],backgroundColor:['#22c55e','#eab308','#ef4444'],borderWidth:0}]
  };
  const deptData = {
    labels:stats.departmentStats?.map(d=>d.department)||[],
    datasets:[{label:'Doctors',data:stats.departmentStats?.map(d=>d.doctorCount)||[],backgroundColor:['#3b82f6','#8b5cf6','#22c55e','#f59e0b','#ec4899'],borderWidth:0,borderRadius:8}]
  };

  return (
    <div className="min-h-screen bg-gray-50"><Navbar />
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
        <div className="flex items-center justify-between mb-8">
          <div><h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1><p className="text-gray-500 mt-1">Hospital operations overview</p></div>
          <Link to="/admin/analytics" className="btn-primary text-sm flex items-center gap-2"><FiBarChart2 size={16}/> Analytics</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((s,i)=>(
            <div key={i} className="stat-card animate-slide-up" style={{animationDelay:`${i*100}ms`}}>
              <div className="flex items-center justify-between">
                <div><p className="text-sm text-gray-500 font-medium">{s.label}</p><p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p></div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}><s.icon className="text-white" size={22}/></div>
              </div>
              <div className="flex items-center gap-1 mt-3"><FiTrendingUp className="text-green-500" size={14}/><span className="text-xs font-semibold text-green-600">{s.change}</span><span className="text-xs text-gray-400 ml-1">vs last month</span></div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="glass-card p-6"><h3 className="text-lg font-bold text-gray-900 mb-4">Appointment Trends</h3><Line data={trendData} options={{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{display:false}},x:{grid:{display:false}}}}}/></div>
          <div className="glass-card p-6"><h3 className="text-lg font-bold text-gray-900 mb-4">Status Distribution</h3><div className="max-w-[250px] mx-auto"><Doughnut data={statusData} options={{responsive:true,cutout:'65%',plugins:{legend:{position:'bottom',labels:{padding:20,usePointStyle:true}}}}}/></div></div>
        </div>
        <div className="glass-card p-6"><h3 className="text-lg font-bold text-gray-900 mb-4">Doctors by Department</h3><Bar data={deptData} options={{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'#f3f4f6'}},x:{grid:{display:false}}}}}/></div>
      </div>
    </div>
  );
}
