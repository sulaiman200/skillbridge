import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/axios';
import { 
  BookOpen, 
  Users, 
  Award, 
  TrendingUp, 
  Clock,
  FileText,
  CheckCircle 
} from 'lucide-react';
import type { Lesson, Assignment, TestSubmission } from '../types';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<TestSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      if (user?.role === 'tutor') {
        const [lessonsRes, assignmentsRes, submissionsRes] = await Promise.all([
          api.get('/lessons'),
          api.get('/assignments'),
          api.get('/tests/submissions')
        ]);
        
        setLessons(lessonsRes.data);
        setAssignments(assignmentsRes.data);
        setSubmissions(submissionsRes.data);
      } else {
        const [lessonsRes, assignmentsRes, submissionsRes] = await Promise.all([
          api.get('/lessons/student'),
          api.get('/assignments/student'),
          api.get('/tests/submissions')
        ]);
        
        setLessons(lessonsRes.data);
        setAssignments(assignmentsRes.data);
        setSubmissions(submissionsRes.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            {user?.role === 'tutor' 
              ? 'Manage your classes and track student progress'
              : 'Continue your learning journey'
            }
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {user?.role === 'tutor' ? (
            <>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900">{user.studentCount || 0}</p>
                  </div>
                  <div className="bg-primary-100 p-3 rounded-lg">
                    <Users className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Lessons Created</p>
                    <p className="text-2xl font-bold text-gray-900">{lessons.length}</p>
                  </div>
                  <div className="bg-secondary-100 p-3 rounded-lg">
                    <BookOpen className="h-6 w-6 text-secondary-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Assignments</p>
                    <p className="text-2xl font-bold text-gray-900">{assignments.length}</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-lg">
                    <FileText className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Submissions</p>
                    <p className="text-2xl font-bold text-gray-900">{submissions.length}</p>
                  </div>
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Award className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completed Lessons</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {submissions.filter(s => s.isGraded).length}
                    </p>
                  </div>
                  <div className="bg-primary-100 p-3 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Score</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {submissions.length > 0 
                        ? Math.round(submissions.reduce((acc, curr) => acc + curr.percentage, 0) / submissions.length)
                        : 0
                      }%
                    </p>
                  </div>
                  <div className="bg-secondary-100 p-3 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-secondary-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Assignments</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {assignments.filter(a => 
                        !submissions.some(s => s.assignment._id === a._id)
                      ).length}
                    </p>
                  </div>
                  <div className="bg-orange-100 p-3 rounded-lg">
                    <Clock className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Available Lessons</p>
                    <p className="text-2xl font-bold text-gray-900">{lessons.length}</p>
                  </div>
                  <div className="bg-green-100 p-3 rounded-lg">
                    <BookOpen className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Lessons */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {user?.role === 'tutor' ? 'Your Lessons' : 'Available Lessons'}
            </h2>
            <div className="space-y-4">
              {lessons.slice(0, 5).map((lesson) => (
                <div key={lesson._id} className="flex items-center space-x-4 p-4 border border-gray-100 rounded-lg hover:bg-gray-50">
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <BookOpen className="h-5 w-5 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{lesson.title}</h3>
                    <p className="text-sm text-gray-600">{lesson.description}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {lesson.duration}min
                  </div>
                </div>
              ))}
              {lessons.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  {user?.role === 'tutor' 
                    ? 'No lessons created yet' 
                    : 'No lessons available'
                  }
                </p>
              )}
            </div>
          </div>

          {/* Recent Submissions */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Recent {user?.role === 'tutor' ? 'Submissions' : 'Scores'}
            </h2>
            <div className="space-y-4">
              {submissions.slice(0, 5).map((submission) => (
                <div key={submission._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {submission.assignment.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {new Date(submission.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      {submission.percentage}%
                    </div>
                    <div className="text-sm text-gray-600">
                      {submission.score}/{submission.totalPoints} pts
                    </div>
                  </div>
                </div>
              ))}
              {submissions.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  {user?.role === 'tutor' 
                    ? 'No submissions yet' 
                    : 'No test scores yet'
                  }
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
