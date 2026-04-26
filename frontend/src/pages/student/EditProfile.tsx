import React, { useState, useEffect } from 'react';
import { getStudentProfile, updateStudentProfile } from '@/services/hostelService';
import { authService } from '@/services/authService';
import { toast } from 'sonner';

interface EditProfileProps {
  onCancel: () => void;
}

const EditProfile: React.FC<EditProfileProps> = ({ onCancel }) => {
  // Use current user from auth service
  // Use current user email from auth service for reliable linking
  const user = authService.getCurrentUser();
  const currentStudentId = user?.id || user?.email || '';

  const [dbId, setDbId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    studentName: '',
    studentId: '',
    emailId: '',
    contactNo: '',
    fatherContact: '',
    address: '',
    profilePicture: null as File | null,
    profilePictureUrl: '',
  });

  useEffect(() => {
    fetchProfile();
  }, [currentStudentId]);

  const fetchProfile = async () => {
    // Reset form data to default values before fetching to prevent stale data display
    setDbId(null);
    setFormData({
      studentName: user?.full_name || '',
      studentId: '',
      emailId: user?.email || '',
      contactNo: '',
      fatherContact: '',
      address: '',
      profilePicture: null,
      profilePictureUrl: '',
    });

    if (!currentStudentId) return;

    try {
      const data = await getStudentProfile(currentStudentId);
      if (data) {
        setDbId(data.id);
        setFormData({
          studentName: data.name || '',
          studentId: data.student_id || '',
          emailId: data.email || '',
          contactNo: data.contact || '',
          fatherContact: data.father_contact || '',
          address: data.address || '',
          profilePicture: null,
          profilePictureUrl: data.profile_picture ? `http://localhost:3001${data.profile_picture}` : ''
        });
      }
    } catch (error: any) {
      console.error('Failed to fetch profile', error);
      
      // If profile not found, pre-fill with session data for a better UX
      if (error.response?.status === 404 && user) {
        // Data already reset to session defaults above, just notify
        toast.info('Please set up your profile details.');
      } else {
        toast.error('Failed to load profile data');
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({
        ...prev,
        profilePicture: e.target.files![0]
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.studentName);
      formDataToSend.append('student_id', formData.studentId);
      formDataToSend.append('email', formData.emailId);
      formDataToSend.append('contact', formData.contactNo);
      formDataToSend.append('father_contact', formData.fatherContact);
      formDataToSend.append('address', formData.address);
      if (formData.profilePicture) {
        formDataToSend.append('profilePicture', formData.profilePicture);
      }

      await updateStudentProfile(currentStudentId, formDataToSend);

      // If email was changed, keep the session in sync
      if (user && formData.emailId !== user.email) {
        const updatedUser = { ...user, email: formData.emailId };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }

      toast.success('Profile updated successfully');
      // Navigate back to Dashboard so the student can immediately see the changes
      onCancel();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="p-3 sm:p-4 md:p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        <span className="cursor-pointer hover:text-blue-500" onClick={onCancel}>Dashboard</span>
        <span className="mx-2">/</span>
        <span className="text-gray-900">Edit Profile</span>
      </div>

      <h1 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">Edit Profile</h1>

      <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 w-full max-w-2xl">
        <form onSubmit={handleSubmit}>
          {/* Profile Picture - Centered */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-32 h-32 rounded-full bg-gray-100 overflow-hidden mb-3 flex items-center justify-center">
              {formData.profilePicture ? (
                <img
                  src={URL.createObjectURL(formData.profilePicture)}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : formData.profilePictureUrl ? (
                <img
                  src={formData.profilePictureUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-gray-400 text-sm">No Image</span>
              )}
            </div>
            <label
              htmlFor="profile-picture"
              className="px-4 py-2 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50 text-sm"
            >
              Choose File
            </label>
            <input
              id="profile-picture"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            {formData.profilePicture && (
              <span className="text-xs text-gray-600 mt-2">{formData.profilePicture.name}</span>
            )}
          </div>

          {/* Student ID and Name - Same Line */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Student ID
              </label>
              <input
                type="text"
                name="studentId"
                placeholder="Enter ID"
                value={formData.studentId}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Student name
              </label>
              <input
                type="text"
                name="studentName"
                value={formData.studentName}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Email ID - Full Width */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email ID
            </label>
            <input
              type="email"
              name="emailId"
              value={formData.emailId}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Address - Full Width */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Contact No and Father Contact - Same Line */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact No
              </label>
              <input
                type="tel"
                name="contactNo"
                value={formData.contactNo}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Father Contact
              </label>
              <input
                type="tel"
                name="fatherContact"
                value={formData.fatherContact}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-md transition-colors font-medium"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-md transition-colors font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;