import React from 'react'
import { Link } from 'react-router-dom'
import { Image, Globe, TrendingUp, Clock, FileText, Users, Eye } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useAppData } from '../contexts/AppDataContext'

const Dashboard = () => {
  const { user } = useAuth()
  const { stats: appStats, recentActivity: appActivity, getLatestTestCase } = useAppData()
  
  const latestTestCase = getLatestTestCase()

  const stats = [
    {
      icon: Image,
      label: 'Images Analyzed',
      value: appStats.imagesAnalyzed.toString(),
      change: '+12%',
      color: 'blue'
    },
    {
      icon: Globe,
      label: 'Websites Analyzed',
      value: appStats.websitesAnalyzed.toString(),
      change: '+25%',
      color: 'green'
    },
    {
      icon: FileText,
      label: 'Test Cases Generated',
      value: appStats.testCasesGenerated.toString(),
      change: '+18%',
      color: 'purple'
    },
    {
      icon: Clock,
      label: 'Time Saved',
      value: `${appStats.timeSaved}h`,
      change: '+8%',
      color: 'orange'
    }
  ]

  // Use dynamic recent activity from context, fallback to default if empty
  const recentActivity = appActivity.length > 0 ? appActivity : [
    {
      type: 'image',
      title: 'No recent activity',
      time: 'Start by analyzing an image or website',
      status: 'pending'
    }
  ]

  const quickActions = [
    {
      title: 'Analyze Image',
      description: 'Upload an image to generate test cases',
      icon: Image,
      link: '/image-analysis',
      color: 'blue'
    },
    {
      title: 'Analyze Website',
      description: 'Enter a URL to analyze website functionality',
      icon: Globe,
      link: '/website-analysis',
      color: 'green'
    }
  ]

  return (
    <div className="dashboard">
      {/* Welcome Section */}
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name || 'User'}!</h1>
        <p className="tagline">From pixels to test cases, like magic.</p>
        <p>Here's what's happening with your test case generation today.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className={`stat-card stat-${stat.color}`}>
              <div className="stat-icon">
                <Icon size={24} />
              </div>
              <div className="stat-content">
                <h3>{stat.value}</h3>
                <p>{stat.label}</p>
                <span className="stat-change">{stat.change}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          {quickActions.map((action, index) => {
            const Icon = action.icon
            return (
              <Link 
                key={index} 
                to={action.link} 
                className={`action-card action-${action.color}`}
              >
                <div className="action-icon">
                  <Icon size={32} />
                </div>
                <div className="action-content">
                  <h3>{action.title}</h3>
                  <p>{action.description}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="dashboard-section">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {/* Latest Test Case */}
          {latestTestCase && (
            <div className="activity-item latest-test-case">
              <div className="activity-icon">
                {latestTestCase.analysisType === 'image' ? (
                  <Image size={20} />
                ) : (
                  <Globe size={20} />
                )}
              </div>
              <div className="activity-content">
                <h4>Latest Test Case: {latestTestCase.title}</h4>
                <p>{new Date(latestTestCase.createdAt).toLocaleDateString()} • {latestTestCase.testCasesCount} test cases generated</p>
              </div>
              <div className="activity-actions">
                <Link 
                  to={`/history`} 
                  className="view-button"
                  title="View test case details"
                >
                  <Eye size={16} />
                  View
                </Link>
              </div>
            </div>
          )}
          
          {/* Regular Activity */}
          {recentActivity.map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon">
                {activity.type === 'image' ? (
                  <Image size={20} />
                ) : (
                  <Globe size={20} />
                )}
              </div>
              <div className="activity-content">
                <h4>{activity.title}</h4>
                <p>{activity.time}</p>
              </div>
              <div className={`activity-status status-${activity.status}`}>
                {activity.status}
              </div>
            </div>
          ))}
          
          {/* No activity message */}
          {!latestTestCase && recentActivity.length === 0 && (
            <div className="activity-item">
              <div className="activity-icon">
                <FileText size={20} />
              </div>
              <div className="activity-content">
                <h4>No recent activity</h4>
                <p>Start by analyzing an image or website</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard