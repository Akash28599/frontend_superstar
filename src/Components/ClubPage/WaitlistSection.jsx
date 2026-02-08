import { useState } from 'react';
import { IoMdSend } from "react-icons/io";
import { API_CONFIG } from '../../common/config';
import MessageModal from '../Common/MessageModal';

const WaitlistSection = ({ data }) => {
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', type: 'success' });

  if (!data) return null;
  const { title, description, label_texts, button_data } = data;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Extract standard fields
      // Note: Keys depend on CMS labels. We try to find them case-insensitively.
      const keys = Object.keys(formData);
      // Try to find keys that *contain* 'name' or 'email' case-insensitively
      const nameKey = keys.find(k => /name/i.test(k));
      const emailKey = keys.find(k => /email/i.test(k));
      
      const name = formData[nameKey] || 'Unknown';
      const email = formData[emailKey];

      if (!email) {
          setModalConfig({ isOpen: true, title: 'Error', message: 'Email is required', type: 'error' });
          setLoading(false);
          return;
      }

      // API Call
      const res = await fetch(`${API_CONFIG.BASE_URL}/api/waitlists`, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify({
              data: {
                  name: name,
                  email: email,
                  category: 'club',
                  details: formData // Send everything in details for safety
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
          message: 'Thanks for registering! You have been added to the club waitlist.', 
          type: 'success' 
      });
      setFormData({}); 
      e.target.reset(); 

    } catch (err) {
      console.error(err);
      setModalConfig({ isOpen: true, title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCloseModal = () => {
      setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <>
        <MessageModal 
            isOpen={modalConfig.isOpen}
            onClose={handleCloseModal}
            title={modalConfig.title}
            message={modalConfig.message}
            type={modalConfig.type}
        />
        <section className="py-12 sm:py-16 lg:py-24 bg-white relative">
        <div className="container mx-auto px-3 xxs:px-4 sm:px-6 lg:px-8 relative z-10 max-w-full sm:max-w-4xl text-center flex flex-col items-center">

            <div className="mb-6 sm:mb-8 lg:mb-10 text-center w-full">
            <h2 className="font-kelloggs text-xl xxs:text-2xl sm:text-3xl font-bold text-kelloggs-red mb-2 sm:mb-4 uppercase tracking-wide">
                {title.toUpperCase()}
            </h2>
            <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
                {description}
            </p>
            </div>

            {/* Form Container with Border */}
            <form onSubmit={handleSubmit} className="bg-white border-2 sm:border-4 border-kelloggs-red p-4 xxs:p-6 sm:p-8 md:p-12 text-left w-full shadow-lg sm:shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-4 sm:gap-y-6 mb-6 sm:mb-8 lg:mb-10">
                {label_texts?.map((label, index) => {
                const isFullWidth = label.toLowerCase().includes('email') || label.toLowerCase().includes('name') || label.toLowerCase().includes('school');
                const labelLower = label.toLowerCase();
                const isAge = labelLower.includes('age');

                const displayLabel = isAge ? "Date of Birth" : label;
                const inputType = labelLower.includes('email') ? 'email' :
                    isAge ? 'date' : 'text';

                return (
                    <div key={index} className={`flex flex-col ${isFullWidth ? 'md:col-span-2' : ''}`}>
                    <label className="text-xs font-bold uppercase tracking-wider mb-2 text-gray-700">
                        {displayLabel} *
                    </label>
                    {labelLower.includes('state') ? (
                        <select
                        name={displayLabel}
                        required
                        defaultValue=""
                        onChange={handleChange}
                        className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-kelloggs-red/20 focus:border-kelloggs-red transition-all font-sans appearance-none"
                        >
                        <option value="" disabled>Select State</option>
                        {[
                            "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
                            "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa",
                            "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger",
                            "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", "FCT"
                        ].map((state) => (
                            <option key={state} value={state}>{state}</option>
                        ))}
                        </select>
                    ) : (
                        <input
                        type={inputType}
                        name={displayLabel} // Ensure name matches the displayed label for clarity in form data
                        required
                        onChange={handleChange}
                        className="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-kelloggs-red/20 focus:border-kelloggs-red transition-all font-sans"
                        />
                    )}
                    </div>
                );
                })}
            </div>

            <div className="w-full">
                <button
                type="submit"
                disabled={loading}
                className={`w-full btn-hover-effect font-bold text-lg py-4 px-8 transition-all flex items-center justify-center gap-3 uppercase tracking-wider rounded-lg shadow-lg ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                <span>{loading ? 'SUBMITTING...' : (button_data?.button_text || "JOIN NOW")}</span>
                {!loading && <IoMdSend className="text-2xl mb-1" />}
                </button>
            </div>
            </form>
        </div>
        </section>
    </>
  );
};

export default WaitlistSection;
