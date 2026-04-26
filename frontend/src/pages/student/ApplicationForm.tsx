import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import api from '@/lib/api';
import { authService } from "@/services/authService";

const applicationFormSchema = z.object({
  // Student Details
  prnNo: z.string().min(1, 'PRN No is required'),
  course: z.string().min(1, 'Course is required'),
  year: z.string().min(1, 'Year is required'),
  studentName: z.string().min(1, "Student's Name is required"),
  fathersName: z.string().min(1, "Father's Name is required"),
  fathersOccupation: z.string().min(1, "Father's Occupation is required"),
  mothersName: z.string().min(1, "Mother's Name is required"),
  mothersOccupation: z.string().min(1, "Mother's Occupation is required"),
  localGuardian: z.string().optional(),
  guardianRelation: z.string().optional(),
  dateOfBirth: z.string().min(1, 'Date of Birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  medicalHistory: z.string().optional(),
  bloodGroup: z.string().min(1, 'Blood Group is required'),

  // Permanent Address
  permanentAddress: z.object({
    cityVillage: z.string().min(1, 'City/Village is required'),
    tehsil: z.string().min(1, 'Tehsil is required'),
    district: z.string().min(1, 'District is required'),
    state: z.string().min(1, 'State is required'),
    pin: z.string().min(1, 'PIN code is required'),
  }),

  // Address for Communication
  communicationSameAsPermanent: z.boolean().default(false).optional(),
  communicationAddress: z.object({
    cityVillage: z.string().min(1, 'City/Village is required'),
    tehsil: z.string().min(1, 'Tehsil is required'),
    district: z.string().min(1, 'District is required'),
    state: z.string().min(1, 'State is required'),
    pin: z.string().min(1, 'PIN code is required'),
  }),

  // Local Guardian Address
  guardianAddress: z.object({
    cityVillage: z.string().optional(),
    tehsil: z.string().optional(),
    district: z.string().optional(),
    state: z.string().optional(),
    pin: z.string().optional(),
  }),

  // Contact Details
  parentAadhar: z.string().min(1, "Parent's Aadhar is required"),
  parentAadharMobile: z.string().min(1, "Parent's Aadhar linked mobile is required"),
  studentAadhar: z.string().min(1, "Student's Aadhar is required"),
  studentAadharMobile: z.string().min(1, "Student's Aadhar linked mobile is required"),
  guardianAadhar: z.string().optional(),
  guardianAadharMobile: z.string().optional(),
  candidateEmail: z.string().email("Invalid email address"),
  parentEmail: z.string().email("Invalid email address"),
  alternateMobileCandidate: z.string().optional(),
  alternateMobileParent: z.string().optional(),
});

type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

const ApplicationForm: React.FC = () => {
  const user = authService.getCurrentUser();
  const [existingAppId, setExistingAppId] = useState<string | null>(null);
  const [appStatus, setAppStatus] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isReapplying, setIsReapplying] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const isFormDisabled = isInitializing || (!isEditing && !!existingAppId) || appStatus === 'Approved' || appStatus === 'Rejected';

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: {
      prnNo: '', course: '', year: '', studentName: user?.full_name || '', fathersName: '', fathersOccupation: '',
      mothersName: '', mothersOccupation: '', localGuardian: '', guardianRelation: '', dateOfBirth: '',
      gender: '', medicalHistory: '', bloodGroup: '',
      permanentAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
      communicationSameAsPermanent: false,
      communicationAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
      guardianAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
      parentAadhar: '', parentAadharMobile: '', studentAadhar: '', studentAadharMobile: '',
      guardianAadhar: '', guardianAadharMobile: '', candidateEmail: user?.email || '', parentEmail: '',
      alternateMobileCandidate: '', alternateMobileParent: ''
    },
  });

  const safeParseJSON = (str: unknown, defaultVal = { cityVillage: '', tehsil: '', district: '', state: '', pin: '' }) => {
    if (!str) return defaultVal;
    if (typeof str === 'object') return str;
    try {
      return JSON.parse(str as string);
    } catch (e) {
      return defaultVal;
    }
  };

  useEffect(() => {
    const fetchExistingApp = async () => {
      if (!user?.id) return;
      
      // Always reset IDs and status at start of each fetch to avoid stale data
      setExistingAppId(null);
      setAppStatus(null);
      setIsInitializing(true);

      try {
        // Pass both studentId (UUID) and email (fallback for older records)
        const params = new URLSearchParams();
        if (user.id) params.append('studentId', user.id);
        if (user.email) params.append('email', user.email);
        
        const res = await api.get(`/applications/my-application?${params.toString()}`);
        
        if (res.data.success && res.data.data) {
          const app = res.data.data;
          setExistingAppId(String(app.id));
          setAppStatus(app.status);
          
          form.reset({
            prnNo: app.prn_no, course: app.course, year: app.year, 
            studentName: app.student_name, fathersName: app.fathers_name, 
            fathersOccupation: app.fathers_occupation, mothersName: app.mothers_name, 
            mothersOccupation: app.mothers_occupation, localGuardian: app.local_guardian || '', 
            guardianRelation: app.guardian_relation || '', 
            dateOfBirth: (() => {
              if (!app.date_of_birth) return '';
              try {
                const date = new Date(app.date_of_birth);
                if (isNaN(date.getTime())) return '';
                return date.toISOString().split('T')[0];
              } catch(e) {
                return '';
              }
            })(),
            gender: app.gender, medicalHistory: app.medical_history || '', bloodGroup: app.blood_group,
            permanentAddress: safeParseJSON(app.permanent_address),
            communicationSameAsPermanent: false,
            communicationAddress: safeParseJSON(app.communication_address),
            guardianAddress: safeParseJSON(app.guardian_address),
            parentAadhar: app.parent_aadhar, parentAadharMobile: app.parent_aadhar_mobile, 
            studentAadhar: app.student_aadhar, studentAadharMobile: app.student_aadhar_mobile,
            guardianAadhar: app.guardian_aadhar || '', guardianAadharMobile: app.guardian_aadhar_mobile || '', 
            candidateEmail: app.candidate_email, parentEmail: app.parent_email,
            alternateMobileCandidate: app.alternate_mobile_candidate || '', alternateMobileParent: app.alternate_mobile_parent || ''
          });
        } else {
          // No application found — reset to blank but pre-fill from the logged-in session
          // so candidateEmail always matches the login email (critical for profile sync)
          form.reset({
            prnNo: '', course: '', year: '', studentName: user?.full_name || '', fathersName: '', fathersOccupation: '',
            mothersName: '', mothersOccupation: '', localGuardian: '', guardianRelation: '', dateOfBirth: '',
            gender: '', medicalHistory: '', bloodGroup: '',
            permanentAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
            communicationSameAsPermanent: false,
            communicationAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
            guardianAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
            parentAadhar: '', parentAadharMobile: '', studentAadhar: '', studentAadharMobile: '',
            guardianAadhar: '', guardianAadharMobile: '', candidateEmail: user?.email || '', parentEmail: '',
            alternateMobileCandidate: '', alternateMobileParent: ''
          });
        }
      } catch (error) {
        console.error("Checking existing app error:", error);
      } finally {
        setIsInitializing(false);
      }
    };
    
    fetchExistingApp();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.email]);

  const onSubmit = async (data: ApplicationFormValues) => {
    try {
      const payload = { ...data, studentId: user?.id };
      
      let response;
      if (existingAppId) {
        response = await api.put(`/applications/${existingAppId}`, payload);
      } else {
        response = await api.post('/applications', payload);
      }

      if (response.data.success) {
        toast.success(existingAppId ? 'Application updated successfully!' : 'Application submitted successfully!');
        if (!existingAppId && response.data.data?.id) {
           setExistingAppId(String(response.data.data.id));
           setAppStatus('Pending');
        }
        setIsEditing(false);
      } else {
        toast.error('Failed to submit application form.');
      }
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('An error occurred submitting the form.');
    }
  };

  const handleReapply = async () => {
    if (!existingAppId) return;
    setIsReapplying(true);
    try {
      const res = await api.delete(`/applications/${existingAppId}`);
      if (res.data.success) {
        // Reset all state to fresh
        setExistingAppId(null);
        setAppStatus(null);
        setIsEditing(false);
        form.reset({
          prnNo: '', course: '', year: '', studentName: user?.full_name || '', fathersName: '', fathersOccupation: '',
          mothersName: '', mothersOccupation: '', localGuardian: '', guardianRelation: '', dateOfBirth: '',
          gender: '', medicalHistory: '', bloodGroup: '',
          permanentAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
          communicationSameAsPermanent: false,
          communicationAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
          guardianAddress: { cityVillage: '', tehsil: '', district: '', state: '', pin: '' },
          parentAadhar: '', parentAadharMobile: '', studentAadhar: '', studentAadharMobile: '',
          guardianAadhar: '', guardianAadharMobile: '', candidateEmail: user?.email || '', parentEmail: '',
          alternateMobileCandidate: '', alternateMobileParent: ''
        });
        // Force remount of Select components so they properly reset
        setFormKey(prev => prev + 1);
        toast.success('You can now submit a new application.');
      } else {
        toast.error('Failed to initiate reapply. Please try again.');
      }
    } catch (error) {
      console.error('Error during reapply:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsReapplying(false);
    }
  };

  const watchSameAsPermanent = form.watch("communicationSameAsPermanent");
  const watchPermanentAddress = form.watch("permanentAddress");

  useEffect(() => {
    if (watchSameAsPermanent) {
      form.setValue("communicationAddress", watchPermanentAddress, { shouldValidate: true });
    }
  }, [watchSameAsPermanent, watchPermanentAddress, form]);

  return (
    <div className="p-2 md:p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Application Form</h1>
        <p className="text-gray-500">
          Application for Hostel Admission - Academic Year 2025 - 2026
        </p>
      </div>

      {existingAppId && !isEditing && appStatus !== 'Approved' && appStatus !== 'Rejected' && (
        <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 p-4 rounded shadow-sm">
          <h3 className="font-bold text-lg flex items-center gap-2">
            ✅ You have already submitted your application!
          </h3>
          <p className="mt-1 text-sm">
            Your application is currently under review. You can review your details below. 
            If you need to make any changes, scroll to the bottom and click the <strong>"Edit Application"</strong> option.
          </p>
        </div>
      )}

      {existingAppId && appStatus === 'Approved' && (
        <div className="p-4 rounded-lg shadow-sm border-l-4 bg-green-50 border-green-500 text-green-800">
          <h3 className="font-bold text-lg flex items-center gap-2">
            ✅ Application Approved
          </h3>
          <p className="mt-1 text-sm">
            Congratulations! Your application has been approved. You will be notified about your room allocation.
          </p>
        </div>
      )}

      {existingAppId && appStatus === 'Rejected' && (
        <div className="p-5 rounded-lg shadow-sm border-l-4 bg-red-50 border-red-500 text-red-800">
          <h3 className="font-bold text-lg flex items-center gap-2">
            ❌ Application Rejected
          </h3>
          <p className="mt-2 text-sm text-red-700">
            Unfortunately, your application has been rejected by the administrator. You may submit a new application by clicking below.
          </p>
          <button
            type="button"
            onClick={handleReapply}
            disabled={isReapplying}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
          >
            {isReapplying ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>
                🔄 Reapply
              </>
            )}
          </button>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, () => {
          toast.error('Please fill in all required fields before submitting.');
        })} className="space-y-8">
          <fieldset disabled={isFormDisabled} className="space-y-8" key={formKey}>
          {/* STUDENT DETAILS */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">Student Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FormField control={form.control} name="prnNo" render={({ field }) => (
                <FormItem><FormLabel>PRN No</FormLabel><FormControl><Input placeholder="PRN No" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="course" render={({ field }) => (
                <FormItem><FormLabel>Course</FormLabel><FormControl><Input placeholder="Course" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="year" render={({ field }) => (
                <FormItem><FormLabel>Year</FormLabel><FormControl><Input placeholder="Year" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="studentName" render={({ field }) => (
                <FormItem className="md:col-span-2 lg:col-span-3"><FormLabel>Student's Name</FormLabel><FormControl><Input placeholder="Full Name" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="fathersName" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>Father's Name</FormLabel><FormControl><Input placeholder="Father's Name" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="fathersOccupation" render={({ field }) => (
                <FormItem><FormLabel>Occupation</FormLabel><FormControl><Input placeholder="Father's Occupation" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="mothersName" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>Mother's Name</FormLabel><FormControl><Input placeholder="Mother's Name" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="mothersOccupation" render={({ field }) => (
                <FormItem><FormLabel>Occupation</FormLabel><FormControl><Input placeholder="Mother's Occupation" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="localGuardian" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>Local Guardian</FormLabel><FormControl><Input placeholder="Local Guardian Name" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="guardianRelation" render={({ field }) => (
                <FormItem><FormLabel>Relation</FormLabel><FormControl><Input placeholder="Relation with Student" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="dateOfBirth" render={({ field }) => (
                <FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="gender" render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="bloodGroup" render={({ field }) => (
                <FormItem><FormLabel>Blood Group</FormLabel><FormControl><Input placeholder="e.g. O+" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="medicalHistory" render={({ field }) => (
                <FormItem className="sm:col-span-2 lg:col-span-3"><FormLabel>Medical history (if any)</FormLabel><FormControl><Textarea placeholder="Any past medical conditions..." {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          {/* PERMANENT ADDRESS */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">Permanent Address</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <FormField control={form.control} name="permanentAddress.cityVillage" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>City/Village</FormLabel><FormControl><Input placeholder="City or Village" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="permanentAddress.tehsil" render={({ field }) => (
                <FormItem className="lg:col-span-1"><FormLabel>Tehsil</FormLabel><FormControl><Input placeholder="Tehsil" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="permanentAddress.district" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>District</FormLabel><FormControl><Input placeholder="District" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="permanentAddress.state" render={({ field }) => (
                <FormItem className="lg:col-span-3"><FormLabel>State</FormLabel><FormControl><Input placeholder="State" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="permanentAddress.pin" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>PIN Code</FormLabel><FormControl><Input placeholder="PIN Code" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          {/* COMMUNICATION ADDRESS */}
          <Card>
            <CardHeader className="pb-4 flex flex-row items-center justify-between">
              <CardTitle className="text-xl">Address for Communication</CardTitle>
              <FormField control={form.control} name="communicationSameAsPermanent" render={({ field }) => (
                <FormItem className="flex flex-row items-end space-x-2 space-y-0 relative top-1">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Same as Permanent Address</FormLabel>
                  </div>
                </FormItem>
              )} />
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <FormField control={form.control} name="communicationAddress.cityVillage" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>City/Village</FormLabel><FormControl><Input disabled={watchSameAsPermanent} placeholder="City or Village" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="communicationAddress.tehsil" render={({ field }) => (
                <FormItem className="lg:col-span-1"><FormLabel>Tehsil</FormLabel><FormControl><Input disabled={watchSameAsPermanent} placeholder="Tehsil" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="communicationAddress.district" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>District</FormLabel><FormControl><Input disabled={watchSameAsPermanent} placeholder="District" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="communicationAddress.state" render={({ field }) => (
                <FormItem className="lg:col-span-3"><FormLabel>State</FormLabel><FormControl><Input disabled={watchSameAsPermanent} placeholder="State" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="communicationAddress.pin" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>PIN Code</FormLabel><FormControl><Input disabled={watchSameAsPermanent} placeholder="PIN Code" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          {/* LOCAL GUARDIAN ADDRESS */}
          <Card>
             <CardHeader className="pb-4">
              <CardTitle className="text-xl">Local Guardian Address</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <FormField control={form.control} name="guardianAddress.cityVillage" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>City/Village</FormLabel><FormControl><Input placeholder="City or Village" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="guardianAddress.tehsil" render={({ field }) => (
                <FormItem className="lg:col-span-1"><FormLabel>Tehsil</FormLabel><FormControl><Input placeholder="Tehsil" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="guardianAddress.district" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>District</FormLabel><FormControl><Input placeholder="District" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="guardianAddress.state" render={({ field }) => (
                <FormItem className="lg:col-span-3"><FormLabel>State</FormLabel><FormControl><Input placeholder="State" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="guardianAddress.pin" render={({ field }) => (
                <FormItem className="lg:col-span-2"><FormLabel>PIN Code</FormLabel><FormControl><Input placeholder="PIN Code" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          {/* CONTACT DETAILS */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="parentAadhar" render={({ field }) => (
                <FormItem><FormLabel>AADHAR Number (Parent)</FormLabel><FormControl><Input placeholder="Parent's Aadhar" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="parentAadharMobile" render={({ field }) => (
                <FormItem><FormLabel>AADHAR Linked Mobile No</FormLabel><FormControl><Input placeholder="Mobile No" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              
              <FormField control={form.control} name="studentAadhar" render={({ field }) => (
                <FormItem><FormLabel>AADHAR Number (Student)</FormLabel><FormControl><Input placeholder="Student's Aadhar" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="studentAadharMobile" render={({ field }) => (
                <FormItem><FormLabel>AADHAR Linked Mobile No</FormLabel><FormControl><Input placeholder="Mobile No" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              
              <FormField control={form.control} name="guardianAadhar" render={({ field }) => (
                <FormItem><FormLabel>AADHAR Number (Guardian)</FormLabel><FormControl><Input placeholder="Guardian's Aadhar" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="guardianAadharMobile" render={({ field }) => (
                <FormItem><FormLabel>AADHAR Linked Mobile No</FormLabel><FormControl><Input placeholder="Mobile No" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              
              <FormField control={form.control} name="candidateEmail" render={({ field }) => (
                <FormItem><FormLabel>Email (Candidate)</FormLabel><FormControl><Input type="email" placeholder="Candidate Email" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="parentEmail" render={({ field }) => (
                <FormItem><FormLabel>Email (Parent)</FormLabel><FormControl><Input type="email" placeholder="Parent Email" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              
              <FormField control={form.control} name="alternateMobileCandidate" render={({ field }) => (
                <FormItem><FormLabel>Alternate Mobile Number (Candidate)</FormLabel><FormControl><Input placeholder="Mobile No" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="alternateMobileParent" render={({ field }) => (
                <FormItem><FormLabel>Alternate Mobile Number (Parent)</FormLabel><FormControl><Input placeholder="Mobile No" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          </fieldset>

          <div className="flex flex-col md:flex-row items-center justify-between pt-4 pb-20 gap-4">
            {existingAppId && appStatus && (
              <div className="flex items-center gap-2">
                <span className="text-gray-600 font-medium">Application Status:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${appStatus === 'Approved' ? 'bg-green-100 text-green-800' : appStatus === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {appStatus}
                </span>
              </div>
            )}
            <div className="flex-grow"></div>
            
            {/* Show "Edit" button if it's an existing app, neither approved nor rejected, and not currently editing */}
            {existingAppId && !isEditing && appStatus !== 'Approved' && appStatus !== 'Rejected' && (
              <Button type="button" variant="outline" size="lg" className="w-full md:w-auto min-w-[200px]" onClick={() => setIsEditing(true)}>
                Edit Application
              </Button>
            )}

            {/* Submit/Update Button */}
            {(!existingAppId || isEditing) && (
              <Button type="submit" size="lg" className="w-full md:w-auto min-w-[200px]" disabled={isInitializing}>
                {existingAppId ? 'Update Application' : 'Submit Application'}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
};

class ErrorBoundary extends React.Component<{children: any}, {hasError: boolean, error: any}> {
  constructor(props: any) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error: any) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) {
      return <div className="p-10 text-red-600 bg-red-50 font-bold m-10 border border-red-300 rounded">
        <h2>Component Crash</h2><pre>{String(this.state.error?.stack || this.state.error)}</pre>
      </div>;
    }
    return this.props.children;
  }
}

const ApplicationFormWrapper = () => (
  <ErrorBoundary>
    <ApplicationForm />
  </ErrorBoundary>
);

export default ApplicationFormWrapper;
