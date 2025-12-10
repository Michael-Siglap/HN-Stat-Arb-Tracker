import Link from "next/link";

export default function PairDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Pair Detail View</h2>
          <p className="text-gray-600 mb-4">
            Individual pair analysis is not yet implemented with real data.
          </p>
          <Link
            href="/pairs"
            className="inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Back to Pairs List
          </Link>
        </div>
      </div>
    </div>
  );
}
