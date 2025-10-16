"use client"
import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  Tag, 
  User, 
  Mail, 
  Clock,
  CheckCircle,
  AlertCircle,
  FileImage,
  Briefcase,
  IndianRupee
} from 'lucide-react';
import api from '@/app/lib/api';
const TaskDetailPage = () => {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acceptLoading, setAcceptLoading] = useState(false);
  const [acceptSuccess, setAcceptSuccess] = useState(false);
  const [acceptError, setAcceptError] = useState('');

  // Get task ID from URL
  const getTaskIdFromUrl = () => {
    const pathParts = window.location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  };

  const taskId = getTaskIdFromUrl();

  useEffect(() => {
    if (taskId) {
      fetchTaskDetails();
    }
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get(`/api/task/${taskId}`);
      setTask(response.data);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.detail || 
                          'Failed to load task details.';
      setError(errorMessage);
      console.error('Error fetching task:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptTask = async () => {
    try {
      setAcceptLoading(true);
      setAcceptError('');
      setAcceptSuccess(false);

      await api.post(`/api/task/accept/${taskId}`);
      
      setAcceptSuccess(true);
      
      // Refresh task details to show updated status
      setTimeout(() => {
        fetchTaskDetails();
      }, 1500);
      
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.detail || 
                          'Failed to accept task. Please try again.';
      setAcceptError(errorMessage);
      console.error('Error accepting task:', err);
    } finally {
      setAcceptLoading(false);
    }
  };

  const handleBack = () => {
    window.location.href = '/dashboard';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      open: 'bg-green-100 text-green-700 border-green-200',
      'in-progress': 'bg-blue-100 text-blue-700 border-blue-200',
      completed: 'bg-gray-100 text-gray-700 border-gray-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200'
    };

    return (
      <span className={`px-4 py-1.5 rounded-full text-sm font-semibold border ${statusStyles[status] || statusStyles.open}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading task details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <header className="bg-white shadow-sm border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16">
              <button
                onClick={handleBack}
                className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Back to Tasks</span>
              </button>
            </div>
          </div>
        </header>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-red-900 mb-2">Error Loading Task</h3>
            <p className="text-red-700 mb-4">{error}</p>
            <button
              onClick={fetchTaskDetails}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!task) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={handleBack}
              className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Tasks</span>
            </button>
            <div className="flex items-center space-x-2">
              <Briefcase className="w-6 h-6 text-blue-600" />
              <span className="text-lg font-bold text-slate-900">Task Details</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success/Error Messages */}
        {acceptSuccess && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <div>
              <p className="text-green-800 font-medium">Task accepted successfully!</p>
              <p className="text-green-600 text-sm">You can now start working on this task.</p>
            </div>
          </div>
        )}

        {acceptError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-red-800">{acceptError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
              {/* Title and Status */}
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl font-bold text-slate-900 flex-1">{task.title}</h1>
                {getStatusBadge(task.status)}
              </div>

              {/* Category and Posted Date */}
              <div className="flex flex-wrap gap-4 mb-6 pb-6 border-b border-slate-200">
                <div className="flex items-center space-x-2 text-slate-600">
                  <Tag className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">{task.category}</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-600">
                  <Clock className="w-5 h-5 text-slate-400" />
                  <span className="text-sm">Posted on {formatDateTime(task.createdAt)}</span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900 mb-3">Description</h2>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{task.description}</p>
              </div>

              {/* Images */}
              {task.images && task.images.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center space-x-2">
                    <FileImage className="w-5 h-5" />
                    <span>Attachments ({task.images.length})</span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {task.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={`http://localhost:8000${image}`}
                          alt={`Task attachment ${index + 1}`} 
                          className="w-full h-40 object-cover rounded-lg border border-slate-200 group-hover:border-blue-400 transition-all cursor-pointer"
                          onClick={() => window.open(`http://localhost:8000${image}`, '_blank')}
                        />
                        <div className="absolute inset-0  bg-opacity-0 group-hover:bg-opacity-10 rounded-lg transition-all"></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Action Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="space-y-4">
                {/* Price */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <span className="text-slate-600">Budget</span>
                  <div className="flex items-center space-x-1">
                    <IndianRupee className="w-5 h-5 text-green-600" />
                    <span className="text-2xl font-bold text-slate-900">{task.price}</span>
                  </div>
                </div>

                {/* Deadline */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <span className="text-slate-600">Deadline</span>
                  <div className="flex items-center space-x-2 text-slate-900 font-medium">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <span>{formatDate(task.deadline)}</span>
                  </div>
                </div>

                {/* Accept Button */}
                {task.status === 'open' && !task.freelancerId && (
                  <button
                    onClick={handleAcceptTask}
                    disabled={acceptLoading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {acceptLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Accepting...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        <span>Accept Task</span>
                      </>
                    )}
                  </button>
                )}

                {task.status !== 'open' && (
                  <div className="text-center py-3 bg-slate-100 rounded-lg text-slate-600">
                    This task is {task.status}
                  </div>
                )}
              </div>
            </div>

            {/* Client Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Client Information</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-lg">
                    {task.client.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <p className="font-medium text-slate-900">{task.client.name}</p>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <p className="text-sm text-slate-600">{task.client.email}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Freelancer Info (if assigned) */}
            {task.freelancer && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Assigned Freelancer</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-semibold text-lg">
                      {task.freelancer.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-slate-400" />
                        <p className="font-medium text-slate-900">{task.freelancer.name}</p>
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <p className="text-sm text-slate-600">{task.freelancer.email}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default TaskDetailPage;