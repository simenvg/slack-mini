import { useParams } from 'react-router-dom';

export const OrganizationPage = () => {
  const { organizationId } = useParams<{ organizationId: string }>();

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-purple-900 text-white flex flex-col">
        <div className="p-4 border-b border-purple-800">
          <h2 className="text-xl font-bold">Organization</h2>
          <p className="text-purple-300 text-sm">ID: {organizationId}</p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-purple-300 uppercase tracking-wide mb-2">
                Channels
              </h3>
              <div className="space-y-1">
                <div className="px-2 py-1 rounded text-sm hover:bg-purple-800 cursor-pointer">
                  # general
                </div>
                <div className="px-2 py-1 rounded text-sm hover:bg-purple-800 cursor-pointer">
                  # random
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-purple-300 uppercase tracking-wide mb-2">
                Direct Messages
              </h3>
              <div className="space-y-1">
                <div className="px-2 py-1 rounded text-sm hover:bg-purple-800 cursor-pointer flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  Alice Johnson
                </div>
                <div className="px-2 py-1 rounded text-sm hover:bg-purple-800 cursor-pointer flex items-center">
                  <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>
                  Bob Smith
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-3">
          <h1 className="text-xl font-semibold"># general</h1>
          <p className="text-sm text-gray-500">This is the general channel</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            <div className="flex">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=alice"
                alt="Alice"
                className="w-10 h-10 rounded-full mr-3"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-semibold">Alice Johnson</span>
                  <span className="text-sm text-gray-500">Today at 9:00 AM</span>
                </div>
                <p className="text-gray-900">Welcome to the team! 🎉</p>
              </div>
            </div>
            
            <div className="flex">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=bob"
                alt="Bob"
                className="w-10 h-10 rounded-full mr-3"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-semibold">Bob Smith</span>
                  <span className="text-sm text-gray-500">Today at 9:05 AM</span>
                </div>
                <p className="text-gray-900">Thanks Alice! Excited to be here.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Message Input */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center space-x-4">
            <input
              type="text"
              placeholder="Type a message..."
              className="flex-1 input"
            />
            <button className="btn btn-primary px-6">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};