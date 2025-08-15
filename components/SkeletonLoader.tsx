interface SkeletonLoaderProps {
  type: "product-card" | "table-row" | "text" | "image";
  className?: string;
}

export default function SkeletonLoader({
  type,
  className = "",
}: SkeletonLoaderProps) {
  const renderSkeleton = () => {
    switch (type) {
      case "product-card":
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
            <div className="aspect-square bg-gray-200"></div>
            <div className="p-4 space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        );

      case "table-row":
        return (
          <tr className="animate-pulse">
            <td className="px-3 sm:px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-gray-200 rounded-lg"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-48"></div>
                </div>
              </div>
            </td>
            <td className="px-3 sm:px-6 py-4">
              <div className="h-6 bg-gray-200 rounded-full w-20"></div>
            </td>
            <td className="px-3 sm:px-6 py-4">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </td>
            <td className="px-3 sm:px-6 py-4">
              <div className="h-6 bg-gray-200 rounded-full w-16"></div>
            </td>
            <td className="px-3 sm:px-6 py-4">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </td>
            <td className="px-3 sm:px-6 py-4">
              <div className="flex justify-end space-x-2">
                <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
                <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
              </div>
            </td>
          </tr>
        );

      case "text":
        return (
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        );

      case "image":
        return (
          <div className="bg-gray-200 rounded-lg animate-pulse">
            <div className="aspect-square"></div>
          </div>
        );

      default:
        return null;
    }
  };

  return <div className={className}>{renderSkeleton()}</div>;
}
