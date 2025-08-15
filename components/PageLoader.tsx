interface PageLoaderProps {
  text?: string;
  variant?: "default" | "minimal" | "branded";
}

export default function PageLoader({
  text = "Loading...",
  variant = "default",
}: PageLoaderProps) {
  const renderLoader = () => {
    switch (variant) {
      case "minimal":
        return (
          <div className="flex items-center justify-center space-x-3">
            <div className="w-6 h-6 border-2 border-gray-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <span className="text-gray-600 font-medium">{text}</span>
          </div>
        );

      case "branded":
        return (
          <div className="flex flex-col items-center justify-center space-y-6">
            <div className="relative">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                LBC Product Catalog
              </h3>
              <p className="text-gray-600">{text}</p>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center space-y-6">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-gray-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <div
                className="absolute inset-2 w-16 h-16 border-4 border-gray-200 border-b-purple-600 rounded-full animate-spin"
                style={{ animationDirection: "reverse" }}
              ></div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Loading
              </h3>
              <p className="text-gray-600">{text}</p>
            </div>
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></div>
              <div
                className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"
                style={{ animationDelay: "0.1s" }}
              ></div>
              <div
                className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {renderLoader()}
    </div>
  );
}
