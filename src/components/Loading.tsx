// components/Loading.js

const Loading = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="relative">
        {/* Outer circle for the spinner */}
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
        {/* Inner spinner that rotates */}
        <div className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin absolute top-0 left-0"></div>
      </div>
      <p className="ml-4 text-gray-700">Loading your profile...</p>
    </div>
  );
};

export default Loading;