import { useAuth } from '@/services/auth/AuthProvider';
import { LogOut, Plus } from 'lucide-react';

export const DashboardPage = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">Slack Mini</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.displayName}</span>
              <button
                onClick={logout}
                className="btn btn-ghost"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Your Organizations
            </h2>
            <p className="text-gray-600 mb-8">
              You don't belong to any organizations yet. Create one or ask to be invited.
            </p>
            
            <div className="flex justify-center space-x-4">
              <button className="btn btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Create Organization
              </button>
              <button className="btn btn-secondary">
                Join Organization
              </button>
            </div>
          </div>

          <div className="mt-12 bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Getting Started
              </h3>
              <div className="mt-2 max-w-xl text-sm text-gray-500">
                <p>Welcome to Slack Mini! Here's how to get started:</p>
              </div>
              <div className="mt-5">
                <div className="rounded-md bg-gray-50 px-6 py-5 sm:flex sm:items-start sm:justify-between">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 sm:mt-0 sm:ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        1. Create or join an organization
                      </div>
                      <div className="mt-1 text-sm text-gray-600">
                        Organizations are like workspaces where teams collaborate.
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 rounded-md bg-gray-50 px-6 py-5 sm:flex sm:items-start sm:justify-between">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 sm:mt-0 sm:ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        2. Create channels and start conversations
                      </div>
                      <div className="mt-1 text-sm text-gray-600">
                        Channels help organize discussions by topic, project, or team.
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 rounded-md bg-gray-50 px-6 py-5 sm:flex sm:items-start sm:justify-between">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 sm:mt-0 sm:ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        3. Send direct messages
                      </div>
                      <div className="mt-1 text-sm text-gray-600">
                        Have private conversations with team members.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};