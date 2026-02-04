import { useState, useEffect } from 'react';
import { FaWpforms, FaCalendarAlt, FaClock } from "react-icons/fa";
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
  const [step, setStep] = useState(1); // 1 = Form, 2 = Slot Selection

  // Slot selection state
  const [examConfig, setExamConfig] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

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

  // Generate username and password
  const generateCredentials = (fullName, index) => {
    const namePart = fullName.toLowerCase().replace(/\s+/g, '');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const username = `${namePart}${randomNum}`;
    const password = Math.random().toString(36).slice(-8) + randomNum;
    return { username, password };
  };

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateNigerianPhone = (phone) => {
    const cleanPhone = phone.replace(/\s+/g, '');
    const nigerianPhoneRegex = /^(0[789][01]\d{8}|\d{10})$/;
    return nigerianPhoneRegex.test(cleanPhone) && cleanPhone.length === 10;
  };

  const generateUniqueFileName = (originalFile) => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 10);
    const extension = originalFile.name.split('.').pop();
    const nameWithoutExt = originalFile.name.replace(/\.[^/.]+$/, "");
    const uniqueName = `${nameWithoutExt}_${timestamp}_${randomString}.${extension}`;
    return new File([originalFile], uniqueName, { type: originalFile.type });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!registerForm.schoolName.trim()) newErrors.schoolName = 'School name is required';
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

    if (!registerForm.schoolAddress.trim()) newErrors.schoolAddress = 'School address is required';

    // Student 1 & 2 validation (mandatory)
    ['student1', 'student2'].forEach((key, index) => {
      const student = registerForm[key];
      const num = index + 1;

      if (!student.fullName.trim()) newErrors[`${key}.fullName`] = `Student ${num} name is required`;
      if (!student.birthCertificate) newErrors[`${key}.birthCertificate`] = `Student ${num} birth certificate is required`;
      if (student.hasDisability && !student.disabilityDetails.trim()) {
        newErrors[`${key}.disabilityDetails`] = `Please describe Student ${num}'s disability`;
      }
    });

    // Student 3 & 4 validation (optional)
    ['student3', 'student4'].forEach((key, index) => {
      const student = registerForm[key];
      const num = index + 3;
      const hasAnyData = student.fullName.trim() || student.birthCertificate || student.hasDisability;

      if (hasAnyData) {
        if (!student.fullName.trim()) newErrors[`${key}.fullName`] = `Student ${num} name is required`;
        if (!student.birthCertificate) newErrors[`${key}.birthCertificate`] = `Student ${num} birth certificate is required`;
        if (student.hasDisability && !student.disabilityDetails.trim()) {
          newErrors[`${key}.disabilityDetails`] = `Please describe Student ${num}'s disability`;
        }
      }
    });

    if (!isTermsAgreed) newErrors.terms = 'You must agree to the terms and conditions';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e, studentKey) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setErrors(prev => ({ ...prev, [`${studentKey}.birthCertificate`]: 'Only JPG, PNG, or PDF files are allowed' }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, [`${studentKey}.birthCertificate`]: 'File size must be less than 5MB' }));
      return;
    }

    const uniqueFile = generateUniqueFileName(file);
    setRegisterForm(prev => ({
      ...prev,
      [studentKey]: { ...prev[studentKey], birthCertificate: uniqueFile }
    }));
    setHasUnsavedChanges(true);
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[`${studentKey}.birthCertificate`];
      return newErrors;
    });
  };

  const handleFileRemove = (studentKey, fieldKey) => {
    setRegisterForm(prev => ({
      ...prev,
      [studentKey]: { ...prev[studentKey], [fieldKey]: null }
    }));
    setHasUnsavedChanges(true);
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';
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

  // Step 1: Go to slot selection
  const goToStep2 = async () => {
    if (!validateForm()) {
      alert('Please fix the errors in the form before continuing.');
      const firstErrorElement = document.querySelector('.error-message');
      if (firstErrorElement) firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setLoading(true);
    try {
      // Fetch exam configuration
      const configRes = await fetch('http://localhost:1337/api/exam-slot-information');
      const configJson = await configRes.json();
      setExamConfig(configJson.data);

      // Generate available dates
      const dates = generateExamDates(configJson.data);
      setAvailableDates(dates);

      setStep(2);
    } catch (err) {
      console.error('Error loading exam slots:', err);
      alert('Failed to load exam slots. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Generate exam dates based on config
  const generateExamDates = (config) => {
    if (!config) return [];
    const dates = [];
    let current = new Date(config.exam_start_date);
    const end = new Date(current);
    end.setDate(end.getDate() + 30); // Next 30 days

    while (current <= end) {
      const day = current.getDay();
      if (config.weekends_allowed || (day !== 0 && day !== 6)) {
        dates.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  // Generate time slots based on config
  const generateTimeSlotsForDate = (date, config) => {
    const slots = [];

    const examDate = date.toISOString().split('T')[0];

    const [startHour, startMin] = config.slots_start_time.split(':').map(Number);
    const [endHour, endMin] = config.slots_end_time.split(':').map(Number);
    const duration = config.slot_duration;

    let currentHour = startHour;
    let currentMin = startMin;

    while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
      const slotStart = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}:00`;

      let nextMin = currentMin + duration;
      let nextHour = currentHour;

      if (nextMin >= 60) {
        nextHour += Math.floor(nextMin / 60);
        nextMin %= 60;
      }

      if (nextHour > endHour || (nextHour === endHour && nextMin > endMin)) {
        break;
      }

      const slotEnd = `${String(nextHour).padStart(2, '0')}:${String(nextMin).padStart(2, '0')}:00`;

      slots.push({
        exam_date: examDate,
        slot_start_time: slotStart,
        slot_end_time: slotEnd
      });

      currentHour = nextHour;
      currentMin = nextMin;
    }

    return slots;
  };


  // Fetch or create slots for selected date
  const fetchSlotsForDate = async (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setLoading(true);

    try {
      const dateStr = date.toISOString().split('T')[0];

      // First, try to fetch existing slots
      const res = await fetch(
        `http://localhost:1337/api/exam-slots-bookings?filters[exam_date][$eq]=${dateStr}&populate=schools`
      );
      const json = await res.json();

      if (json.data && json.data.length > 0) {
        // Deduplicate by time slot
        const uniqueSlots = [];
        const seenTimes = new Set();

        json.data.forEach(slot => {
          const timeKey = `${slot.exam_date}-${slot.slot_start_time}-${slot.slot_end_time}`;
          if (!seenTimes.has(timeKey)) {
            seenTimes.add(timeKey);
            uniqueSlots.push(slot);
          }
        });

        // Sort by start time
        uniqueSlots.sort((a, b) => a.slot_start_time.localeCompare(b.slot_start_time));

        setAvailableSlots(uniqueSlots);
      } else {
        // No slots exist, generate them
        const generatedSlots = generateTimeSlotsForDate(date, examConfig);

        // Create slots in database
        const createdSlots = [];
        for (const slot of generatedSlots) {
          const createRes = await fetch('http://localhost:1337/api/exam-slots-bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_CONFIG.API_ACCESS_TOKEN}` },
            body: JSON.stringify({ data: slot })
          });

          if (createRes.ok) {
            const created = await createRes.json();
            createdSlots.push(created.data);
          }
        }

        setAvailableSlots(createdSlots);
      }
    } catch (err) {
      console.error('Error fetching/creating slots:', err);
      alert('Failed to load time slots');
    } finally {
      setLoading(false);
    }
  };

  // Check if slot can be booked
  const canBookSlot = (slot) => {
    const studentsCount = [
      registerForm.student1,
      registerForm.student2,
      registerForm.student3,
      registerForm.student4
    ].filter(s => s.fullName).length;

    const bookedCount = slot.students_count ?? 0;
    const remaining = examConfig.capacity_per_slot - bookedCount;

    return remaining >= studentsCount;
  };

  // Upload files
  const uploadFiles = async (students) => {
    const formData = new FormData();
    let fileCount = 0;
    const fileIndexMap = {};

    students.forEach((student, index) => {
      if (student.fullName && student.birthCertificate instanceof File) {
        formData.append('files', student.birthCertificate);
        fileIndexMap[fileCount] = index;
        fileCount++;
      }
    });

    if (fileCount === 0) return {};

    const res = await fetch('http://localhost:1337/api/upload', {
      method: 'POST',
      body: formData
    });

    if (!res.ok) throw new Error('File upload failed');

    const uploadedFiles = await res.json();
    const fileMap = {};
    uploadedFiles.forEach((file, uploadIndex) => {
      const studentIndex = fileIndexMap[uploadIndex];
      fileMap[`student_${studentIndex}`] = file.id;
    });

    return fileMap;
  };

  // Final submission
  const handleFinalSubmit = async () => {
    if (!selectedSlot) {
      alert('Please select a time slot');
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

      // Keep only students with names and keep original index for file mapping
      const studentsIndexed = students
        .map((s, idx) => ({ student: s, index: idx }))
        .filter(item => item.student.fullName);

      // Actual students array to use for booking and emailing
      const studentsWithData = studentsIndexed.map(i => i.student);

      // Upload files
      const fileMap = await uploadFiles(students);

      // Create students with credentials
      const studentIds = [];
      const credentialsMap = [];

      for (const item of studentsIndexed) {
        const i = item.index;
        const st = item.student;

        const { username, password } = generateCredentials(st.fullName, i);
        credentialsMap.push({ username, password });

        const payload = {
          data: {
            fullname: st.fullName,
            username: username,
            password: password, // Store hashed in production!
            is_disabled: st.hasDisability,
            disability_description: st.hasDisability ? st.disabilityDetails : null,
            birth_certificate: fileMap[`student_${i}`] ? [fileMap[`student_${i}`]] : []
          }
        };

        const res = await fetch('http://localhost:1337/api/student-quiz-registrations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_CONFIG.API_ACCESS_TOKEN}` },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error(`Student ${i + 1} creation failed`);

        const json = await res.json();
        studentIds.push(json.data.id);
      }

      // Format phone
      let formattedPhone = registerForm.schoolContact.replace(/\s+/g, '');
      if (formattedPhone.length === 11 && formattedPhone.startsWith('0')) {
        formattedPhone = formattedPhone.substring(1);
      }

      // Create school
      const schoolPayload = {
        data: {
          name: registerForm.schoolName,
          email: registerForm.schoolEmail,
          contact_number: formattedPhone,
          address: registerForm.schoolAddress,
          students: studentIds,
          exam_slot: selectedSlot.documentId   // 🔥 THIS LINE
        }
      };


      const schoolRes = await fetch('http://localhost:1337/api/schools-quiz-registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_CONFIG.API_ACCESS_TOKEN}` },
        body: JSON.stringify(schoolPayload)
      });

      if (!schoolRes.ok) {
        const errJson = await schoolRes.json();
        console.error('School creation error:', errJson);

        // Handle unique constraint error
        if (errJson.error?.message?.includes('unique')) {
          throw new Error('A school with this email or name already exists. Please use different details.');
        }

        throw new Error(errJson?.error?.message || 'School creation failed');
      }

      await schoolRes.json();

      // Update slot booking

      const slotRes = await fetch(`http://localhost:1337/api/exam-slots-bookings/${selectedSlot.documentId}/book`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_CONFIG.API_ACCESS_TOKEN}`
        },
        body: JSON.stringify({
          studentsToBook: studentsWithData.length
        })
      });

      if (!slotRes.ok) {
        const err = await slotRes.json();
        // Check for specific errors
        if (err.message?.includes('Insufficient space')) {
          alert('⚠️ Sorry! This slot just filled up. Please select another time slot.');
          // Refresh slots
          await fetchSlotsForDate(selectedDate);
          return;
        }
        throw new Error(err.message || 'Slot booking failed');
      }

      await slotRes.json();

      // Debug logs to verify mapping/order before sending email
      console.log('Students to email:', studentsIndexed.map(i => i.student));
      console.log('Credentials map:', credentialsMap);

      await sendConfirmationEmail(studentsIndexed.map(i => i.student), credentialsMap);

      setHasUnsavedChanges(false);
      setShowPopup(true);
    } catch (err) {
      console.error('Registration error:', err);
      alert(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Send confirmation email with credentials
  const sendConfirmationEmail = async (students, credentialsMap) => {
    // Pair students with matching credentials (safe fallback if missing)
    const pairs = students.map((student, index) => ({
      student,
      creds: credentialsMap[index] || { username: 'N/A', password: 'N/A' }
    }));

    // Debugging info
    console.log('Email pairs:', pairs);

    // Build table rows using the pairs to guarantee correct mapping
    const studentListHTML = pairs.map((p, idx) => {
      const { student, creds } = p;
      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">${idx + 1}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">${student.fullName}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">${student.hasDisability ? 'Yes - ' + student.disabilityDetails : 'No'}</td>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">
            <strong>Username:</strong> ${creds.username || 'N/A'}<br/>
            <strong>Password:</strong> ${creds.password || 'N/A'}
          </td>
        </tr>
      `;
    }).join('');


    // Plain preformatted block to guarantee visibility in email clients
    const credentialsPre = pairs.map((p, idx) => {
      const creds = p.creds || { username: 'N/A', password: 'N/A' };
      return `${idx + 1}. ${p.student.fullName} — Username: ${creds.username}  Password: ${creds.password}`;
    }).join('\n');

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
          .info-row { margin: 10px 0; }
          .info-label { font-weight: bold; color: #d20640; }
          table { width: 100%; border-collapse: collapse; background: white; margin: 20px 0; border-radius: 8px; overflow: hidden; }
          th { background: #d20640; color: white; padding: 12px; text-align: left; }
          td { padding: 10px; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #d20640; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 28px;">🎉 Registration Successful!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Kellogg's Superstars Quiz Show</p>
          </div>
          
          <div class="content">
            <p>Dear <strong>${registerForm.schoolName}</strong>,</p>
            <p>Thank you for registering! Your exam slot has been confirmed.</p>
            
            <div class="school-info">
              <h3 style="color: #d20640; margin-top: 0;">Exam Details</h3>
              <div class="info-row"><span class="info-label">Date:</span> ${selectedDate ? selectedDate.toLocaleDateString() : 'TBA'}</div>
              <div class="info-row"><span class="info-label">Time:</span> ${selectedSlot ? `${selectedSlot.slot_start_time} - ${selectedSlot.slot_end_time}` : 'TBA'}</div>
              <div class="info-row"><span class="info-label">Number of Students:</span> ${pairs.length}</div>
            </div>

            <h3 style="color: #d20640;">Registered Students & Credentials</h3>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Disability Status</th>
                  <th>Login Credentials</th>
                </tr>
              </thead>
              <tbody>
                ${studentListHTML}
              </tbody>
            </table>
            <div class="footer">
              <p><strong>Kellogg's Superstars Quiz Show</strong></p>
              <p>Ages 8-11 | Primary 5 to JSS1</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    // Build plain text fallback using the same pairs
    const textFallback = `Registration confirmed for ${registerForm.schoolName}. The students and their credentials:\n\n` +
      pairs.map((p, i) => {
        const creds = p.creds || { username: 'N/A', password: 'N/A' };
        return `${i + 1}. ${p.student.fullName} - Username: ${creds.username}, Password: ${creds.password}`;
      }).join('\n');

    // Debug: log the final html/text before sending
    console.log('Prepared registration email HTML:', emailHTML);
    console.log('Prepared registration email text:', textFallback);
    console.log('Prepared credentials pre block:', credentialsPre);

    try {
      await fetch('http://localhost:1337/api/send-registration-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_CONFIG.API_ACCESS_TOKEN}` },
        body: JSON.stringify({
          to: registerForm.schoolEmail,
          schoolName: registerForm.schoolName,
          subject: '✅ Registration Confirmed - Kellogg\'s Superstars Quiz Show',
          html: emailHTML,
          text: textFallback,
          // hint to server to use the provided credentials and avoid adding "sent separately" note
          includeCredentials: true,
          credentials: pairs.map((p, i) => ({ name: p.student.fullName, username: p.creds.username, password: p.creds.password }))
        })
      });
    } catch (emailError) {
      console.error('Email error:', emailError);
    }
  };


  return (
    <div className="sr-container">
      <div className="sr-card">
        <div className="sr-header">
          <span className="sr-logo"><img src='/assetss/kelloggH1.png' alt="Kellogg's" /></span>
          <div>
            <h1>{step === 1 ? 'Fill Your Details' : 'Select Exam Slot'}</h1>
            <button onClick={onClose} className="sr-btn">×</button>
          </div>
        </div>

        <div className="sr-body">
          {step === 1 ? (
            <>
              <p style={{ fontSize: '14px', lineHeight: '1.5', color: '#555', marginBottom: '20px' }}>
                Welcome! Please complete all sections below accurately to register your school for the Kellogg's Superstars Quiz Show.
                <br /><br />
                <strong>This Show is exclusively for junior kids ages 8-11 from Primary 5 to JSS1</strong>
              </p>

              <h2>School Details</h2>
              <div className="sr-grid">
                {/* School form fields - same as before */}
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
                    maxLength="10"
                    value={registerForm.schoolContact}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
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

              {/* Student fields - same as before, I'll skip for brevity but include all 4 students */}
              {[1, 2, 3, 4].map((num) => {
                const key = `student${num}`;
                const studentData = registerForm[key];
                const isMandatory = num <= 2;

                return (
                  <div key={key}>
                    <h2>
                      Student {num} Registration
                      <span style={{ marginLeft: '10px', fontSize: '14px', color: isMandatory ? '#d20640' : '#666', fontWeight: 'normal' }}>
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
                            <span>✅ {studentData.birthCertificate.name}</span>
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
                );
              })}

              <div className="sr-footer">
                <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px', textAlign: 'center' }}>
                  By submitting this form, I declare that the information provided is accurate.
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
                  onClick={goToStep2}
                  disabled={loading}
                  style={{ marginTop: '15px' }}
                >
                  {loading ? 'Loading...' : 'Continue to Slot Selection →'}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Step 2: Slot Selection */}
              <h2>Select Exam Date & Time</h2>

              <div style={{ marginBottom: '20px' }}>
                <h3><FaCalendarAlt /> Available Dates</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '10px' }}>
                  {availableDates.map((date, idx) => (
                    <button
                      key={idx}
                      onClick={() => fetchSlotsForDate(date)}
                      style={{
                        padding: '10px',
                        border: selectedDate?.toDateString() === date.toDateString() ? '2px solid #d20640' : '1px solid #ccc',
                        backgroundColor: selectedDate?.toDateString() === date.toDateString() ? '#ffe6ec' : 'white',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </button>
                  ))}
                </div>
              </div>

              {selectedDate && (
                <div>
                  <h3><FaClock /> Available Time Slots for {selectedDate.toLocaleDateString()}</h3>
                  {loading ? (
                    <p>Loading slots...</p>
                  ) : availableSlots.length === 0 ? (
                    <p>No slots available for this date.</p>
                  ) : (
                    <div style={{ display: 'grid', gap: '10px' }}>
                      {availableSlots.map((slot) => {

                        const bookedCount = slot.students_count ?? 0;
                        const remaining = examConfig.capacity_per_slot - bookedCount;
                        const canBook = canBookSlot(slot);

                        // Format time (remove seconds)
                        const formatTime = (timeStr) => {
                          if (!timeStr) return '';
                          const [hour, min] = timeStr.split(':');
                          return `${hour}:${min}`;
                        };

                        return (
                          <div
                            key={slot.id}
                            onClick={() => canBook && setSelectedSlot(slot)}
                            style={{
                              padding: '15px',
                              border: selectedSlot?.id === slot.id ? '2px solid #d20640' : '1px solid #ccc',
                              backgroundColor: !canBook ? '#f5f5f5' : (selectedSlot?.id === slot.id ? '#ffe6ec' : 'white'),
                              borderRadius: '8px',
                              cursor: canBook ? 'pointer' : 'not-allowed',
                              opacity: canBook ? 1 : 0.6
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                              <div>
                                <strong style={{ fontSize: '16px' }}>
                                  {formatTime(slot.slot_start_time)} - {formatTime(slot.slot_end_time)}
                                </strong>
                                <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}>
                                  Available: {remaining} / {examConfig.capacity_per_slot} slots
                                </p>
                              </div>
                              {!canBook && (
                                <span style={{ color: '#ff0000', fontSize: '12px', fontWeight: 'bold' }}>
                                  Insufficient space
                                </span>
                              )}
                              {canBook && selectedSlot?.id === slot.id && (
                                <span style={{ color: '#d20640', fontSize: '12px', fontWeight: 'bold' }}>
                                  ✓ Selected
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="sr-footer" style={{ marginTop: '30px' }}>
                <button
                  onClick={() => setStep(1)}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#666',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    marginRight: '10px'
                  }}
                >
                  ← Back
                </button>
                <button
                  className="sr-submit btn-hover-effect"
                  onClick={handleFinalSubmit}
                  disabled={loading || !selectedSlot}
                >
                  {loading ? 'Submitting...' : 'Confirm Registration'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {showPopup && (
        <RegistrationSuccessModal
          onClose={() => {
            setShowPopup(false);
            setHasUnsavedChanges(false);
            window.scrollTo({ top: 0, behavior: 'instant' });
            onClose();
            navigate('/quiz');
          }}
        />
      )}
    </div>
  );
};

export default StudentRegister;