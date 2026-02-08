import { useState } from "react";
import "./ScholarshipWaitlist.css";
import { API_CONFIG } from "../../common/config";
import MessageModal from "../Common/MessageModal";

const ScholarshipWaitlist = ({ data }) => {
    const [formData, setFormData] = useState({
        name: "",
        contact_number: "",
        email: ""
    });
    const [loading, setLoading] = useState(false);
    const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', type: 'success' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.email || !formData.contact_number) {
            setModalConfig({
                isOpen: true,
                title: 'Missing Details',
                message: 'Please fill all details (Name, Contact, Email).',
                type: 'error'
            });
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_CONFIG.BASE_URL}/api/waitlists`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    data: {
                        name: formData.name,
                        email: formData.email,
                        category: 'scholarship',
                        details: {
                            contact_number: formData.contact_number
                        }
                    }
                })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData?.error?.message || 'Submission failed');
            }

            setModalConfig({
                isOpen: true,
                title: 'You\'re on the list!',
                message: 'Thanks for registering! You have been added to the scholarship waitlist.',
                type: 'success'
            });
            setFormData({ name: "", contact_number: "", email: "" });

        } catch (err) {
            console.error(err);
            setModalConfig({
                isOpen: true,
                title: 'Error',
                message: err.message || 'Something went wrong.',
                type: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
    };

    return (
        <section style={{
            backgroundImage: `url('${data?.waitlistBackground?.url}')`
        }}>
            <MessageModal 
                isOpen={modalConfig.isOpen}
                onClose={handleCloseModal}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
            />

            <div className="sub-stars">
                <img src={data?.waitlistImage?.url} alt="stars decoration" />
            </div>
            <div className="sub-container">
                <div className="sub-content">
                    <div className="sub-form">
                        <h1>{data?.waitlistTitle}</h1>

                        <input 
                            type="text" 
                            name="name"
                            placeholder="Name" 
                            value={formData.name}
                            onChange={handleChange}
                        />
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
                        <div className="sub-submit-btn">
                            <button className="sub-submit" onClick={handleSubmit} disabled={loading}>
                                {loading ? 'Submitting...' : data?.waitlistButtonText}
                            </button>
                            <div><img src={data?.groupKellogs?.url} alt="group" /></div>
                        </div>
                    </div>
                </div>
            </div>
        </section >
    );
};

export default ScholarshipWaitlist;
