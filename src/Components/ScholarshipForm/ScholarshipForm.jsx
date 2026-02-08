import { useRef, useState } from "react";
import "./ScholarshipForm.css";
import { intArrayBuilder } from "../../Utils/Array";
import KelloggIcon from "../KelloggIcon/KelloggIcon";
import { API_CONFIG } from "../../common/config";
import { FaPaperPlane, FaSpinner, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import MessageModal from "../../Components/Common/MessageModal";

const ScholarshipForm = ({ data, siteSettings }) => {
    const fileRef = useRef(null);
    const [wordCount, setWordCount] = useState(100);
    const [fileName, setFileName] = useState("");
    
    // Form State
    const [formData, setFormData] = useState({
        full_name: "",
        school_name: "",
        city: "",
        age: "",
        contact_number: "",
        email: "",
        essay: "",
        pack_image: null // File object
    });

    const [status, setStatus] = useState('idle'); // idle, submitting, success, error
    const [errorMessage, setErrorMessage] = useState("");
    
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'success'
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleWordCount = (e) => {
        const text = e.target.value;
        setFormData(prev => ({ ...prev, essay: text }));
        
        const words = text.trim() === "" ? [] : text.trim().split(/\s+/);

        if (words.length <= 100) {
            setWordCount(100 - words.length);
        } else {
            // Optional: Truncate but let's just warn or stop counting down
            setWordCount(0);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith("image/")) {
            setFileName(file.name);
            setFormData(prev => ({ ...prev, pack_image: file }));
        } else {
            alert("Please select an image file only");
            e.target.value = "";
        }
    };

    const handleCloseModal = () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
    };

    const handleSubmit = async () => {
        // Validation: Required fields + (Essay OR Image)
        if (!formData.full_name || !formData.school_name || !formData.email) {
            setModalConfig({
                isOpen: true,
                title: 'Missing Details',
                message: 'Please fill all required personal details (Name, School, Email).',
                type: 'error'
            });
            return;
        }

        if (!formData.pack_image && !formData.essay) {
            setModalConfig({
                isOpen: true,
                title: 'Entry Missing',
                message: 'Please either upload an image OR write an essay to submit.',
                type: 'error'
            });
            return;
        }

        setStatus('submitting');
        setErrorMessage("");

        try {
            let body;
            let headers = {};

            const entryData = {
                full_name: formData.full_name,
                school_name: formData.school_name,
                city: formData.city,
                age: formData.age ? parseInt(formData.age) : null,
                contact_number: formData.contact_number,
                email: formData.email,
                essay: formData.essay
            };

            if (formData.pack_image) {
                const submitData = new FormData();
                submitData.append('data', JSON.stringify(entryData));
                submitData.append('files.pack_image', formData.pack_image);
                body = submitData;
                // No headers needed for FormData
            } else {
                body = JSON.stringify({ data: entryData });
                headers = { 'Content-Type': 'application/json' };
            }

            const res = await fetch(`${API_CONFIG.BASE_URL}/api/scholarship-submissions`, {
                method: 'POST',
                headers,
                body
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error?.message || "Submission failed");
            }

            // Success Logic
            setStatus('success');
            setModalConfig({
                isOpen: true,
                title: 'Application Submitted!',
                message: 'Thank you for entering the Kelloggs Superstar competition. Good luck!',
                type: 'success'
            });

            // Reset form
            setFormData({
                full_name: "",
                school_name: "",
                city: "",
                age: "",
                contact_number: "",
                email: "",
                essay: "",
                pack_image: null
            });
            setFileName("");
            setWordCount(100);
            if(fileRef.current) fileRef.current.value = "";
            setStatus('idle'); // Reset status to allow new submission logic flow

        } catch (err) {
            console.error("Scholarship Submission Error:", err);
            setStatus('error');
            setErrorMessage(err.message || "Failed to submit application. Please try again.");
            setModalConfig({
                isOpen: true,
                title: 'Submission Failed',
                message: err.message || "Failed to submit application. Please try again.",
                type: 'error'
            });
        }
    };

    return (
        <div className="scholarship-wrapper" style={{ position: 'relative', overflow: 'visible' }}>
            <MessageModal 
                isOpen={modalConfig.isOpen}
                onClose={handleCloseModal}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
            />

            <div className="hang-monkey"><img src={data.hangingMonkey?.url} alt='' /></div>
            
            <section className="scholarship">
                <div className="container">
                    <KelloggIcon data={siteSettings} />

                    <div className="content">
                        {/* LEFT FORM */}
                        <div className="form">
                            <h1>Submit your <br /> entries here</h1>

                            <input 
                                type="text" 
                                name="full_name"
                                placeholder="Name" 
                                value={formData.full_name}
                                onChange={handleChange}
                            />
                            <input 
                                type="text" 
                                name="school_name"
                                placeholder="School" 
                                value={formData.school_name}
                                onChange={handleChange}
                            />

                            <div className="row">
                                <input 
                                    type="text" 
                                    name="city"
                                    placeholder="City/Location" 
                                    value={formData.city}
                                    onChange={handleChange}
                                />
                                <select 
                                    name="age"
                                    style={{paddingLeft:'8px'}}
                                    value={formData.age}
                                    onChange={handleChange}
                                >
                                    <option value="">Age</option>
                                    {intArrayBuilder(5, 18).map(age => (
                                        <option key={age} value={age}>{age}</option>
                                    ))}
                                </select>
                            </div>

                            <input 
                                type="text" 
                                name="contact_number"
                                placeholder="Contact Number" 
                                value={formData.contact_number}
                                onChange={handleChange}
                            />
                            <input 
                                type="email" 
                                name="email"
                                placeholder="Email" 
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        {/* RIGHT COLUMN */}
                        <div className="right">
                            <div
                                className="upload"
                                onClick={() => !formData.essay && fileRef.current?.click()}
                                style={{ 
                                    position: "relative",
                                    opacity: formData.essay ? 0.5 : 1,
                                    cursor: formData.essay ? 'not-allowed' : 'pointer',
                                    borderColor: fileName ? '#4caf50' : ''
                                }}
                            >
                                <input
                                    type="file"
                                    ref={fileRef}
                                    hidden
                                    accept="image/*"
                                    disabled={!!formData.essay}
                                    onChange={handleFileChange}
                                />

                                {fileName ? (
                                        <div style={{ color: '#4caf50', fontWeight: 'bold', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                                            <span style={{ fontSize: '24px', marginBottom: '8px' }}>✓</span>
                                            File uploaded successfully!
                                            <span style={{ fontSize: '12px', color: '#666', marginTop: '4px', fontWeight: 'normal' }}>{fileName}</span>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setFileName("");
                                                    setFormData(prev => ({ ...prev, pack_image: null }));
                                                    if(fileRef.current) fileRef.current.value = "";
                                                }}
                                                style={{ 
                                                    marginTop: '10px', 
                                                    background: '#eee', 
                                                    border: 'none', 
                                                    padding: '4px 12px', 
                                                    borderRadius: '4px', 
                                                    cursor: 'pointer',
                                                    fontSize: '12px',
                                                    color: '#666'
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                ) : (
                                    "Snap and upload photos of 5 packs of your favorite Kellogg’s cereal along with your essay."
                                )}
                            </div>

                            <div className="essay">
                                <div className="counter">{wordCount} words remaining</div>
                                <textarea 
                                    rows="12" 
                                    value={formData.essay}
                                    onChange={handleWordCount}
                                    disabled={!!fileName}
                                    style={{ 
                                        opacity: fileName ? 0.5 : 1,
                                        cursor: fileName ? 'not-allowed' : 'text'
                                    }}
                                    placeholder="Write your essay here..."
                                ></textarea>
                            </div>

                            {status === 'error' && (
                                <div style={{ color: 'red', marginTop: '10px', fontSize: '14px', textAlign: 'center' }}>
                                    <FaExclamationCircle className="inline mr-1" /> {errorMessage}
                                </div>
                            )}

                            <div className="submit-btn" onClick={status === 'submitting' ? null : handleSubmit}>
                                <button className="submit btn-hover-effect" disabled={status === 'submitting'}>
                                    {status === 'submitting' ? (
                                        <>Submitting...<FaSpinner className="animate-spin inline ml-2"/></>
                                    ) : (
                                        "Submit"
                                    )}
                                </button>
                                <img src={data.groupKellogs?.url} alt="group" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ScholarshipForm;
