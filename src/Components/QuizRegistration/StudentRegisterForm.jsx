import { useState, useEffect } from 'react';
import { FaWpforms } from "react-icons/fa";
// import { HiIdentification } from "react-icons/hi2";
import RegistrationSuccessModal from './RegistrationSuccessModal';
import { useNavigate } from 'react-router-dom';
import './StudentRegisterForm.css'

const studentStruct = {
  fullName: '',
  birthCertificate: '',
  hasDisability: false,
  disabilityDetails: ''
}
const StudentRegister = ({ onClose }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
      document.body.style.height = 'auto';
    };
  }, []);

  const [showPopup, setShowPopup] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    schoolName: '',
    schoolEmail: '',
    schoolContact: '',
    schoolAddress: '',
    student1: studentStruct,
    student2: studentStruct,
    student3: studentStruct,
    student4: studentStruct
  })
  const navigate = useNavigate()
  const handleFileChange = (e, studentKey, fieldKey) => {
    const file = e.target.files[0];
    if (file) {
      setRegisterForm(prev => ({
        ...prev,
        [studentKey]: {
          ...prev[studentKey],
          [fieldKey]: file
        }
      }));
    }
  };

  const handleFileRemove = (studentKey, fieldKey) => {
    setRegisterForm(prev => ({
      ...prev,
      [studentKey]: {
        ...prev[studentKey],
        [fieldKey]: ''
      }
    }));
  };

  const handleRegistraion = (e) => {
    e.preventDefault();
    if (true) {
      setShowPopup(true)
    } else {
      alert("Please fill in both fields!");
    }
  }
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
            <input required placeholder="School Name" />
            <input required placeholder="School Email" />
            <input required placeholder="School Contact Number" />
            <input required placeholder="School Address" />
          </div>

          {/* STUDENT LOOP 1 to 4 */}
          {[1, 2, 3, 4].map((num) => {
             const key = `student${num}`;
             const studentData = registerForm[key];

             return (
               <div key={key}>
                  <h2>Student {num} Registration</h2>
                  <div className="sr-grid">
                    <input 
                        required 
                        placeholder="Full Name" 
                        value={studentData.fullName || ''}
                        onChange={(e) => setRegisterForm(prev => ({
                            ...prev,
                            [key]: { ...prev[key], fullName: e.target.value }
                        }))}
                    />

                    {/* File Upload */}
                    <div>
                      <label className="sr-upload">
                        <FaWpforms />
                        {studentData.birthCertificate ? "Change File" : "Upload Birth Certificate"}
                        <input required={!studentData.birthCertificate}
                          type="file"
                          hidden
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => handleFileChange(e, key, 'birthCertificate')}
                        />
                      </label>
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
                                onChange={(e) => setRegisterForm(prev => ({
                                    ...prev,
                                    [key]: { 
                                        ...prev[key], 
                                        hasDisability: e.target.checked,
                                        disabilityDetails: e.target.checked ? prev[key].disabilityDetails : '' // Clear if unchecked
                                    }
                                }))}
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
                                   onChange={(e) => setRegisterForm(prev => ({
                                       ...prev,
                                       [key]: { ...prev[key], disabilityDetails: e.target.value }
                                   }))}
                                   className="sr-input-disability"
                                   style={{ 
                                       width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '8px', 
                                       fontSize: '14px', outline: 'none', backgroundColor: '#f9f9f9',
                                       transition: 'all 0.3s ease'
                                   }}
                               />
                           </div>
                       )}
                  </div>
               </div>
             )
          })}

          <div className="sr-footer">
             <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px', textAlign: 'center' }}>
              By submitting this form, I declare that the information provided is accurate and that I am authorized to represent the above-named school in the Kellogg’s Superstars Quiz Show registration process.
            </p>
            <label>
              <input required type="checkbox" /> I agree to the Terms & Conditions
            </label>

            <button
              className="sr-submit btn-hover-effect"
              onClick={handleRegistraion}
            >
              Submit Registration
            </button>
          </div>
        </div>
      </div>
      {showPopup && (
        <RegistrationSuccessModal
          onClose={() => {
            setShowPopup(false);
            window.scrollTo({ top: 0, behavior: 'instant' })
            onClose()

            navigate('/quiz')
          }}
        />
      )}

    </div>


  );
};

export default StudentRegister;
