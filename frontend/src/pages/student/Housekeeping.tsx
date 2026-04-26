import React, { useState, useEffect } from 'react';

import { List } from 'lucide-react';
import FeedbackForm from './FeedbackForm';
import api from '@/lib/api';
import { toast } from 'sonner';

const HousekeepingFeedbackPage = () => {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);

  const fetchFeedbacks = async () => {
    try {
      const response = await api.get('/housekeeping/get-by-student'); // Fetching all/student specific
      if (response.data.payload) {
        const data = response.data.payload;
        const mappedData = data.map((item: any, index: number) => ({
          srNo: index + 1,
          name: item.student_name,
          roomNo: item.room_no,
          date: new Date(item.created_at).toLocaleDateString('en-GB'),
          description: item.description,
          rating: '⭐'.repeat(item.rating)
        }));
        setFeedbacks(mappedData);
      }
    } catch (error) {
      console.error("Failed to fetch feedbacks:", error);
      toast.error("Failed to fetch feedbacks");
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleSubmitFeedback = () => {
    setShowForm(true);
  };

  const handleCancel = () => setShowForm(false);

  const handleSubmit = async (data: Record<string, any>) => {
    try {
      const payload = {
        ...data,
        attachment: data.attachment ? data.attachment.name : ''
      };
      const response = await api.post('/housekeeping/create', payload);
      if (response.status === 200 || response.data.status === 200) {
        toast.success("Feedback submitted successfully");
        setShowForm(false);
        fetchFeedbacks();
      }
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      toast.error("Failed to submit feedback");
    }
  };

  if (showForm) {
    return <FeedbackForm onCancel={handleCancel} onSubmit={handleSubmit} />;
  }

  // ...existing code for feedback status table and button...
  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-serif bold mb-4 md:mb-6">Housekeeping Feedback</h1>

      {/* Submit Feedback Button */}
      <button
        onClick={handleSubmitFeedback}
        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md mb-6 transition-colors"
      >
        Submit the feedback
      </button>

      {/* Feedback Status Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 md:p-6">
        <div className="flex items-center gap-2 mb-4 md:mb-6">
          <List className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg md:text-xl font-semibold">Feedback Status</h2>
        </div>

        <div className="overflow-x-auto -mx-4 md:mx-0">
          <div className="inline-block min-w-full align-middle px-4 md:px-0">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-50 text-gray-700 uppercase text-xs md:text-sm">
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">SR.NO</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">NAME</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">ROOM NO</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">DATE</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">DESCRIPTION</th>
                  <th className="text-left py-3 md:py-4 px-3 md:px-6 font-semibold whitespace-nowrap">RATING</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {feedbacks.length > 0 ? (
                  feedbacks.map((feedback, index) => (
                    <tr key={index} className="border-t border-gray-200">
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {feedback.srNo}.
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">
                        {feedback.name}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {feedback.roomNo}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base whitespace-nowrap">
                        {feedback.date}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {feedback.description}
                      </td>
                      <td className="py-3 md:py-4 px-3 md:px-6 text-gray-900 text-sm md:text-base">
                        {feedback.rating}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-gray-200">
                    <td colSpan={6} className="text-center py-8 md:py-12 text-gray-500 text-sm md:text-base">
                      No feedback available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HousekeepingFeedbackPage;