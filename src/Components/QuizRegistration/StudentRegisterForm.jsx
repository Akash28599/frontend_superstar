import { useState, useEffect } from 'react';
import { FaWpforms } from "react-icons/fa";
import RegistrationSuccessModal from './RegistrationSuccessModal';
import { useNavigate } from 'react-router-dom';
import './StudentRegisterForm.css'
import { API_CONFIG } from '../../common/config';

const StudentRegister = ({ onClose }) => {

  const navigate = useNavigate();
  const [isTermsAgreed, setIsTermsAgreed] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const emptyStudent = {
    fullName: '',
    birthCertificate: null,
    hasDisability: false,
    disabilityDetails: ''
  };
  const [registerForm, setRegisterForm] = useState({
    schoolName: '',
    schoolEmail: '',
    schoolContact: '',
    schoolAddress: '',
    student1: { ...emptyStudent },
    student2: { ...emptyStudent },
    student3: { ...emptyStudent },
    student4: { ...emptyStudent }
  });

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateNigerianPhone = (phone) => {
    // Nigerian phone format: 10 digits (without country code) or 11 digits starting with 0
    const cleanPhone = phone.replace(/\s+/g, ''); // Remove spaces
    const nigerianPhoneRegex = /^(0[789][01]\d{8}|\d{10})$/;
    return nigerianPhoneRegex.test(cleanPhone) && cleanPhone.length === 10;
  };

  const generateUniqueFileName = (originalFile) => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 10);
    const extension = originalFile.name.split('.').pop();
    const nameWithoutExt = originalFile.name.replace(/\.[^/.]+$/, "");
    const uniqueName = `${nameWithoutExt}_${timestamp}_${randomString}.${extension}`;

    // Create a new File object with the unique name
    return new File([originalFile], uniqueName, { type: originalFile.type });
  };

  const validateForm = () => {
    const newErrors = {};

    // School validation
    if (!registerForm.schoolName.trim()) {
      newErrors.schoolName = 'School name is required';
    }

    if (!registerForm.schoolEmail.trim()) {
      newErrors.schoolEmail = 'School email is required';
    } else if (!validateEmail(registerForm.schoolEmail)) {
      newErrors.schoolEmail = 'Please enter a valid email address';
    }

    if (!registerForm.schoolContact.trim()) {
      newErrors.schoolContact = 'Contact number is required';
    } else if (!validateNigerianPhone(registerForm.schoolContact)) {
      newErrors.schoolContact = 'Please enter a valid 10-digit Nigerian phone number';
    }

    if (!registerForm.schoolAddress.trim()) {
      newErrors.schoolAddress = 'School address is required';
    }

    // Student 1 & 2 validation (mandatory)
    ['student1', 'student2'].forEach((key, index) => {
      const student = registerForm[key];
      const num = index + 1;

      if (!student.fullName.trim()) {
        newErrors[`${key}.fullName`] = `Student ${num} name is required`;
      }

      if (!student.birthCertificate) {
        newErrors[`${key}.birthCertificate`] = `Student ${num} birth certificate is required`;
      }

      if (student.hasDisability && !student.disabilityDetails.trim()) {
        newErrors[`${key}.disabilityDetails`] = `Please describe Student ${num}'s disability`;
      }
    });

    // Student 3 & 4 validation (optional, but if started, must complete)
    ['student3', 'student4'].forEach((key, index) => {
      const student = registerForm[key];
      const num = index + 3;
      const hasAnyData = student.fullName.trim() || student.birthCertificate || student.hasDisability;

      if (hasAnyData) {
        if (!student.fullName.trim()) {
          newErrors[`${key}.fullName`] = `Student ${num} name is required`;
        }

        if (!student.birthCertificate) {
          newErrors[`${key}.birthCertificate`] = `Student ${num} birth certificate is required`;
        }

        if (student.hasDisability && !student.disabilityDetails.trim()) {
          newErrors[`${key}.disabilityDetails`] = `Please describe Student ${num}'s disability`;
        }
      }
    });

    // Terms and conditions
    if (!isTermsAgreed) {
      newErrors.terms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e, studentKey) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setErrors(prev => ({
        ...prev,
        [`${studentKey}.birthCertificate`]: 'Only JPG, PNG, or PDF files are allowed'
      }));
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({
        ...prev,
        [`${studentKey}.birthCertificate`]: 'File size must be less than 5MB'
      }));
      return;
    }

    const uniqueFile = generateUniqueFileName(file);

    setRegisterForm(prev => ({
      ...prev,
      [studentKey]: { ...prev[studentKey], birthCertificate: uniqueFile }
    }));

    setHasUnsavedChanges(true);

    // Clear error for this field
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`${studentKey}.birthCertificate`];
      return newErrors;
    });
  };

  const handleFileRemove = (studentKey, fieldKey) => {
    setRegisterForm(prev => ({
      ...prev,
      [studentKey]: {
        ...prev[studentKey],
        [fieldKey]: null
      }
    }));
    setHasUnsavedChanges(true);
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    // Handle page reload warning
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.body.style.overflow = 'auto';
      document.body.style.height = 'auto';
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  // 2️⃣ Upload files
  const uploadFiles = async (students) => {
    const formData = new FormData();
    let fileCount = 0;
    const fileIndexMap = {}; // Track which array index corresponds to which student

    students.forEach((student, index) => {
      // Only upload if student has a name (indicating they have data)
      if (student.fullName && student.birthCertificate instanceof File) {
        formData.append('files', student.birthCertificate);
        fileIndexMap[fileCount] = index; // Map upload array position to student index
        fileCount++;
      }
    });

    if (fileCount === 0) {
      console.warn('No files to upload, skipping /upload');
      return {};
    }

    const res = await fetch(`http://localhost:1337${API_CONFIG.ENDPOINTS.MEDIA_UPLOAD}`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text);
    }

    const uploadedFiles = await res.json();

    const fileMap = {};
    uploadedFiles.forEach((file, uploadIndex) => {
      const studentIndex = fileIndexMap[uploadIndex];
      fileMap[`student_${studentIndex}`] = file.id;
    });

    return fileMap;
  };

  // 3️⃣ Create students (only those with data)
  const createStudents = async (students, fileMap) => {
    const studentIds = [];

    for (let i = 0; i < students.length; i++) {
      // Skip students without a name (no data entered)
      if (!students[i].fullName) {
        continue;
      }

      const payload = {
        data: {
          fullname: students[i].fullName,
          is_disabled: students[i].hasDisability,
          disability_description: students[i].hasDisability
            ? students[i].disabilityDetails
            : null,
          birth_certificate: fileMap[`student_${i}`]
            ? [fileMap[`student_${i}`]]
            : []
        }
      };

      const res = await fetch(`http://localhost:1337${API_CONFIG.ENDPOINTS.STUDENTS_QUIZ_REGISTRATION}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error(`Student ${i + 1} creation error:`, errText);
        throw new Error(`Student ${i + 1} creation failed`);
      }

      const json = await res.json();
      studentIds.push(json.data.id);
    }

    return studentIds;
  };


  // 4️⃣ Create school
  const createSchool = async (studentIds) => {
    // Format phone number to 10 digits (remove spaces and leading 0 if 11 digits)
    let formattedPhone = registerForm.schoolContact.replace(/\s+/g, '');
    if (formattedPhone.length === 11 && formattedPhone.startsWith('0')) {
      formattedPhone = formattedPhone.substring(1); // Remove leading 0
    }

    const payload = {
      data: {
        name: registerForm.schoolName,
        email: registerForm.schoolEmail,
        contact_number: formattedPhone,
        address: registerForm.schoolAddress,
        students: studentIds.map(id => ({ id }))
      }
    };

    const res = await fetch(`http://localhost:1337${API_CONFIG.ENDPOINTS.SCHOOL_QUIZ_REGISTRATION}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_CONFIG.API_ACCESS_TOKEN}` },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('School creation error:', errText);
      throw new Error('School creation failed: ' + errText);
    }

    return res.json();
  };

  // 5️⃣ Send confirmation email
  const sendConfirmationEmail = async (students) => {
    const studentsWithData = students.filter(s => s.fullName);

    // Create student list HTML
    const studentListHTML = studentsWithData.map((student, index) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${index + 1}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${student.fullName}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${student.hasDisability ? 'Yes - ' + student.disabilityDetails : 'No'}</td>
      </tr>
    `).join('');

    const emailHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #d20640 0%, #ff1744 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .school-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-row { display: flex; margin: 10px 0; }
          .info-label { font-weight: bold; width: 150px; color: #d20640; }
          table { width: 100%; border-collapse: collapse; background: white; margin: 20px 0; border-radius: 8px; overflow: hidden; }
          th { background: #d20640; color: white; padding: 12px; text-align: left; }
          td { padding: 10px; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #d20640; color: #666; font-size: 14px; }
          .highlight { color: #d20640; font-weight: bold; }
          .note { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 28px;">🎉 Registration Successful!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Kellogg's Superstars Quiz Show</p>
          </div>
          
          <div class="content">
            <p>Dear <span class="highlight">${registerForm.schoolName}</span>,</p>
            
            <p>Thank you for registering for the <strong>Kellogg's Superstars Quiz Show</strong>! We have successfully received your registration.</p>
            
            <div class="school-info">
              <h3 style="color: #d20640; margin-top: 0;">School Details</h3>
              <div class="info-row">
                <span class="info-label">School Name:</span>
                <span>${registerForm.schoolName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span>${registerForm.schoolEmail}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Contact:</span>
                <span>${registerForm.schoolContact}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Address:</span>
                <span>${registerForm.schoolAddress}</span>
              </div>
            </div>

            <h3 style="color: #d20640;">Registered Students (${studentsWithData.length})</h3>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Disability Status</th>
                </tr>
              </thead>
              <tbody>
                ${studentListHTML}
              </tbody>
            </table>

            <div class="note">
              <strong>📌 Important Note:</strong> This registration does not guarantee participation in the show. Qualified schools will be contacted for the final selection process. Please keep an eye on your email for further updates.
            </div>

            <p><strong>What's Next?</strong></p>
            <ul>
              <li>Our team will review all registrations</li>
              <li>Shortlisted schools will be contacted via email and phone</li>
              <li>Further instructions will be provided to selected schools</li>
            </ul>

            <p>If you have any questions or need to update your information, please contact us at <a href="mailto:support@kelloggssuperstars.com" style="color: #d20640;">support@kelloggssuperstars.com</a></p>

            <div class="footer">
              <p style="margin: 5px 0;"><strong>Kellogg's Superstars Quiz Show</strong></p>
              <p style="margin: 5px 0;">Exclusively for Junior Kids (Ages 8-11 | Primary 5 to JSS1)</p>
              <p style="margin: 15px 0 5px 0; font-size: 12px; color: #999;">This is an automated email. Please do not reply to this message.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const emailText = `
      Registration Successful - Kellogg's Superstars Quiz Show
      
      Dear ${registerForm.schoolName},
      
      Thank you for registering for the Kellogg's Superstars Quiz Show! We have successfully received your registration.
      
      School Details:
      - School Name: ${registerForm.schoolName}
      - Email: ${registerForm.schoolEmail}
      - Contact: ${registerForm.schoolContact}
      - Address: ${registerForm.schoolAddress}
      
      Registered Students: ${studentsWithData.length}
      ${studentsWithData.map((s, i) => `${i + 1}. ${s.fullName}${s.hasDisability ? ' (Has disability: ' + s.disabilityDetails + ')' : ''}`).join('\n')}
      
      Important: This registration does not guarantee participation in the show. Qualified schools will be contacted for the final selection process.
      
      What's Next?
      - Our team will review all registrations
      - Shortlisted schools will be contacted via email and phone
      - Further instructions will be provided to selected schools
      
      If you have any questions, please contact us at support@kelloggssuperstars.com
      
      Best regards,
      Kellogg's Superstars Quiz Show Team
    `;

    try {
      const emailRes = await fetch(`http://localhost:1337${API_CONFIG.ENDPOINTS.SEND_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: registerForm.schoolEmail,
          schoolName: registerForm.schoolName,
          subject: '✅ Registration Confirmed - Kellogg\'s Superstars Quiz Show',
          html: emailHTML,
          text: emailText
        })
      });

      if (!emailRes.ok) {
        console.error('Email sending failed, but registration was successful');
        // Don't throw error - email is not critical
      }
    } catch (emailError) {
      console.error('Email error:', emailError);
      // Don't throw - email failure shouldn't fail the registration
    }
  };

  const handleRegistration = async (e) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      alert('Please fix the errors in the form before submitting.');
      // Scroll to first error
      const firstErrorElement = document.querySelector('.error-message');
      if (firstErrorElement) {
        firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(true);

    try {
      const students = [
        registerForm.student1,
        registerForm.student2,
        registerForm.student3,
        registerForm.student4
      ];

      // Validate at least 2 students have data
      const studentsWithData = students.filter(s => s.fullName);
      if (studentsWithData.length < 2) {
        alert('At least 2 students must be registered (Student 1 and Student 2 are mandatory)');
        setLoading(false);
        return;
      }

      const fileMap = await uploadFiles(students);
      const studentIds = await createStudents(students, fileMap);
      await createSchool(studentIds);

      // Send confirmation email (non-blocking)
      await sendConfirmationEmail(students);

      setHasUnsavedChanges(false); // Clear unsaved changes flag
      setShowPopup(true);
    } catch (err) {
      console.error('Registration error:', err);
      const errorMessage = err.message || 'Registration failed. Please try again.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (

    <div className="sr-container">

      <div className="sr-card">

        <div className="sr-header">
          <span className="sr-logo"><img src='/assetss/kelloggH1.png' alt="Kellogg's" /></span>
          <div>
            <h1>Fill Your Details</h1>
            <button onClick={onClose} className="sr-btn">×</button>

          </div>
        </div>
        <div className="sr-body">
          <p style={{ fontSize: '14px', lineHeight: '1.5', color: '#555', marginBottom: '20px' }}>
            Welcome! Please complete all sections below accurately to register your school for consideration in the next season of the Kellogg's Superstars Quiz Show. Please note that registration does not guarantee participation in the show; qualified schools will be contacted for the final selection process. <br /><br />
            <strong>Please note this Show is exclusively for junior kids category between the ages of 8-11 from Primary 5 to JSS1</strong>
          </p>
          <h2>School Details</h2>

          <div className="sr-grid">
            <div>
              <input
                required
                placeholder="School Name"
                value={registerForm.schoolName}
                onChange={(e) => {
                  setRegisterForm(prev => ({ ...prev, schoolName: e.target.value }));
                  setHasUnsavedChanges(true);
                  setErrors(prev => ({ ...prev, schoolName: '' }));
                }}
                style={{ borderColor: errors.schoolName ? '#ff0000' : '' }}
              />
              {errors.schoolName && <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>{errors.schoolName}</div>}
            </div>

            <div>
              <input
                required
                placeholder="School Email"
                type="email"
                value={registerForm.schoolEmail}
                onChange={(e) => {
                  setRegisterForm(prev => ({ ...prev, schoolEmail: e.target.value }));
                  setHasUnsavedChanges(true);
                  setErrors(prev => ({ ...prev, schoolEmail: '' }));
                }}
                style={{ borderColor: errors.schoolEmail ? '#ff0000' : '' }}
              />
              {errors.schoolEmail && <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>{errors.schoolEmail}</div>}
            </div>

            <div>
              <input
                required
                placeholder="School Contact Number (10 digits)"
                type="tel"
                maxLength="11"
                value={registerForm.schoolContact}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, ''); // Only digits
                  setRegisterForm(prev => ({ ...prev, schoolContact: value }));
                  setHasUnsavedChanges(true);
                  setErrors(prev => ({ ...prev, schoolContact: '' }));
                }}
                style={{ borderColor: errors.schoolContact ? '#ff0000' : '' }}
              />
              {errors.schoolContact && <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>{errors.schoolContact}</div>}
            </div>

            <div>
              <input
                required
                placeholder="School Address"
                value={registerForm.schoolAddress}
                onChange={(e) => {
                  setRegisterForm(prev => ({ ...prev, schoolAddress: e.target.value }));
                  setHasUnsavedChanges(true);
                  setErrors(prev => ({ ...prev, schoolAddress: '' }));
                }}
                style={{ borderColor: errors.schoolAddress ? '#ff0000' : '' }}
              />
              {errors.schoolAddress && <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>{errors.schoolAddress}</div>}
            </div>
          </div>

          {/* STUDENT LOOP 1 to 4 */}
          {[1, 2, 3, 4].map((num) => {
            const key = `student${num}`;
            const studentData = registerForm[key];
            const isMandatory = num <= 2;

            return (
              <div key={key}>
                <h2>
                  Student {num} Registration
                  <span style={{
                    marginLeft: '10px',
                    fontSize: '14px',
                    color: isMandatory ? '#d20640' : '#666',
                    fontWeight: 'normal'
                  }}>
                    {isMandatory ? '(Mandatory)' : '(Optional)'}
                  </span>
                </h2>
                <div className="sr-grid">
                  <div>
                    <input
                      required={isMandatory}
                      placeholder="Full Name"
                      value={studentData.fullName || ''}
                      onChange={(e) => {
                        setRegisterForm(prev => ({
                          ...prev,
                          [key]: { ...prev[key], fullName: e.target.value }
                        }));
                        setHasUnsavedChanges(true);
                        setErrors(prev => {
                          const newErrors = { ...prev };
                          delete newErrors[`${key}.fullName`];
                          return newErrors;
                        });
                      }}
                      style={{ borderColor: errors[`${key}.fullName`] ? '#ff0000' : '' }}
                    />
                    {errors[`${key}.fullName`] && (
                      <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>
                        {errors[`${key}.fullName`]}
                      </div>
                    )}
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="sr-upload" style={{ borderColor: errors[`${key}.birthCertificate`] ? '#ff0000' : '' }}>
                      <FaWpforms />
                      {studentData.birthCertificate ? "Change File" : "Upload Birth Certificate"}
                      <input
                        required={isMandatory && !studentData.birthCertificate}
                        type="file"
                        hidden
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(e) => handleFileChange(e, key)}
                      />
                    </label>
                    {errors[`${key}.birthCertificate`] && (
                      <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>
                        {errors[`${key}.birthCertificate`]}
                      </div>
                    )}
                    {studentData.birthCertificate && (
                      <div style={{ fontSize: '0.85rem', color: '#d20640', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                        <span>✅ Upload Successful: <strong>{studentData.birthCertificate.name}</strong></span>
                        <button
                          type="button"
                          onClick={() => handleFileRemove(key, 'birthCertificate')}
                          style={{
                            cursor: 'pointer', color: '#fff', backgroundColor: '#d20640', border: 'none',
                            padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', marginLeft: 'auto'
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Disability Section - Full Width  */}
                <div style={{ marginTop: '15px', marginBottom: '30px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '15px' }}>
                    <input
                      type="checkbox"
                      style={{ width: '18px', height: '18px', accentColor: '#d20640' }}
                      checked={studentData.hasDisability || false}
                      onChange={(e) => {
                        setRegisterForm(prev => ({
                          ...prev,
                          [key]: {
                            ...prev[key],
                            hasDisability: e.target.checked,
                            disabilityDetails: e.target.checked ? prev[key].disabilityDetails : ''
                          }
                        }));
                        setHasUnsavedChanges(true);
                      }}
                    />
                    <span>Does this student have any disability?</span>
                  </label>

                  {/* Conditional Textarea */}
                  {studentData.hasDisability && (
                    <div className="card-anim" style={{ marginTop: '10px' }}>
                      <input
                        type="text"
                        placeholder="Please describe the disability (e.g. vision, hearing, physical...)"
                        required
                        value={studentData.disabilityDetails || ''}
                        onChange={(e) => {
                          setRegisterForm(prev => ({
                            ...prev,
                            [key]: { ...prev[key], disabilityDetails: e.target.value }
                          }));
                          setHasUnsavedChanges(true);
                          setErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors[`${key}.disabilityDetails`];
                            return newErrors;
                          });
                        }}
                        className="sr-input-disability"
                        style={{
                          width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '8px',
                          fontSize: '14px', outline: 'none', backgroundColor: '#f9f9f9',
                          transition: 'all 0.3s ease',
                          borderColor: errors[`${key}.disabilityDetails`] ? '#ff0000' : '#ccc'
                        }}
                      />
                      {errors[`${key}.disabilityDetails`] && (
                        <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>
                          {errors[`${key}.disabilityDetails`]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          <div className="sr-footer">
            <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px', textAlign: 'center' }}>
              By submitting this form, I declare that the information provided is accurate and that I am authorized to represent the above-named school in the Kellogg's Superstars Quiz Show registration process.
            </p>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  required
                  type="checkbox"
                  onChange={(e) => {
                    setIsTermsAgreed(e.target.checked);
                    setErrors(prev => ({ ...prev, terms: '' }));
                  }}
                  style={{ accentColor: '#d20640' }}
                />
                I agree to the Terms & Conditions
              </label>
              {errors.terms && (
                <div className="error-message" style={{ color: '#ff0000', fontSize: '12px', marginTop: '4px' }}>
                  {errors.terms}
                </div>
              )}
            </div>

            <button
              className="sr-submit btn-hover-effect"
              onClick={handleRegistration}
              disabled={loading}
              style={{ marginTop: '15px' }}
            >
              {loading ? 'Submitting...' : 'Submit Registration'}
            </button>

          </div>
        </div>
      </div>
      {showPopup && (
        <RegistrationSuccessModal
          onClose={() => {
            setShowPopup(false);
            setHasUnsavedChanges(false); // Clear unsaved changes
            window.scrollTo({ top: 0, behavior: 'instant' });
            onClose(); // Close the registration form popup
            navigate('/quiz');
          }}
        />
      )}

    </div>


  );
};

export default StudentRegister;