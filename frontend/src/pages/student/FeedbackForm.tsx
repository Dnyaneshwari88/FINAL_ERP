import React, { useState, useEffect } from 'react';
import { getAllHostels, Hostel } from '@/services/hostelService';

interface FeedbackFormProps {
  onCancel: () => void;
  onSubmit: (data: Record<string, any>) => void;
}

interface FeedbackFormState {
  studentName: string;
  hostelName: string;
  rollNo: string;
  roomNo: string;
  rating: number;
  openFeedback: string;
  attachment: File | null;
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ onCancel, onSubmit }) => {
  const [formData, setFormData] = useState<FeedbackFormState>({
    studentName: '',
    hostelName: '',
    rollNo: '',
    roomNo: '',
    rating: 0,
    openFeedback: '',
    attachment: null
  });
  const [hostels, setHostels] = useState<Hostel[]>([]);

  useEffect(() => {
    getAllHostels().then((data) => {
      if (Array.isArray(data)) setHostels(data);
    }).catch(() => {});
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, attachment: e.target.files ? e.target.files[0] : null }));
  };

  const handleRatingClick = (ratingValue: number) => {
    setFormData(prev => ({ ...prev, rating: ratingValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-0">
      <h1 className="text-2xl md:text-3xl font-semibold mb-6">Feedback Form</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-gray-700 text-sm mb-2">Student Name:</label>
            <input type="text" name="studentName" value={formData.studentName} onChange={handleInputChange} placeholder="Auto Filled" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 bg-gray-50" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm mb-2">Hostel Name</label>
            <select name="hostelName" value={formData.hostelName} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 text-gray-500">
              <option value="">Select</option>
              {hostels.map((h) => (
                <option key={h.id} value={h.name}>{h.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-sm mb-2">Student Id :</label>
            <input type="text" name="rollNo" value={formData.rollNo} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-gray-700 text-sm mb-2">Room no. :</label>
            <input type="text" name="roomNo" value={formData.roomNo} onChange={handleInputChange} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400" />
          </div>
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm mb-3">Rating:</label>
          <div className="flex items-center gap-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <div key={star} className="flex flex-col items-center">
                <button type="button" onClick={() => handleRatingClick(star)} className="focus:outline-none">
                  <svg className={`w-8 h-8 ${formData.rating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} stroke-current`} fill={formData.rating >= star ? 'currentColor' : 'none'} strokeWidth="1.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </button>
                <span className="text-xs text-gray-600 mt-1">
                  {star === 1 && 'Poor'}
                  {star === 2 && 'Average'}
                  {star === 3 && 'Good'}
                  {star === 4 && 'Better'}
                  {star === 5 && 'Excellent'}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm mb-2">Open Feedback:</label>
          <textarea name="openFeedback" value={formData.openFeedback} onChange={handleInputChange} placeholder="Textbox for Feedback or complaints" rows={4} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none" />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm mb-2">Upload Attachment (Optional)</label>
          <div className="flex items-center gap-4">
            <label className="border border-gray-300 rounded px-4 py-2 cursor-pointer hover:bg-gray-50 text-sm">
              Choose File
              <input type="file" onChange={handleFileChange} className="hidden" />
            </label>
            <span className="text-gray-500 text-sm">
              {formData.attachment instanceof File ? formData.attachment.name : 'No file Chosen'}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded text-sm transition-colors">Save</button>
          <button type="button" onClick={onCancel} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded text-sm transition-colors">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;